export const getKoreanCurrentHour = (date = new Date()) =>
  Number(new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Seoul',
  }).format(date))

export const getCandidateCountUntilMidnight = (date = new Date()) =>
  24 - getKoreanCurrentHour(date)

export const getForecastPointCountUntilMidnight = (date = new Date()) =>
  getCandidateCountUntilMidnight(date) + 1

export const getKoreanHourCacheKey = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Seoul',
  }).format(date)
