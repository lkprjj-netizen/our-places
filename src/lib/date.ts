import type { PlaceVisit } from '../types'

/**
 * ISO文字列を、日本時間での日付（YYYY-MM-DD）に変換する。
 * UTCの日付とずれる時間帯でも、日本で見た日付を返す。
 */
export function toJapanDateString(value: string): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value))
}

/**
 * 日付入力（YYYY-MM-DD）を、日本時間の正午のtimestampに変換する。
 * 正午にしておくことで、タイムゾーン変換で日付がずれる事故を防ぐ。
 */
export function toVisitTimestamp(date: string): string {
  return new Date(`${date}T12:00:00+09:00`).toISOString()
}

/**
 * 指定した日に、すでに訪問履歴があるかどうか。
 * 編集時は自分自身を除外できる。
 */
export function hasVisitOnDate(
  visits: Pick<PlaceVisit, 'id' | 'visited_at'>[],
  date: string,
  excludeVisitId?: string
): boolean {
  return visits.some(
    (visit) =>
      visit.id !== excludeVisitId &&
      toJapanDateString(visit.visited_at) === date
  )
}

/**
 * ローカルタイムゾーンでの今日の日付（YYYY-MM-DD）。
 * 日付入力の初期値に使う。
 */
export function getLocalDateString(date = new Date()): string {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )
  return localDate.toISOString().slice(0, 10)
}
