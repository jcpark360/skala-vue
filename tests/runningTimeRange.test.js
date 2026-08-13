import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getCandidateCountUntilMidnight,
  getForecastPointCountUntilMidnight,
} from '../src/utils/runningTimeRange.js'

test('한국 시간 15시에는 23시까지 9개 출발 시간을 만든다', () => {
  const now = new Date('2026-08-13T06:27:00Z')
  assert.equal(getCandidateCountUntilMidnight(now), 9)
  assert.equal(getForecastPointCountUntilMidnight(now), 10)
})

test('한국 시간 23시에는 23시 출발과 자정 날씨를 조회한다', () => {
  const now = new Date('2026-08-13T14:10:00Z')
  assert.equal(getCandidateCountUntilMidnight(now), 1)
  assert.equal(getForecastPointCountUntilMidnight(now), 2)
})

test('한국 시간 자정에는 하루 전체 24개 출발 시간을 만든다', () => {
  const now = new Date('2026-08-13T15:00:00Z')
  assert.equal(getCandidateCountUntilMidnight(now), 24)
  assert.equal(getForecastPointCountUntilMidnight(now), 25)
})
