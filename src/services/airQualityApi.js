import axios from 'axios'

const airQualityClient = axios.create({
  baseURL: 'https://air-quality-api.open-meteo.com/v1',
  timeout: 10000,
})

export const fetchAirQuality = async (latitude, longitude) => {
  const response = await airQualityClient.get('/air-quality', {
    params: {
      latitude,
      longitude,
      current: 'pm10,pm2_5,us_aqi,uv_index',
      timezone: 'auto',
    },
  })

  const current = response.data.current
  const units = response.data.current_units

  return {
    measuredAt: current.time,
    pm10: current.pm10,
    pm10Unit: units.pm10,
    pm25: current.pm2_5,
    pm25Unit: units.pm2_5,
    aqi: current.us_aqi,
    uvIndex: current.uv_index,
  }
}
