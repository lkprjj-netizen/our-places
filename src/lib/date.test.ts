import { describe, expect, it } from 'vitest'

import {
  getLocalDateString,
  hasVisitOnDate,
  toJapanDateString,
  toVisitTimestamp,
} from './date'

describe('toJapanDateString', () => {
  it('UTCの15時以降は日本時間では翌日になる', () => {
    // 2026-01-01T15:30:00Z = 2026-01-02 00:30 JST
    expect(toJapanDateString('2026-01-01T15:30:00.000Z')).toBe(
      '2026-01-02'
    )
  })

  it('UTCの15時前は日本時間でも同じ日になる', () => {
    // 2026-01-01T14:59:00Z = 2026-01-01 23:59 JST
    expect(toJapanDateString('2026-01-01T14:59:00.000Z')).toBe(
      '2026-01-01'
    )
  })

  it('日本時間の正午はその日付になる', () => {
    expect(toJapanDateString('2026-11-23T03:00:00.000Z')).toBe(
      '2026-11-23'
    )
  })
})

describe('toVisitTimestamp', () => {
  it('日付を日本時間の正午のtimestampにする', () => {
    // 2026-11-23 12:00 JST = 2026-11-23T03:00:00Z
    expect(toVisitTimestamp('2026-11-23')).toBe(
      '2026-11-23T03:00:00.000Z'
    )
  })

  it('変換したtimestampは同じ日付に戻る', () => {
    const date = '2026-02-28'
    expect(toJapanDateString(toVisitTimestamp(date))).toBe(date)
  })
})

describe('hasVisitOnDate', () => {
  const visits = [
    { id: 'visit-1', visited_at: '2026-11-23T03:00:00.000Z' },
    { id: 'visit-2', visited_at: '2026-12-01T03:00:00.000Z' },
  ]

  it('同じ日に訪問履歴があれば true', () => {
    expect(hasVisitOnDate(visits, '2026-11-23')).toBe(true)
  })

  it('違う日なら false', () => {
    expect(hasVisitOnDate(visits, '2026-11-24')).toBe(false)
  })

  it('日本時間で日付がずれる時刻でも判定できる', () => {
    // 2026-11-23T16:00:00Z = 2026-11-24 01:00 JST
    const lateNight = [
      { id: 'visit-3', visited_at: '2026-11-23T16:00:00.000Z' },
    ]
    expect(hasVisitOnDate(lateNight, '2026-11-24')).toBe(true)
    expect(hasVisitOnDate(lateNight, '2026-11-23')).toBe(false)
  })

  it('編集時は自分自身を除外できる', () => {
    expect(hasVisitOnDate(visits, '2026-11-23', 'visit-1')).toBe(false)
  })

  it('履歴が空なら false', () => {
    expect(hasVisitOnDate([], '2026-11-23')).toBe(false)
  })
})

describe('getLocalDateString', () => {
  it('ローカル日付を YYYY-MM-DD で返す', () => {
    const date = new Date(2026, 0, 5, 23, 59)
    expect(getLocalDateString(date)).toBe('2026-01-05')
  })

  it('月日をゼロ埋めする', () => {
    const date = new Date(2026, 8, 3, 12, 0)
    expect(getLocalDateString(date)).toBe('2026-09-03')
  })
})
