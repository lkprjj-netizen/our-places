import type { Category, Place } from '../../types'

type PlaceEditFormProps = {
  place: Place
  categories: Category[]

  onCancel: () => void
  onUpdate: (place: Place) => void

  editName: string
  setEditName: (value: string) => void

  editGoogleMapsUrl: string
  setEditGoogleMapsUrl: (value: string) => void

  editingPlaceCategoryId: string | null
  setEditingPlaceCategoryId: (value: string | null) => void

  editMemo: string
  setEditMemo: (value: string) => void
}


function PlaceEditForm({
  place,
  categories,

  onCancel,
  onUpdate,

  editName,
  setEditName,

  editGoogleMapsUrl,
  setEditGoogleMapsUrl,

  editingPlaceCategoryId,
  setEditingPlaceCategoryId,

  editMemo,
  setEditMemo,
}: PlaceEditFormProps) {

  return (
    <div>
      <h3 className="text-lg font-medium text-ink">
        場所を編集
      </h3>

      <input
        type="text"
        value={editName}
        maxLength={50}
        onChange={(e) =>
          setEditName(e.target.value)
        }
        placeholder="場所の名前"
        className="mt-5 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
      />

      <input
        type="url"
        value={editGoogleMapsUrl}
        onChange={(e) =>
          setEditGoogleMapsUrl(e.target.value)
        }
        placeholder="Google Maps URL"
        className="mt-3 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
      />

      <select
        value={editingPlaceCategoryId ?? ''}
        onChange={(e) =>
          setEditingPlaceCategoryId(
            e.target.value || null
          )
        }
        className="mt-3 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
      >
        <option value="">
          カテゴリを選択
        </option>

        {categories.map((item) => (
          <option
            key={item.id}
            value={item.id}
          >
            {item.name}
          </option>
        ))}
      </select>

      <textarea
        value={editMemo}
        onChange={(e) =>
          setEditMemo(e.target.value)
        }
        placeholder="メモ"
        rows={3}
        maxLength={200}
        className="mt-3 w-full resize-none rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
      />

      <div className="mt-4 flex items-center justify-end">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-line px-4 py-2 text-sm text-muted hover:bg-[#FAF6F0]"
          >
            キャンセル
          </button>

          <button
            type="button"
            onClick={() => onUpdate(place)}
            className="rounded-2xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-[#55463D]"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

export default PlaceEditForm
