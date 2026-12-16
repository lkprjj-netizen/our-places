import { useEffect, useRef, useState } from 'react'

import type {
  Place,
  PlaceReview,
} from '../../types'
import { StarIcon } from '../ui/icons'

type ReviewSectionProps = {
  place: Place
  reviews: PlaceReview[]
  userId: string | null
  onSaveReview: (
    place: Place,
    rating: number,
    review: string
  ) => Promise<void>

  isWritingReview: boolean
  setIsWritingReview: (
    value: boolean | ((prev: boolean) => boolean)
  ) => void
  onOpenReview: () => void
}

function ReviewSection({
  place,
  reviews,
  userId,
  onSaveReview,
  isWritingReview,
  setIsWritingReview,
  onOpenReview,
}: ReviewSectionProps) {
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState('')
  const reviewSectionRef = useRef<HTMLDivElement>(null)
  const reviewToggleButtonRef = useRef<HTMLButtonElement>(null)

  const placeReviews = reviews.filter(
    (item) => item.place_id === place.id
  )

  const myReview = reviews.find(
    (item) =>
      item.place_id === place.id &&
      item.user_id === userId
  )

  useEffect(() => {
    if (!isWritingReview) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target

      if (!(target instanceof Node)) {
        return
      }

      // 評価入力欄の内部なら閉じない
      if (reviewSectionRef.current?.contains(target)) {
        return
      }

      // 開閉ボタンなら閉じない
      // ボタン自身の onClick で開閉する
      if (reviewToggleButtonRef.current?.contains(target)) {
        return
      }

      setIsWritingReview(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isWritingReview, setIsWritingReview])

  const handleToggle = () => {
    if (isWritingReview) {
      setIsWritingReview(false)
      return
    }

    setRating(myReview?.rating ?? 0)
    setReview(myReview?.review ?? '')
    onOpenReview()
    setIsWritingReview(true)
  }

  const handleCancel = () => {
    setIsWritingReview(false)
    setRating(0)
    setReview('')
  }

  const handleSave = async () => {
    await onSaveReview(place, rating, review)

    setIsWritingReview(false)
    setRating(0)
    setReview('')
  }

  return (
    <>
      {placeReviews.map((item) => (
        <div
          key={item.id}
          className="mx-1 mt-4 border-t border-[#F0E6DA] pt-4"
        >
          <p className="text-xs font-bold tracking-wide text-faint">
            {item.user_id === userId
              ? 'あなたの評価'
              : '相手の評価'}
          </p>

          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                filled={star <= item.rating}
                className={`h-4 w-4 ${
                  star <= item.rating
                    ? 'text-[#C08A3E]'
                    : 'text-[#E2D5C6]'
                }`}
              />
            ))}
          </div>

          {item.review && (
            <p className="mt-2 text-sm leading-6 text-muted">
              {item.review}
            </p>
          )}
        </div>
      ))}

      <button
        ref={reviewToggleButtonRef}
        type="button"
        onClick={handleToggle}
        className="mx-1 mt-4 text-sm font-medium text-accent underline decoration-[#D8B8AC] underline-offset-4 hover:text-accent-dark"
      >
        {isWritingReview
          ? '評価画面を閉じる'
          : myReview
            ? '評価・感想を編集'
            : '評価・感想を残す'}
      </button>

      {isWritingReview && (
        <div
          ref={reviewSectionRef}
          className="mx-1 mt-4 border-t border-[#F0E6DA] pt-4"
        >
          <p className="text-sm font-semibold text-ink">
            評価
          </p>

          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star}点`}
                className={`rounded-full p-0.5 transition hover:scale-110 ${
                  star <= rating
                    ? 'text-[#C08A3E]'
                    : 'text-[#E2D5C6]'
                }`}
              >
                <StarIcon className="h-7 w-7" filled={star <= rating} />
              </button>
            ))}
          </div>

          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="感想を残す"
            rows={3}
            className="mt-3 w-full resize-none rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent/10"
          />

          <div className="mt-3 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="text-sm font-medium text-faint hover:text-muted"
            >
              キャンセル
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition hover:bg-[#55463D]"
            >
              保存
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default ReviewSection