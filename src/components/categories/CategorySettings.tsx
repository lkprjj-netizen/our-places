import type { Category } from '../../types'
import { GripIcon } from '../ui/icons'

type CategorySettingsProps = {
  categories: Category[]

  editingCategoryId: string | null
  setEditingCategoryId: (id: string | null) => void

  editingCategoryName: string
  setEditingCategoryName: (value: string) => void

  newCategoryName: string
  setNewCategoryName: (value: string) => void

  categoryLoading: boolean

  draggingCategoryId: string | null

  onClose: () => void
  onCreateCategory: () => void
  onUpdateCategory: (categoryId: string) => void
  onDeleteCategory: (category: Category) => void

  onDragStart: (
    categoryId: string,
    pointerId: number
  ) => void
}

function CategorySettings({
  categories,

  editingCategoryId,
  setEditingCategoryId,

  editingCategoryName,
  setEditingCategoryName,

  newCategoryName,
  setNewCategoryName,

  categoryLoading,

  draggingCategoryId,

  onClose,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,

  onDragStart,
}: CategorySettingsProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-paper p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-ink">
            カテゴリを管理
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-sm text-faint hover:text-muted"
          >
            閉じる
          </button>
        </div>

        <p className="mt-2 text-xs text-faint">
          カテゴリの追加・名前変更・並び替え・削除ができます。
        </p>

        <div className="mt-5 space-y-2">
          {categories.map((category) => (
            <div
              key={category.id}
              data-category-id={category.id}
              className={`rounded-2xl border border-[#F0E6DA] bg-[#FAF6F0] p-3 transition ${draggingCategoryId === category.id
                  ? 'scale-[1.02] opacity-50 shadow-md'
                  : ''
                }`}
            >
              {editingCategoryId === category.id ? (
                <div className="flex w-full items-center gap-2">
                  <input
                    type="text"
                    value={editingCategoryName}
                    maxLength={20}
                    onChange={(e) =>
                      setEditingCategoryName(e.target.value)
                    }
                    autoFocus
                    className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCategory(category.id)
                    }
                    disabled={
                      categoryLoading ||
                      !editingCategoryName.trim()
                    }
                    className="shrink-0 rounded-xl bg-ink px-3 py-2 text-sm text-white disabled:opacity-50"
                  >
                    {categoryLoading ? '保存中...' : '保存'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null)
                      setEditingCategoryName('')
                    }}
                    disabled={categoryLoading}
                    className="shrink-0 rounded-xl px-2 py-2 text-sm text-muted"
                  >
                    キャンセル
                  </button>
                </div>
              ) : (
                <div className="flex w-full items-center gap-3">
                  <div
                    className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
                    style={{ touchAction: 'none' }}
                    onPointerDown={(e) => {
                      if (
                        editingCategoryId === category.id ||
                        categoryLoading
                      ) {
                        return
                      }

                      e.preventDefault()

                      onDragStart(
                        category.id,
                        e.pointerId
                      )

                      e.currentTarget.setPointerCapture?.(
                        e.pointerId
                      )
                    }}
                  >
                    <GripIcon className="h-5 w-5 text-[#CBBBA7]" />
                  </div>

                  <span className="min-w-0 flex-1 break-words text-sm text-ink">
                    {category.name}
                  </span>

                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(category.id)
                        setEditingCategoryName(
                          category.name
                        )
                      }}
                      disabled={categoryLoading}
                      className="text-sm text-muted hover:text-ink disabled:opacity-50"
                    >
                      編集
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onDeleteCategory(category)
                      }
                      disabled={categoryLoading}
                      className="text-sm text-red-400 hover:text-red-600 disabled:opacity-50"
                    >
                      削除
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={newCategoryName}
            maxLength={20}
            onChange={(e) =>
              setNewCategoryName(e.target.value)
            }
            placeholder="新しいカテゴリ"
            className="min-w-0 flex-1 rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
          />

          <button
            type="button"
            disabled={
              categoryLoading ||
              categories.length >= 20 ||
              !newCategoryName.trim()
            }
            onClick={onCreateCategory}
            className="shrink-0 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {categories.length >= 20
              ? '上限20件'
              : '追加'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CategorySettings
