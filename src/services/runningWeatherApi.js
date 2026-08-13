import axios from 'axios'
import {
  getForecastPointCountUntilMidnight,
  getKoreanHourCacheKey,
} from '@/utils/runningTimeRange'

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

const runningWeatherClient = axios.create({
  baseURL: 'https://api.open-meteo.com/v1',
  timeout: 12000,
})

const openWeatherClient = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 12000,
})

const forecastCache = new Map()
const CACHE_DURATION = 10 * 60 * 1000
const RETRY_DELAYS = [800]

const wait = (delay) => new Promise((resolve) => setTimeout(resolve, delay))

const shouldRetry = (error) =>
  error.code === 'ECONNABORTED'
  || error.code === 'ERR_NETWORK'
  || error.response?.status === 429
  || error.response?.status >= 500

const requestForecastWithRetry = async (params) => {
  let lastError

  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt += 1) {
    try {
      return await runningWeatherClient.get('/forecast', { params })
    } catch (error) {
      lastError = error
      if (!shouldRetry(error) || attempt === RETRY_DELAYS.length) throw error
      await wait(RETRY_DELAYS[attempt])
    }
  }

  throw lastError
}

const interpolate = (start, end, ratio) =>
  start + (end - start) * ratio

const interpolateForecastPoint = (points, targetUnix) => {
  const previous = [...points].reverse().find((point) => point.unix <= targetUnix) ?? points[0]
  const next = points.find((point) => point.unix >= targetUnix) ?? points.at(-1)
  if (previous.unix === next.unix) return previous

  const ratio = (targetUnix - previous.unix) / (next.unix - previous.unix)
  return {
    unix: targetUnix,
    temperature: interpolate(previous.temperature, next.temperature, ratio),
    apparentTemperature: interpolate(previous.apparentTemperature, next.apparentTemperature, ratio),
    humidity: interpolate(previous.humidity, next.humidity, ratio),
    cloudCover: interpolate(previous.cloudCover, next.cloudCover, ratio),
  }
}

const getLocalDateTime = (unixTime, timezoneOffset) => {
  const date = new Date((unixTime + timezoneOffset) * 1000)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  const hour = String(date.getUTCHours()).padStart(2, '0')
  return `${year}-${month}-${day}T${hour}:00`
}

const fetchOpenWeatherFallback = async (course, forecastPointCount) => {
  if (!OPENWEATHER_API_KEY) {
    throw new Error('.env.local에 VITE_OPENWEATHER_API_KEY를 설정해 주세요.')
  }

  const commonParams = {
    lat: course.latitude,
    lon: course.longitude,
    appid: OPENWEATHER_API_KEY,
    units: 'metric',
    lang: 'kr',
  }
  const [currentResponse, forecastResponse, uvResponse] = await Promise.all([
    openWeatherClient.get('/weather', { params: commonParams }),
    openWeatherClient.get('/forecast', { params: commonParams }),
    openWeatherClient.get('/uvi', { params: commonParams }),
  ])

  const current = currentResponse.data
  const timezoneOffset = current.timezone ?? forecastResponse.data.city?.timezone ?? 0
  const dailyUvIndex = Number(uvResponse.data.value ?? 0)
  const points = [
    {
      unix: current.dt,
      temperature: current.main.temp,
      apparentTemperature: current.main.feels_like,
      humidity: current.main.humidity,
      cloudCover: current.clouds.all,
    },
    ...forecastResponse.data.list.map((item) => ({
      unix: item.dt,
      temperature: item.main.temp,
      apparentTemperature: item.main.feels_like,
      humidity: item.main.humidity,
      cloudCover: item.clouds.all,
    })),
  ].sort((a, b) => a.unix - b.unix)

  const firstHourUnix = Math.floor(current.dt / 3600) * 3600
  return Array.from({ length: forecastPointCount }, (_, index) => {
    const targetUnix = firstHourUnix + index * 3600
    const point = interpolateForecastPoint(points, targetUnix)
    const localDateTime = getLocalDateTime(targetUnix, timezoneOffset)
    const isDay = targetUnix >= current.sys.sunrise && targetUnix < current.sys.sunset

    return {
      id: `${course.id}-${localDateTime}`,
      localDateTime,
      ...getKoreanDateParts(localDateTime),
      temperature: Math.round(point.temperature * 10) / 10,
      apparentTemperature: Math.round(point.apparentTemperature * 10) / 10,
      humidity: Math.round(point.humidity),
      cloudCover: Math.round(point.cloudCover),
      // 일일 UVI를 낮 시간에 보수적으로 적용하며, 구름양으로 값을 낮추지 않는다.
      uvIndex: isDay ? Math.round(dailyUvIndex * 10) / 10 : 0,
      isDay,
      dataSource: 'openweather-fallback',
      isEstimated: true,
    }
  })
}

