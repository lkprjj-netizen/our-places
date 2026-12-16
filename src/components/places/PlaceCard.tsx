import { useEffect, useRef, useState } from 'react'
import PlaceEditForm from './PlaceEditForm'
import ReviewSection from './ReviewSection'
import { getCategoryTheme } from '../../lib/categoryTheme'
import {
  MapPinIcon,
  MoreHorizontalIcon,
  StarIcon,
} from '../ui/icons'

import type {
  Category,
  Place,
  PlaceReview,
  PlaceVisit,
} from '../../types'

type PlaceCardProps = {
  place: Place
  categories: Category[]
  userId: string | null
  reviews: PlaceReview[]
  placeVisits: PlaceVisit[]

  editingPlaceId: string | null
  setEditingPlaceId: (id: string | null) => void

  onUpdate: (place: Place) => void
  onDelete: (place: Place) => void
  onToggleStatus: (place: Place) => void
  onSaveReview: (
    place: Place,
    rating: number,
    review: string
  ) => Promise<void>

  onUpdateVisitDate: (
    visit: PlaceVisit,
    date: string
  ) => Promise<void>

  onDeleteVisit: (
    visit: PlaceVisit
  ) => Promise<void>

  editName: string
  setEditName: (value: string) => void

  editGoogleMapsUrl: string
  setEditGoogleMapsUrl: (value: string) => void

  editingPlaceCategoryId: string | null
  setEditingPlaceCategoryId: (value: string | null) => void


  editMemo: string
  setEditMemo: (value: string) => void

  openPlaceMenuId: string | null
  setOpenPlaceMenuId: (id: string | null) => void

}

