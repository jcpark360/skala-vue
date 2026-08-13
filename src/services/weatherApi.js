import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

const weatherClient = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 10000,
})

export const CITY_MAPPING = {
  city_01: { english: 'Seoul', korean: '서울', detailName: '대한민국 서울특별시' },
  city_02: { english: 'Suwon', korean: '수원', detailName: '경기도 수원시 영통구' },
  city_03: { english: 'Busan', korean: '부산', detailName: '부산광역시 해운대구' },
  city_04: { english: 'Ulsan', korean: '울산', detailName: '울산광역시 동구 일산해수욕장' },
  city_05: { english: 'Yongin', korean: '용인', detailName: '경기도 용인시 수지구 단국대학교' },
}

const requireApiKey = () => {
  if (!API_KEY) {
    throw new Error('.env.local에 VITE_OPENWEATHER_API_KEY를 설정해 주세요.')
  }
}

const commonParams = () => {
  requireApiKey()
  return {
    appid: API_KEY,
    units: 'metric',
    lang: 'kr',
  }
}

export const fetchCurrentWeather = async (englishCityName) => {
  const response = await weatherClient.get('/weather', {
    params: {
      ...commonParams(),
      q: englishCityName,
    },
  })

  return response.data
}

export const fetchCurrentWeatherList = async () => {
  const cities = Object.entries(CITY_MAPPING)
  const responses = await Promise.all(
    cities.map(([, city]) => fetchCurrentWeather(city.english)),
  )

  return responses.map((raw, index) => {
    const [id, city] = cities[index]
    return {
      id,
      name: city.korean,
      temp: raw.main.temp,
      status: raw.weather[0].description,
      iconCode: raw.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${raw.weather[0].icon}@2x.png`,
      humidity: raw.main.humidity,
    }
  })
}

const formatForecastTime = (unixTime, timezoneOffset) => {
  const localTime = new Date((unixTime + timezoneOffset) * 1000)
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(localTime)
}

export const fetchForecast = async (latitude, longitude) => {
  const response = await weatherClient.get('/forecast', {
    params: {
      ...commonParams(),
      lat: latitude,
      lon: longitude,
    },
  })

  const timezoneOffset = response.data.city.timezone ?? 0

  return response.data.list.slice(0, 8).map((item) => ({
    id: item.dt,
    dateTime: formatForecastTime(item.dt, timezoneOffset),
    temp: item.main.temp,
    status: item.weather[0].description,
    iconUrl: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
    precipitation: Math.round((item.pop ?? 0) * 100),
  }))
}

export const getCityById = (cityId) => CITY_MAPPING[cityId] ?? null

export const getWeatherErrorMessage = (error) => {
  if (error.message?.includes('VITE_OPENWEATHER_API_KEY')) return error.message
  if (error.response?.status === 401) return 'OpenWeatherMap API 키가 올바르지 않거나 아직 활성화되지 않았습니다.'
  if (error.response?.status === 404) return '요청한 도시의 날씨 정보를 찾을 수 없습니다.'
  if (error.code === 'ECONNABORTED') return '날씨 서버의 응답 시간이 초과되었습니다.'
  return '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
}
