import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getHeatRisk,
  rankRunningTimes,
  scoreWeatherHour,
} from '../src/utils/runningRiskCalculator.js'

const hour = (time, overrides = {}) => ({
  id: time,
  time,
  dateLabel: '8월 13일 (목)',
  localDateTime: `2026-08-13T${time}`,
  temperature: 27,
  apparentTemperature: 28,
  humidity: 60,
  cloudCover: 20,
  uvIndex: 1,
  isDay: true,
  ...overrides,
})

test('구름이 많아도 UV 8 이상 시간은 차단한다', () => {
  const result = scoreWeatherHour(hour('18:00', { cloudCover: 100, uvIndex: 8 }))
  assert.equal(result.blocked, true)
  assert.equal(result.riskLevel, '위험')
})

test('같은 기온에서는 높은 습도가 열부하를 높인다', () => {
  const dryRisk = getHeatRisk(hour('18:00', { humidity: 45 }))
  const humidRisk = getHeatRisk(hour('18:00', { humidity: 85 }))
  assert.ok(humidRisk > dryRisk)
})

test('차단되지 않고 안전점수가 높은 시간이 1위가 된다', () => {
  const result = rankRunningTimes([
    hour('18:00', { uvIndex: 8 }),
    hour('19:00', { uvIndex: 5, apparentTemperature: 31 }),
    hour('20:00', { uvIndex: 0, apparentTemperature: 26, temperature: 25 }),
    hour('21:00', { uvIndex: 0, apparentTemperature: 27, temperature: 26 }),
    hour('22:00', { uvIndex: 0, apparentTemperature: 28 }),
    hour('23:00', { uvIndex: 0, apparentTemperature: 29 }),
    hour('00:00', { uvIndex: 0, apparentTemperature: 29 }),
  ], { durationMinutes: 33, candidateCount: 6 })

  assert.equal(result.bestTime.time, '20:00')
  assert.equal(result.ranking.at(-1).blocked, true)
  assert.deepEqual(result.bestTime.coveredTimes, ['20:00', '21:00'])
})

test('모든 후보가 차단되면 추천 시간을 만들지 않는다', () => {
  const hours = Array.from({ length: 7 }, (_, index) =>
    hour(`${String(12 + index).padStart(2, '0')}:00`, { uvIndex: 9 }))
  const result = rankRunningTimes(hours, { durationMinutes: 35, candidateCount: 6 })
  assert.equal(result.bestTime, null)
  assert.equal(result.hasSafeTime, false)
})