function PlaceCard({
  place,
  categories,
  userId,
  reviews,
  placeVisits,

  editingPlaceId,
  setEditingPlaceId,

  onUpdate,
  onDelete,
  onToggleStatus,


  onSaveReview,
  onUpdateVisitDate,
  onDeleteVisit,

  editName,
  setEditName,

  editGoogleMapsUrl,
  setEditGoogleMapsUrl,

  editingPlaceCategoryId,
  setEditingPlaceCategoryId,


  editMemo,
  setEditMemo,

  openPlaceMenuId,
  setOpenPlaceMenuId,
}: PlaceCardProps) {
  const [editingVisitId, setEditingVisitId] =
    useState<string | null>(null)

  const [isEditingVisits, setIsEditingVisits] =
    useState(false)


  const [editingVisitDate, setEditingVisitDate] =
    useState('')

  const [isWritingReview, setIsWritingReview] =
    useState(false)

  const startEditing = (place: Place) => {
    setIsEditingVisits(false)
    setEditingVisitId(null)
    setEditingVisitDate('')
    setIsWritingReview(false)

    setEditingPlaceId(place.id)
    setEditName(place.name)
    setEditGoogleMapsUrl(place.google_maps_url)
    setEditingPlaceCategoryId(place.category_id)
    setEditMemo(place.memo ?? '')
    setOpenPlaceMenuId(null)
  }

  const visitSectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openPlaceMenuId) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement

      if (target.closest('[data-place-menu]')) {
        return
      }

      setOpenPlaceMenuId(null)
    }

    document.addEventListener(
      'pointerdown',
      handlePointerDown
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handlePointerDown
      )
    }
  }, [openPlaceMenuId])

  useEffect(() => {
    if (!isEditingVisits) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target

      if (
        target instanceof Node &&
        visitSectionRef.current?.contains(target)
      ) {
        return
      }

      setIsEditingVisits(false)
      setEditingVisitId(null)
      setEditingVisitDate('')
    }

    document.addEventListener(
      'pointerdown',
      handlePointerDown
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handlePointerDown
      )
    }
  }, [isEditingVisits])

  const formatVisitDate = (date: string) => {
    return new Date(date).toLocaleDateString(
      'ja-JP'
    )
  }

  const getLocalDateValue = (date: string) => {
    const parsed = new Date(date)

    const localDate = new Date(
      parsed.getTime() -
      parsed.getTimezoneOffset() * 60000
    )

    return localDate.toISOString().slice(0, 10)
  }

  const startEditingVisit = (
    visit: PlaceVisit
  ) => {
    setEditingVisitId(visit.id)
    setEditingVisitDate(
      getLocalDateValue(visit.visited_at)
    )
  }

  const cancelEditingVisit = () => {
    setEditingVisitId(null)
    setEditingVisitDate('')
  }

  const saveEditingVisit = async (
    visit: PlaceVisit
  ) => {
    if (!editingVisitDate) {
      return
    }

    await onUpdateVisitDate(
      visit,
      editingVisitDate
    )

    setEditingVisitId(null)
    setEditingVisitDate('')
  }

  const category = categories.find(
    (item) => item.id === place.category_id
  )
  const categoryTheme = getCategoryTheme(category, categories)
  const placeReviews = reviews.filter(
    (review) => review.place_id === place.id
  )
  const averageRating =
    placeReviews.length > 0
      ? placeReviews.reduce((sum, review) => sum + review.rating, 0) /
        placeReviews.length
      : null
  const latestVisit = placeVisits[placeVisits.length - 1]

  return (
    <article className="relative rounded-[22px] border border-line bg-paper p-3 shadow-[0_7px_18px_rgba(91,70,56,0.06)]">
      {editingPlaceId === place.id ? (
        <div className="p-3">
          <PlaceEditForm
            place={place}
            categories={categories}
            onCancel={() => setEditingPlaceId(null)}
            onUpdate={onUpdate}
            editName={editName}
            setEditName={setEditName}
            editGoogleMapsUrl={editGoogleMapsUrl}
            setEditGoogleMapsUrl={setEditGoogleMapsUrl}
            editingPlaceCategoryId={editingPlaceCategoryId}
            setEditingPlaceCategoryId={setEditingPlaceCategoryId}
            editMemo={editMemo}
            setEditMemo={setEditMemo}
          />
        </div>
      ) : (
        <>
          <div className="flex gap-3.5">
            {/* 写真を入れるまでのサムネイル領域。カテゴリ色で場所を見分けやすくする */}
            <div
              className="relative grid min-h-[112px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-2xl text-white/95 max-[380px]:w-16"
              style={{ background: categoryTheme.gradient }}
              aria-hidden="true"
            >
              <span className="absolute -right-9 -top-9 h-[86px] w-[86px] rounded-full bg-white/20" />
              <span className="absolute -bottom-10 -left-8 h-20 w-20 rounded-full bg-black/10" />
              <MapPinIcon className="relative h-8 w-8" />
            </div>

            <div className="min-w-0 flex-1 py-1">
              <div className="flex items-start gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: categoryTheme.soft,
                    color: categoryTheme.text,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: categoryTheme.dot }}
                  />
                  {category?.name ?? 'カテゴリなし'}
                </span>

                <div data-place-menu className="relative ml-auto shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenPlaceMenuId(
                        openPlaceMenuId === place.id ? null : place.id
                      )
                    }
                    className="grid h-8 w-8 place-items-center rounded-full text-faint transition hover:bg-[#F4ECE5] hover:text-muted"
                    aria-label="場所の操作"
                    aria-expanded={openPlaceMenuId === place.id}
                  >
                    <MoreHorizontalIcon className="h-5 w-5" />
                  </button>

                  {openPlaceMenuId === place.id && (
                    <div className="absolute right-0 top-9 z-20 w-28 rounded-2xl border border-line bg-paper p-1 shadow-lg">
                      {/* 編集はカップルメンバーなら可能 */}
                      <button
                        type="button"
                        onClick={() => startEditing(place)}
                        className="w-full rounded-xl px-3 py-2 text-left text-sm text-muted hover:bg-[#F8F1ED]"
                      >
                        編集
                      </button>

                      {/* 削除は登録者本人のみ */}
                      {userId === place.added_by && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenPlaceMenuId(null)
                            onDelete(place)
                          }}
                          className="w-full rounded-xl px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50"
                        >
                          削除
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <h3 className="mt-2 break-words text-base font-semibold leading-snug text-ink">
                {place.name}
              </h3>

              {place.memo && (
                <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap text-[13px] leading-6 text-muted">
                  {place.memo}
                </p>
              )}

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
                {place.google_maps_url && (
                  <a
                    href={place.google_maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-accent hover:text-accent-dark"
                  >
                    <MapPinIcon className="h-3.5 w-3.5" />
                    Google Maps
                  </a>
                )}
                <span>
                  {userId === place.added_by
                    ? 'あなたが追加'
                    : 'パートナーが追加'}
                </span>
                {place.status === 'visited' && latestVisit && (
                  <span>{formatVisitDate(latestVisit.visited_at)}に訪問</span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                {averageRating !== null ? (
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-bold text-[#A8742C]">
                    <StarIcon className="h-4 w-4" filled />
                    {averageRating.toFixed(1)}
                    <span className="font-medium text-faint">
                      （{placeReviews.length}人）
                    </span>
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => onToggleStatus(place)}
                  className={
                    place.status === 'visited'
                      ? 'shrink-0 rounded-full border border-[#DCCDBB] bg-paper px-3.5 py-2 text-xs font-bold text-muted transition hover:bg-[#F8F1ED]'
                      : 'shrink-0 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white transition hover:bg-[#55463D]'
                  }
                >
                  {place.status === 'visited'
                    ? '行きたいに戻す'
                    : '行った'}
                </button>
              </div>
            </div>
          </div>

          {/* 訪問履歴 */}
          {placeVisits.length > 0 && (
            <div
              ref={visitSectionRef}
              className="mx-1 mt-4 border-t border-[#F0E6DA] pt-4"
            >

              {/* 見出し */}
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold tracking-wide text-faint">
                  訪問履歴
                </p>

                {!isEditingVisits ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlaceId(null)
                      setIsWritingReview(false)
                      setIsEditingVisits(true)
                      setEditingVisitId(null)
                      setEditingVisitDate('')
                    }}
                    className="text-xs text-stone-400 underline"
                  >
                    編集
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingVisits(false)
                      setEditingVisitId(null)
                      setEditingVisitDate('')
                    }}
                    className="text-xs text-stone-400 underline"
                  >
                    閉じる
                  </button>
                )}
              </div>

              {/* 訪問履歴一覧 */}
              <div className="space-y-2">
                {placeVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF6F0] px-3 py-2"
                  >
                    {isEditingVisits && editingVisitId === visit.id ? (
                      <>
                        {/* 日付編集 */}
                        <input
                          type="date"
                          value={editingVisitDate}
                          onChange={(e) =>
                            setEditingVisitDate(e.target.value)
                          }
                          className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-stone-400"
                        />

                        {/* 編集中の操作 */}
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              saveEditingVisit(visit)
                            }
                            className="text-xs text-stone-600 underline"
                          >
                            保存
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onDeleteVisit(visit)
                            }
                            className="text-xs text-red-400 underline"
                          >
                            削除
                          </button>

                          <button
                            type="button"
                            onClick={cancelEditingVisit}
                            className="text-xs text-stone-400 underline"
                          >
                            戻す
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* 通常時・編集モード時の日付 */}
                        <span className="text-sm text-muted">
                          {formatVisitDate(visit.visited_at)}
                        </span>

                        {/* 編集モード時だけ個別操作を表示 */}
                        {isEditingVisits && (
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                startEditingVisit(visit)
                              }
                              className="text-xs text-stone-400 underline"
                            >
                              選択
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {place.status === 'visited' && (
            <ReviewSection
              place={place}
              reviews={reviews}
              userId={userId}
              onSaveReview={onSaveReview}
              isWritingReview={isWritingReview}
              setIsWritingReview={setIsWritingReview}
              onOpenReview={() => {
                setEditingPlaceId(null)
                setIsEditingVisits(false)
                setEditingVisitId(null)
                setEditingVisitDate('')
              }}
            />
          )}
        </>
      )}
    </article>
  )
}

export default PlaceCard
