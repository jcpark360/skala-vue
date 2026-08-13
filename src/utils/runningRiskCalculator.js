const clamp = (value, min = 0, max = 100) => Math.min(Math.max(value, min), max)

export const getHeatRisk = ({
  temperature,
  apparentTemperature,
  humidity,
  cloudCover,
  isDay,
}) => {
  const feelsLike = Number.isFinite(apparentTemperature) ? apparentTemperature : temperature
  let risk = 10

  if (feelsLike >= 35) risk = 100
  else if (feelsLike >= 32) risk = 85
  else if (feelsLike >= 29) risk = 65
  else if (feelsLike >= 26) risk = 45
  else if (feelsLike >= 23) risk = 25

  if (temperature >= 26 && humidity >= 80) risk += 15
  else if (temperature >= 26 && humidity >= 70) risk += 10
  else if (temperature >= 26 && humidity >= 60) risk += 5

  // 체감온도를 우선 사용하되, 낮 시간대의 두꺼운 구름은 복사열 부담만 소폭 완화한다.
  if (isDay && temperature >= 24 && cloudCover >= 70) risk -= 4

  return Math.round(clamp(risk))
}

export const getUvRisk = (uvIndex) => {
  if (uvIndex >= 11) return 100
  if (uvIndex >= 8) return 95
  if (uvIndex >= 6) return 70
  if (uvIndex >= 3) return 35
  return 5
}

export const getRiskLevel = (score, blocked = false) => {
  if (blocked || score < 35) return '위험'
  if (score < 50) return '주의'
  if (score < 65) return '보통'
  if (score < 80) return '좋음'
  return '최적'
}

export const scoreWeatherHour = (weather) => {
  const heatRisk = getHeatRisk(weather)
  const uvRisk = getUvRisk(weather.uvIndex)
  const blocked = weather.uvIndex >= 8 || weather.apparentTemperature >= 35
  const strongHeatWarning = weather.apparentTemperature >= 33
  const safetyScore = Math.round(clamp(100 - heatRisk * 0.65 - uvRisk * 0.35))

  return {
    ...weather,
    heatRisk,
    uvRisk,
    safetyScore,
    blocked,
    strongHeatWarning,
    riskLevel: getRiskLevel(safetyScore, blocked),
  }
}

const buildReasons = (worstHour) => {
  const reasons = [
    `체감온도 ${worstHour.apparentTemperature}℃`,
    `습도 ${worstHour.humidity}%`,
    `자외선 지수 ${worstHour.uvIndex}`,
  ]

  if (worstHour.uvIndex >= 8) reasons.unshift('자외선이 매우 높아 야외 러닝 비추천')
  else if (worstHour.uvIndex <= 2) reasons.unshift('자외선 부담이 낮음')

  if (worstHour.temperature >= 26 && worstHour.humidity >= 70) {
    reasons.push('고온·고습으로 열부하 증가')
  }

  if (worstHour.cloudCover >= 70 && worstHour.isDay) {
    reasons.push('구름이 많지만 UV 위험은 별도 평가')
  }

  return reasons
}

export const rankRunningTimes = (weatherHours, { durationMinutes, candidateCount } = {}) => {
  const scoredHours = weatherHours.map(scoreWeatherHour)
  const coveredHourCount = Math.max(2, Math.ceil((durationMinutes || 30) / 60) + 1)
  const resolvedCandidateCount = candidateCount ?? Math.max(1, weatherHours.length - 1)

  const candidates = scoredHours.slice(0, resolvedCandidateCount).map((startHour, startIndex) => {
    const coveredHours = scoredHours.slice(startIndex, startIndex + coveredHourCount)
    const worstHour = [...coveredHours].sort((a, b) => {
      if (a.blocked !== b.blocked) return Number(b.blocked) - Number(a.blocked)
      return a.safetyScore - b.safetyScore
    })[0]

    return {
      id: startHour.id,
      time: startHour.time,
      dateLabel: startHour.dateLabel,
      localDateTime: startHour.localDateTime,
      temperature: startHour.temperature,
      apparentTemperature: worstHour.apparentTemperature,
      humidity: worstHour.humidity,
      cloudCover: startHour.cloudCover,
      uvIndex: worstHour.uvIndex,
      isDay: startHour.isDay,
      heatRisk: Math.max(...coveredHours.map((hour) => hour.heatRisk)),
      uvRisk: Math.max(...coveredHours.map((hour) => hour.uvRisk)),
      safetyScore: Math.min(...coveredHours.map((hour) => hour.safetyScore)),
      blocked: coveredHours.some((hour) => hour.blocked),
      strongHeatWarning: coveredHours.some((hour) => hour.strongHeatWarning),
      coveredTimes: coveredHours.map((hour) => hour.time),
      reasons: buildReasons(worstHour),
    }
  })

  const ranking = [...candidates]
    .sort((a, b) => {
      if (a.blocked !== b.blocked) return Number(a.blocked) - Number(b.blocked)
      if (a.safetyScore !== b.safetyScore) return b.safetyScore - a.safetyScore
      if (a.uvRisk !== b.uvRisk) return a.uvRisk - b.uvRisk
      if (a.apparentTemperature !== b.apparentTemperature) {
        return a.apparentTemperature - b.apparentTemperature
      }
      return a.localDateTime.localeCompare(b.localDateTime)
    })
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1,
      riskLevel: getRiskLevel(candidate.safetyScore, candidate.blocked),
    }))

  return {
    scoredHours,
    ranking,
    bestTime: ranking.find((candidate) => !candidate.blocked) ?? null,
    hasSafeTime: ranking.some((candidate) => !candidate.blocked),
  }
}

export const buildFallbackReport = ({ course, ranking, bestTime }) => {
  if (!bestTime) {
    return {
      bestTime: null,
      summary: `향후 분석 시간대에는 ${course.name}에서 권장할 만한 러닝 시간이 없습니다. 실내 운동이나 더 늦은 시간의 재확인을 권장합니다.`,
      warnings: ['모든 후보 시간에 강한 자외선 또는 높은 열부하 위험이 감지됐습니다.'],
      preparationTips: ['충분히 수분을 섭취하고 무리한 야외 운동은 피하세요.'],
    }
  }

  const blockedTimes = ranking.filter((item) => item.blocked).map((item) => item.time)
  return {
    bestTime: bestTime.time,
    summary: `${bestTime.time} 출발이 안전점수 ${bestTime.safetyScore}점으로 가장 적합합니다. ${bestTime.reasons.slice(0, 2).join(', ')} 조건을 기준으로 선정했습니다.`,
    warnings: blockedTimes.length
      ? [`${blockedTimes.join(', ')} 출발은 자외선 또는 열부하 기준을 넘어 권장하지 않습니다.`]
      : ['예보는 변할 수 있으므로 출발 직전에 날씨를 다시 확인하세요.'],
    preparationTips: [
      '러닝 전후로 수분을 충분히 섭취하세요.',
      course.shadeLevel === 'low'
        ? '그늘이 적은 코스이므로 모자와 자외선 차단제를 준비하세요.'
        : '그늘 구간을 활용하되 자외선 지수 자체는 별도로 주의하세요.',
    ],
  }
}
