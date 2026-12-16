import PlaceCard from './PlaceCard'
import { HeartIcon, MapPinIcon } from '../ui/icons'

import type {
  Category,
  Place,
  PlaceReview,
  PlaceVisit,
} from '../../types'

type PlaceListProps = {
  filteredPlaces: Place[]
  categories: Category[]
  userId: string | null
  reviews: PlaceReview[]

  placeTab: 'want' | 'visited'
  searchQuery: string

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

  onDeleteVisit: (visit: PlaceVisit) => Promise<void>

  editName: string
  setEditName: (value: string) => void

  editGoogleMapsUrl: string
  setEditGoogleMapsUrl: (value: string) => void

  editingPlaceCategoryId: string | null
  setEditingPlaceCategoryId: (value: string | null) => void

  editMemo: string
  setEditMemo: (value: string) => void

  placeVisits: PlaceVisit[]

  openPlaceMenuId: string | null
  setOpenPlaceMenuId: (id: string | null) => void
}

function PlaceList({
  filteredPlaces,
  categories,
  userId,
  reviews,
  placeTab,
  searchQuery,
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
  placeVisits,
  openPlaceMenuId,
  setOpenPlaceMenuId,
}: PlaceListProps) {
  // カテゴリの並び順は保ちつつ、見出しで区切らず1つのリストとして表示する。
  // カテゴリは各カードの色付きラベルで判別できる。
  const categoryOrder = new Map(
    categories.map((category, index) => [category.id, index])
  )

  const orderedPlaces = [...filteredPlaces].sort((a, b) => {
    const aOrder = categoryOrder.get(a.category_id) ?? Number.MAX_SAFE_INTEGER
    const bOrder = categoryOrder.get(b.category_id) ?? Number.MAX_SAFE_INTEGER
    return aOrder - bOrder
  })

  if (orderedPlaces.length === 0) {
    return (
      <div className="pb-32 pt-2">
        <div className="rounded-[24px] border border-dashed border-[#DCCDBB] bg-paper px-6 py-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
            {placeTab === 'want' ? (
              <MapPinIcon className="h-5 w-5" />
            ) : (
              <HeartIcon className="h-5 w-5" />
            )}
          </div>
          <p className="mt-4 text-sm font-medium text-ink">
            {searchQuery.trim()
              ? `「${searchQuery}」に一致する場所はありません`
              : placeTab === 'want'
                ? 'まだ行きたい場所がありません'
                : 'まだ行った場所がありません'}
          </p>
          <p className="mt-1.5 text-[13px] leading-6 text-muted">
            {searchQuery.trim()
              ? '検索条件を変えて、もう一度探してみてください。'
              : placeTab === 'want'
                ? '気になった場所を、最初のひとつとして残してみましょう。'
                : '訪れた場所を記録すると、ふたりの思い出が増えていきます。'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 pb-32 pt-1">
      {orderedPlaces.map((place) => {
        const sortedPlaceVisits = placeVisits
          .filter((visit) => visit.place_id === place.id)
          .sort(
            (a, b) =>
              new Date(a.visited_at).getTime() -
              new Date(b.visited_at).getTime()
          )

        return (
          <div
            key={place.id}
            id={`place-${place.id}`}
            className="scroll-mt-24"
          >
            <PlaceCard
              place={place}
              categories={categories}
              userId={userId}
              reviews={reviews}
              placeVisits={sortedPlaceVisits}
              editingPlaceId={editingPlaceId}
              setEditingPlaceId={setEditingPlaceId}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onToggleStatus={onToggleStatus}
              onSaveReview={onSaveReview}
              onUpdateVisitDate={onUpdateVisitDate}
              onDeleteVisit={onDeleteVisit}
              editName={editName}
              setEditName={setEditName}
              editGoogleMapsUrl={editGoogleMapsUrl}
              setEditGoogleMapsUrl={setEditGoogleMapsUrl}
              editingPlaceCategoryId={editingPlaceCategoryId}
              setEditingPlaceCategoryId={setEditingPlaceCategoryId}
              editMemo={editMemo}
              setEditMemo={setEditMemo}
              openPlaceMenuId={openPlaceMenuId}
              setOpenPlaceMenuId={setOpenPlaceMenuId}
            />
          </div>
        )
      })}
    </div>
  )
}

export default PlaceList