const fetchOpenMeteoForecast = async (course, forecastPointCount) => {
  const response = await requestForecastWithRetry({
    latitude: course.latitude,
    longitude: course.longitude,
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'cloud_cover',
      'uv_index',
      'is_day',
    ].join(','),
    forecast_hours: forecastPointCount,
    timezone: 'Asia/Seoul',
  })

  const hourly = response.data.hourly
  if (!hourly?.time?.length) {
    throw new Error('Open-Meteo 응답에 시간별 예보가 없습니다.')
  }

  return hourly.time.map((localDateTime, index) => ({
    id: `${course.id}-${localDateTime}`,
    localDateTime,
    ...getKoreanDateParts(localDateTime),
    temperature: Math.round(hourly.temperature_2m[index] * 10) / 10,
    apparentTemperature: Math.round(hourly.apparent_temperature[index] * 10) / 10,
    humidity: Math.round(hourly.relative_humidity_2m[index]),
    cloudCover: Math.round(hourly.cloud_cover[index]),
    uvIndex: Math.round(hourly.uv_index[index] * 10) / 10,
    isDay: Boolean(hourly.is_day[index]),
    dataSource: 'open-meteo',
    isEstimated: false,
  }))
}

const getKoreanDateParts = (localDateTime) => {
  const date = new Date(`${localDateTime}:00+09:00`)
  return {
    time: new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Seoul',
    }).format(date),
    dateLabel: new Intl.DateTimeFormat('ko-KR', {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
      timeZone: 'Asia/Seoul',
    }).format(date),
  }
}

export const fetchRunningForecast = async (course) => {
  const now = new Date()
  const forecastPointCount = getForecastPointCountUntilMidnight(now)
  const cacheKey = `${course.id}-${getKoreanHourCacheKey(now)}`
  const cached = forecastCache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < CACHE_DURATION) return cached.data

  // Open-Meteo가 지연될 때 3초 뒤 OpenWeatherMap 대체 요청도 시작하고 먼저 성공한 결과를 사용한다.
  const data = await Promise.any([
    fetchOpenMeteoForecast(course, forecastPointCount),
    wait(3000).then(() => fetchOpenWeatherFallback(course, forecastPointCount)),
  ])

  forecastCache.set(cacheKey, { data, savedAt: Date.now() })
  return data
}

export const getRunningWeatherErrorMessage = (error) => {
  if (error instanceof AggregateError) {
    const apiKeyError = error.errors.find((item) => item.message?.includes('VITE_OPENWEATHER_API_KEY'))
    if (apiKeyError) return apiKeyError.message
    return '시간별 날씨 제공 서버에 연결할 수 없습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
  }
  if (error.code === 'ECONNABORTED') {
    return 'Open-Meteo 연결 시간이 초과되었습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.'
  }
  if (error.code === 'ERR_NETWORK') {
    return 'Open-Meteo에 연결할 수 없습니다. 인터넷 연결 또는 브라우저의 네트워크 차단 설정을 확인해 주세요.'
  }
  if (error.response?.status === 429) return '날씨 API 요청이 많습니다. 잠시 후 다시 시도해 주세요.'
  if (error.response?.status >= 500) return 'Open-Meteo 서버가 일시적으로 불안정합니다. 잠시 후 다시 시도해 주세요.'
  if (error.message?.includes('시간별 예보가 없습니다')) return error.message
  return '러닝 코스의 시간별 날씨를 불러오지 못했습니다.'
}
