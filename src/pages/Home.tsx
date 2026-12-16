import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import SpaceSettings from '../components/couple/SpaceSettings'
import { getCategoryTheme } from '../lib/categoryTheme'
import {
  getLocalDateString,
  hasVisitOnDate,
  toVisitTimestamp,
} from '../lib/date'
import { countPlacesByStatus, filterPlaces } from '../lib/places'
import {
  validateCategoryName,
  validatePlaceInput,
  validateRating,
} from '../lib/validation'
import {
  GripIcon,
  HeartIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  XIcon,
} from '../components/ui/icons'



import type {
  Couple,
  Category,
  Place,
  PlaceReview,
  PlaceVisit,
} from '../types'

import PlaceList from '../components/places/PlaceList'

function Home() {
  const [loading, setLoading] = useState(false)
  const [joinLoading, setJoinLoading] = useState(false)
  const [placeLoading, setPlaceLoading] = useState(false)

  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState('')

  const [couple, setCouple] = useState<Couple | null>(null)
  const [places, setPlaces] = useState<Place[]>([])

  const [placeName, setPlaceName] = useState('')
  const [googleMapsUrl, setGoogleMapsUrl] = useState('')
  const [memo, setMemo] = useState('')

  const [userId, setUserId] = useState<string | null>(null)

  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null)

  const [editName, setEditName] = useState('')
  const [editGoogleMapsUrl, setEditGoogleMapsUrl] = useState('')
  const [editMemo, setEditMemo] = useState('')

  const [reviews, setReviews] = useState<PlaceReview[]>([])
  const [placeVisits, setPlaceVisits] = useState<PlaceVisit[]>([])

  const [placeTab, setPlaceTab] = useState<'want' | 'visited'>('want')
  const [showStickyTabs, setShowStickyTabs] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const [categoryFilter, setCategoryFilter] = useState('すべて')

  const [showSpaceSettings, setShowSpaceSettings] = useState(false)
  const [spaceName, setSpaceName] = useState('')
  const [spaceNameLoading, setSpaceNameLoading] = useState(false)

  const [isPartnerConnected, setIsPartnerConnected] = useState(false)
  const [showAddPlaceModal, setShowAddPlaceModal] = useState(false)

  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)
  const [editingPlaceCategoryId, setEditingPlaceCategoryId] =
    useState<string | null>(null)
  const [editingCategoryName, setEditingCategoryName] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')
  const [categoryLoading, setCategoryLoading] = useState(false)

  const [draggingCategoryId, setDraggingCategoryId] = useState<string | null>(null)
  const [dragPointerId, setDragPointerId] = useState<number | null>(null)
  // ドラッグ中の最新カテゴリ順を保持
  const categoriesRef = useRef<Category[]>([])

  const [showCategorySettings, setShowCategorySettings] = useState(false)

  const [showVisitDateModal, setShowVisitDateModal] = useState(false)
  const [visitDatePlace, setVisitDatePlace] = useState<Place | null>(null)
  const [visitDate, setVisitDate] = useState('')
  const [visitDateLoading, setVisitDateLoading] = useState(false)

  const [openPlaceMenuId, setOpenPlaceMenuId] =
    useState<string | null>(null)

  const [scrollToPlaceId, setScrollToPlaceId] =
    useState<string | null>(null)

  // --------------------------------------------------
  // 初期読み込み
  // --------------------------------------------------

  useEffect(() => {
    loadCouple()

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadCouple()
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [])


  useEffect(() => {
    if (!draggingCategoryId || dragPointerId === null) {
      return
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerId !== dragPointerId) {
        return
      }

      e.preventDefault()

      const target = document.elementFromPoint(
        e.clientX,
        e.clientY
      ) as HTMLElement | null

      const targetCategoryElement =
        target?.closest<HTMLElement>('[data-category-id]')

      if (!targetCategoryElement) {
        return
      }

      const targetCategoryId =
        targetCategoryElement.dataset.categoryId

      if (!targetCategoryId) {
        return
      }

      if (targetCategoryId === draggingCategoryId) {
        return
      }

      const currentCategories = categoriesRef.current

      const currentIndex = currentCategories.findIndex(
        (item) => item.id === draggingCategoryId
      )

      const targetIndex = currentCategories.findIndex(
        (item) => item.id === targetCategoryId
      )

      if (
        currentIndex === -1 ||
        targetIndex === -1
      ) {
        return
      }

      const reordered = [...currentCategories]

      const [dragged] = reordered.splice(
        currentIndex,
        1
      )

      reordered.splice(
        targetIndex,
        0,
        dragged
      )

      const nextCategories = reordered.map(
        (item, index) => ({
          ...item,
          sort_order: index + 1,
        })
      )

      categoriesRef.current = nextCategories
      setCategories(nextCategories)
    }

    const handlePointerUp = async (e: PointerEvent) => {
      if (e.pointerId !== dragPointerId) {
        return
      }

      e.preventDefault()

      const finalCategories = [
        ...categoriesRef.current,
      ]

      setDraggingCategoryId(null)
      setDragPointerId(null)

      if (finalCategories.length === 0) {
        return
      }

      setCategoryLoading(true)
      setError('')

      try {
        const results = await Promise.all(
          finalCategories.map((category, index) =>
            supabase
              .from('categories')
              .update({
                sort_order: index + 1,
              })
              .eq('id', category.id)
              .eq('couple_id', category.couple_id)
          )
        )

        const failed = results.find(
          (result) => result.error
        )

        if (failed?.error) {
          throw failed.error
        }

        // 保存成功後にrefも正規化
        const savedCategories =
          finalCategories.map((category, index) => ({
            ...category,
            sort_order: index + 1,
          }))

        categoriesRef.current = savedCategories
        setCategories(savedCategories)
      } catch (error) {
        console.error(
          'Category reorder error:',
          error
        )

        setError(
          error instanceof Error
            ? `カテゴリの並び替えエラー: ${error.message}`
            : 'カテゴリの並び替えに失敗しました。'
        )

        if (couple) {
          await loadCategories(couple.id)
        }
      } finally {
        setCategoryLoading(false)
      }
    }

    const handlePointerCancel = (e: PointerEvent) => {
      if (e.pointerId !== dragPointerId) {
        return
      }

      // DBには保存せず、サーバー上の順番に戻す
      setDraggingCategoryId(null)
      setDragPointerId(null)

      if (couple) {
        loadCategories(couple.id)
      }
    }

    window.addEventListener(
      'pointermove',
      handlePointerMove,
      { passive: false }
    )

    window.addEventListener(
      'pointerup',
      handlePointerUp
    )

    window.addEventListener(
      'pointercancel',
      handlePointerCancel
    )

    return () => {
      window.removeEventListener(
        'pointermove',
        handlePointerMove
      )

      window.removeEventListener(
        'pointerup',
        handlePointerUp
      )

      window.removeEventListener(
        'pointercancel',
        handlePointerCancel
      )
    }
  }, [
    draggingCategoryId,
    dragPointerId,
    couple,
  ])

  // 件数カードが見えなくなったら、画面上部に小さなタブを出す。
  // 一覧をスクロールしたあとでも、一番上に戻らず切り替えられるようにするため。
  useEffect(() => {
    const handleScroll = () => {
      setShowStickyTabs(window.scrollY > 520)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    if (!scrollToPlaceId || placeTab !== 'visited') {
      return
    }

    // タブ切り替え後にDOMが更新されてからスクロール
    const frameId = requestAnimationFrame(() => {
      const target = document.getElementById(
        `place-${scrollToPlaceId}`
      )

      if (!target) {
        return
      }

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })

      setScrollToPlaceId(null)
    })

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [scrollToPlaceId, placeTab])


  // --------------------------------------------------
  // 自分の共有スペースを取得
  // --------------------------------------------------

  const loadCouple = async () => {
    setError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('ログイン情報を取得できませんでした。')
        return
      }

      setUserId(user.id)

      const { data: member, error: memberError } = await supabase
        .from('couple_members')
        .select('couple_id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle()

      if (memberError) {
        console.error('Member lookup error:', memberError)
        setError(`メンバー情報取得エラー: ${memberError.message}`)
        return
      }

      if (!member) {
        setCouple(null)
        return
      }

      const { data: coupleData, error: coupleError } = await supabase
        .from('couples')
        .select('id, name, invite_code')
        .eq('id', member.couple_id)
        .single()

      if (coupleError) {
        console.error('Couple lookup error:', coupleError)
        setError(`共有スペース取得エラー: ${coupleError.message}`)
        return
      }

      const { data: members, error: membersError } = await supabase
        .from('couple_members')
        .select('user_id')
        .eq('couple_id', member.couple_id)

      if (membersError) {
        console.error('Couple members lookup error:', membersError)
        setError(`メンバー情報取得エラー: ${membersError.message}`)
        return
      }

      setIsPartnerConnected((members?.length ?? 0) >= 2)

      setCouple(coupleData)

      await loadCategories(coupleData.id)
      await loadPlaces(coupleData.id)
    } catch (err) {
      console.error(err)
      setError('データの取得に失敗しました。')
    }
  }

  // --------------------------------------------------
  // Category取得
  // --------------------------------------------------

  const loadCategories = async (coupleId: string) => {
    const { data, error } = await supabase
      .from('categories')
      .select('id, couple_id, name, sort_order')
      .eq('couple_id', coupleId)
      .order('sort_order', { ascending: true })

    if (error) {
      console.error('Categories lookup error:', error)
      setError(`カテゴリの取得エラー: ${error.message}`)
      return
    }

    const nextCategories = data ?? []

    categoriesRef.current = nextCategories
    setCategories(nextCategories)
  }


  const createCategory = async () => {
    if (!couple) {
      return
    }

    const name = newCategoryName.trim()
    const validationError = validateCategoryName(
      name,
      categories.length
    )

    if (validationError) {
      setError(validationError)
      return
    }

    setCategoryLoading(true)
    setError('')

    const { error } = await supabase.rpc('create_category', {
      p_couple_id: couple.id,
      p_name: name,
    })

    if (error) {
      console.error('Category creation error:', error)
      setError(`カテゴリの追加エラー: ${error.message}`)
      setCategoryLoading(false)
      return
    }

    setNewCategoryName('')

    await loadCategories(couple.id)

    setCategoryLoading(false)
  }

  const deleteCategory = async (category: Category) => {
    if (!couple) {
      return
    }

    if (categories.length <= 1) {
      setError('カテゴリは1件以上必要です。')
      return
    }

    const placeCount = places.filter(
      (place) => place.category_id === category.id
    ).length

    if (placeCount > 0) {
      setError(
        `「${category.name}」には${placeCount}件の場所が登録されているため削除できません。`
      )
      return
    }

    const confirmed = window.confirm(
      `「${category.name}」を削除しますか？`
    )

    if (!confirmed) {
      return
    }

    setCategoryLoading(true)
    setError('')

    const { error: deleteError } = await supabase.rpc(
      'delete_category',
      {
        p_category_id: category.id,
      }
    )

    if (deleteError) {
      console.error('Category deletion error:', deleteError)
      setError(`カテゴリの削除エラー: ${deleteError.message}`)
      setCategoryLoading(false)
      return
    }

    if (categoryFilter === category.id) {
      setCategoryFilter('すべて')
    }

    await loadCategories(couple.id)

    setCategoryLoading(false)
  }

  const updateCategory = async (categoryId: string) => {
    const name = editingCategoryName.trim()

    if (!name) {
      setError('カテゴリ名を入力してください。')
      return
    }

    setCategoryLoading(true)
    setError('')

    const { error } = await supabase
      .from('categories')
      .update({
        name,
      })
      .eq('id', categoryId)
      .eq('couple_id', couple?.id)

    if (error) {
      console.error('Category update error:', error)
      setError(`カテゴリの更新エラー: ${error.message}`)
      setCategoryLoading(false)
      return
    }

    if (couple) {
      await loadCategories(couple.id)
    }

    setEditingCategoryId(null)
    setEditingCategoryName('')
    setCategoryLoading(false)
  }

  // --------------------------------------------------
  // Places取得
  // --------------------------------------------------

  const loadPlaces = async (coupleId: string) => {
    const { data, error: placesError } = await supabase
      .from('places')
      .select('*')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false })

    if (placesError) {
      console.error('Places lookup error:', placesError)
      setError(`場所の取得エラー: ${placesError.message}`)
      return
    }

    setPlaces(data ?? [])

    const placeIds = (data ?? []).map((place) => place.id)

    if (placeIds.length > 0) {
      const { data: visits, error: visitsError } = await supabase
        .from('place_visits')
        .select('id, place_id, visited_at, created_at')
        .in('place_id', placeIds)
        .order('visited_at', { ascending: false })

      if (visitsError) {
        console.error('Place visits lookup error:', visitsError)
        setError(`訪問履歴の取得エラー: ${visitsError.message}`)
        return
      }

      setPlaceVisits(visits ?? [])
    } else {
      setPlaceVisits([])
    }

    await loadReviews()
  }


  const loadReviews = async () => {
    const { data, error: reviewsError } = await supabase
      .from('place_reviews')
      .select('id, place_id, user_id, rating, review')

    if (reviewsError) {
      console.error('Reviews lookup error:', reviewsError)
      setError(`評価の取得エラー: ${reviewsError.message}`)
      return
    }

    setReviews(data ?? [])
  }


  // --------------------------------------------------
  // ログアウト
  // --------------------------------------------------

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      console.error('Sign out error:', signOutError)
      setError(`ログアウトエラー: ${signOutError.message}`)
    }
  }

  // --------------------------------------------------
  // 共有スペース作成
  // --------------------------------------------------

  const createCouple = async () => {
    setLoading(true)
    setError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('ログイン情報を取得できませんでした。')
        return
      }

      const { data: coupleData, error: coupleError } = await supabase
        .rpc('create_couple_with_categories')

      if (coupleError) {
        console.error('Couple creation error:', coupleError)
        setError(`共有スペース作成エラー: ${coupleError.message}`)
        return
      }

      if (!coupleData) {
        setError('共有スペースを作成できませんでした。')
        return
      }

      alert(
        `共有スペースを作成しました！\n招待コード：${coupleData.invite_code}`
      )

      await loadCouple()
    } catch (err) {
      console.error(err)
      setError('共有スペースの作成に失敗しました。')
    } finally {
      setLoading(false)
    }
  }


  // --------------------------------------------------
  // 招待コードで参加
  // --------------------------------------------------

  const joinCouple = async () => {
    setJoinLoading(true)
    setError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('ログイン情報を取得できませんでした。')
        return
      }

      const code = inviteCode.trim()

      if (!code) {
        setError('招待コードを入力してください。')
        return
      }

      const { data: coupleData, error: coupleError } = await supabase
        .from('couples')
        .select('id, name, invite_code')
        .eq('invite_code', code)
        .maybeSingle()

      if (coupleError) {
        console.error('Find couple error:', coupleError)
        setError(`共有スペース検索エラー: ${coupleError.message}`)
        return
      }

      if (!coupleData) {
        setError('招待コードが見つかりません。')
        return
      }

      const { error: memberError } = await supabase
        .from('couple_members')
        .insert({
          couple_id: coupleData.id,
          user_id: user.id,
        })

      if (memberError) {
        console.error('Join couple error:', memberError)

        if (memberError.code === '23505') {
          setError('すでにこの共有スペースに参加しています。')
        } else {
          setError(`参加エラー: ${memberError.message}`)
        }

        return
      }

      alert('共有スペースに参加しました！')

      setInviteCode('')
      await loadCouple()
    } finally {
      setJoinLoading(false)
    }
  }

  // --------------------------------------------------
  // 場所を追加
  // --------------------------------------------------

  const createPlace = async () => {
    setPlaceLoading(true)
    setError('')

    try {
      if (!couple) {
        setError('共有スペースがありません。')
        return
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('ログイン情報を取得できませんでした。')
        return
      }

      const validationError = validatePlaceInput({
        name: placeName,
        memo,
        categoryId,
      })

      if (validationError) {
        setError(validationError)
        return
      }

      const { error: placeError } = await supabase
        .from('places')
        .insert({
          id: crypto.randomUUID(),
          couple_id: couple.id,
          name: placeName.trim(),
          google_maps_url: googleMapsUrl.trim(),
          category_id: categoryId,
          memo: memo.trim() || null,
          status: 'want',
          added_by: user.id,
        })


      if (placeError) {
        console.error('Place creation error:', {
          code: placeError.code,
          message: placeError.message,
          details: placeError.details,
          hint: placeError.hint,
        })
        setError(`場所の追加エラー: ${placeError.message}`)
        return
      }

      setPlaceName('')
      setGoogleMapsUrl('')
      setCategoryId(null)
      setMemo('')

      await loadPlaces(couple.id)

      setShowAddPlaceModal(false)
    } finally {
      setPlaceLoading(false)
    }
  }

  // --------------------------------------------------
  // 編集機能
  // --------------------------------------------------

  const updatePlace = async (place: Place) => {
    setError('')

    const validationError = validatePlaceInput({
      name: editName,
      memo: editMemo,
      categoryId: editingPlaceCategoryId,
    })

    if (validationError) {
      setError(validationError)
      return
    }

    const { error: updateError } = await supabase
      .from('places')
      .update({
        name: editName.trim(),
        google_maps_url: editGoogleMapsUrl.trim(),
        category_id: editingPlaceCategoryId,
        memo: editMemo.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', place.id)

    if (updateError) {
      console.error('Place update error:', updateError)
      setError(`場所の更新エラー: ${updateError.message}`)
      return
    }

    setEditingPlaceId(null)
    await loadPlaces(place.couple_id)
  }

  const deletePlace = async (place: Place) => {
    const confirmed = window.confirm(
      `「${place.name}」を削除しますか？`
    )

    if (!confirmed) {
      return
    }

    setError('')

    const { error: deleteError } = await supabase
      .from('places')
      .delete()
      .eq('id', place.id)
      .eq('added_by', userId)
      .select()

    if (deleteError) {
      setError(`場所の削除エラー: ${deleteError.message}`)
      return
    }

    await loadPlaces(place.couple_id)
  }

  // --------------------------------------------------
  // 評価保存
  // --------------------------------------------------

  const saveReview = async (
    place: Place,
    rating: number,
    review: string
  ) => {
    setError('')

    const validationError = validateRating(rating)

    if (validationError) {
      setError(validationError)
      return
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setError('ログイン情報を取得できませんでした。')
      return
    }

    const { error: reviewError } = await supabase
      .from('place_reviews')
      .upsert(
        {
          place_id: place.id,
          user_id: user.id,
          rating,
          review: review.trim() || null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'place_id,user_id',
        }
      )

    if (reviewError) {
      console.error('Review save error:', reviewError)
      setError(`評価・感想の保存エラー: ${reviewError.message}`)
      return
    }

    await loadPlaces(place.couple_id)
  }


  // --------------------------------------------------
  // 行ったかどうかの切り替え
  // --------------------------------------------------

  const togglePlaceStatus = async (place: Place) => {
    setError('')

    // 「行った」→「行きたい」は即時変更せず確認
    if (place.status === 'visited') {
      const confirmed = window.confirm(
        `「${place.name}」を「行きたい」に戻しますか？`
      )

      if (!confirmed) {
        return
      }

      const {
        data: updatedPlace,
        error: updateError,
      } = await supabase.rpc(
        'reset_place_status',
        {
          p_place_id: place.id,
        }
      )


      if (updateError) {
        console.error(
          'Place status update error:',
          updateError
        )

        setError(
          `ステータス変更エラー: ${updateError.message}`
        )

        return
      }

      if (!updatedPlace) {
        setError(
          '場所のステータスを変更できませんでした。RLSなどの権限設定を確認してください。'
        )

        return
      }

      await loadPlaces(place.couple_id)

      return
    }

    // 「行きたい」→「行った」は訪問日を入力してから登録
    setVisitDatePlace(place)

    setVisitDate(getLocalDateString())
    setShowVisitDateModal(true)
  }

  const saveVisitDate = async () => {
    if (!visitDatePlace || !visitDate) {
      return
    }

    setVisitDateLoading(true)
    setError('')

    try {
      // フロント側で事前チェック
      const {
        data: existingVisits,
        error: existingError,
      } = await supabase
        .from('place_visits')
        .select('id, visited_at')
        .eq('place_id', visitDatePlace.id)

      if (existingError) {
        throw new Error(
          `訪問履歴の確認エラー: ${existingError.message}`
        )
      }

      const duplicated = hasVisitOnDate(
        existingVisits ?? [],
        visitDate
      )

      if (duplicated) {
        setError('この日はすでに訪問履歴があります。')
        return
      }

      const visitedAt = toVisitTimestamp(visitDate)

      const { error: visitError } = await supabase.rpc(
        'create_place_visit',
        {
          p_place_id: visitDatePlace.id,
          p_visited_at: visitedAt,
        }
      )

      if (visitError) {
        // DB側のUNIQUE制約/RPCによる重複
        if (
          visitError.message.includes(
            'この日はすでに訪問履歴があります'
          )
        ) {
          setError('この日はすでに訪問履歴があります。')
          return
        }

        throw new Error(
          `訪問履歴の保存エラー: ${visitError.message}`
        )
      }

      await loadPlaces(visitDatePlace.couple_id)

      setShowVisitDateModal(false)
      setVisitDatePlace(null)
      setVisitDate('')
    } catch (error) {
      console.error(
        'Save visit date error:',
        error
      )

      setError(
        error instanceof Error
          ? error.message
          : '訪問日の登録に失敗しました。'
      )
    } finally {
      setVisitDateLoading(false)
    }
  }

  const updateVisitDate = async (
    visit: PlaceVisit,
    date: string
  ) => {
    if (!date) {
      setError('訪問日を入力してください。')
      return
    }

    setError('')

    try {
      // --------------------------------------------------
      // フロント側で事前チェック
      // --------------------------------------------------

      const {
        data: existingVisits,
        error: existingError,
      } = await supabase
        .from('place_visits')
        .select('id, visited_at')
        .eq('place_id', visit.place_id)
        .neq('id', visit.id)

      if (existingError) {
        console.error(
          'Existing visits lookup error:',
          existingError
        )

        setError(
          `訪問履歴の確認エラー: ${existingError.message}`
        )

        return
      }

      const duplicated = hasVisitOnDate(
        existingVisits ?? [],
        date
      )

      if (duplicated) {
        setError(
          'この日はすでに訪問履歴があります。'
        )

        return
      }

      // --------------------------------------------------
      // 日本時間の日付 → timestamp
      // --------------------------------------------------

      const visitedAt = toVisitTimestamp(date)

      // --------------------------------------------------
      // DB側で原子的に更新
      // --------------------------------------------------

      const { error: visitError } = await supabase.rpc(
        'update_place_visit',
        {
          p_visit_id: visit.id,
          p_visited_at: visitedAt,
        }
      )

      if (visitError) {
        console.error(
          'Update visit RPC error:',
          visitError
        )

        setError(
          visitError.message.includes(
            'place_visits_place_id_visited_date_key'
          )
            ? 'この日はすでに訪問履歴があります。'
            : `訪問日の更新エラー: ${visitError.message}`
        )

        return
      }

      // --------------------------------------------------
      // 最新データを再取得
      // --------------------------------------------------

      if (couple) {
        await loadPlaces(couple.id)
      }
    } catch (error) {
      console.error(
        'Update visit date error:',
        error
      )

      setError(
        error instanceof Error
          ? error.message
          : '訪問日の更新に失敗しました。'
      )
    }
  }

  const deleteVisit = async (
    visit: PlaceVisit
  ) => {
    const confirmed = window.confirm(
      'この訪問履歴を削除しますか？'
    )

    if (!confirmed) {
      return
    }

    setError('')

    try {
      const { error: deleteError } = await supabase.rpc(
        'delete_place_visit',
        {
          p_visit_id: visit.id,
        }
      )

      if (deleteError) {
        throw new Error(
          `訪問履歴の削除エラー: ${deleteError.message}`
        )
      }

      if (couple) {
        await loadPlaces(couple.id)
      }
    } catch (error) {
      console.error(
        'Delete visit error:',
        error
      )

      setError(
        error instanceof Error
          ? error.message
          : '訪問履歴の削除に失敗しました。'
      )
    }
  }

  // --------------------------------------------------
  // ダッシュボード
  // --------------------------------------------------

  const { want: wantCount, visited: visitedCount } =
    countPlacesByStatus(places)

  // 訪問日の新しい順に並べた、最近の訪問履歴
  const recentVisits = [...placeVisits]
    .sort(
      (a, b) =>
        new Date(b.visited_at).getTime() -
        new Date(a.visited_at).getTime()
    )
    .slice(0, 1)

  const recentVisit = recentVisits[0]

  const recentVisitPlace = recentVisit
    ? places.find(
      (place) => place.id === recentVisit.place_id
    )
    : null

  const recentVisitReviews = recentVisit
    ? reviews.filter(
      (review) =>
        review.place_id === recentVisit.place_id
    )
    : []

  const switchPlaceTabFromSticky = (tab: 'want' | 'visited') => {
    setPlaceTab(tab)

    // 件数が少ないタブへ切り替えたときに、画面の途中で迷子にならないよう
    // 一覧の先頭まで戻す。
    requestAnimationFrame(() => {
      document
        .getElementById('place-list-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const filteredPlaces = filterPlaces(places, {
    status: placeTab,
    categoryFilter,
    searchQuery,
  })

  return (
    <main className="min-h-screen bg-cream px-5 py-8 text-ink sm:px-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        {/* ヘッダー */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.34em] text-accent">
              OUR
            </p>
            <h1 className="mt-1 font-brand text-[34px] leading-none tracking-[0.08em] text-ink">
              PLACES
            </h1>
            <p className="mt-2.5 text-[13px] text-muted">
              ふたりの「行きたい」を残そう。
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-full border border-line bg-paper/70 px-3.5 py-2 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink"
          >
            ログアウト
          </button>
        </header>

        {/* エラー */}
        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4">
            <p className="text-sm text-red-500">
              {error}
            </p>
          </div>
        )}

        {/* 共有スペースがない場合 */}
        {!couple && (
          <>
            <section className="mt-10 rounded-[24px] border border-line bg-paper p-6 shadow-[0_7px_18px_rgba(91,70,56,0.06)]">
              <p className="text-sm text-faint">
                まだ共有スペースがありません。
              </p>

              <h2 className="mt-2 text-xl font-medium text-ink">
                ふたりの場所をはじめよう
              </h2>

              <button
                type="button"
                onClick={createCouple}
                disabled={loading}
                className="mt-6 rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white hover:bg-[#55463D] disabled:opacity-50"
              >
                {loading ? '作成中...' : '＋ 共有スペースを作る'}
              </button>
            </section>

            <section className="mt-6 rounded-[24px] border border-line bg-paper p-6 shadow-[0_7px_18px_rgba(91,70,56,0.06)]">
              <p className="text-sm text-faint">
                招待コードを持っていますか？
              </p>

              <h2 className="mt-2 text-xl font-medium text-ink">
                共有スペースに参加
              </h2>

              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="招待コードを入力"
                className="mt-5 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
              />

              <button
                type="button"
                onClick={joinCouple}
                disabled={joinLoading}
                className="mt-3 rounded-2xl border border-[#DCCDBB] px-5 py-3 text-sm font-medium text-ink hover:bg-[#FAF6F0] disabled:opacity-50"
              >
                {joinLoading ? '参加中...' : '共有スペースに参加'}
              </button>
            </section>
          </>
        )}

        {/* 共有スペースがある場合 */}
        {couple && (
          <>
            {/* スクロール中だけ現れる固定タブ */}
            <div
              aria-hidden={!showStickyTabs}
              className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
                showStickyTabs
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-3 opacity-0'
              }`}
            >
              <div className="mx-auto max-w-2xl px-5 sm:px-6">
                <div
                  className={`mt-3 grid grid-cols-2 gap-1 rounded-full border border-line bg-paper/95 p-1 shadow-[0_12px_30px_rgba(91,70,56,0.16)] backdrop-blur ${
                    showStickyTabs ? 'pointer-events-auto' : ''
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={showStickyTabs ? 0 : -1}
                    onClick={() => switchPlaceTabFromSticky('want')}
                    aria-pressed={placeTab === 'want'}
                    className={`flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-bold transition ${
                      placeTab === 'want'
                        ? 'bg-accent text-white shadow-sm'
                        : 'text-muted hover:bg-accent-soft'
                    }`}
                  >
                    <MapPinIcon className="h-4 w-4" />
                    行きたい
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                        placeTab === 'want'
                          ? 'bg-white/20 text-white'
                          : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {wantCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    tabIndex={showStickyTabs ? 0 : -1}
                    onClick={() => switchPlaceTabFromSticky('visited')}
                    aria-pressed={placeTab === 'visited'}
                    className={`flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-bold transition ${
                      placeTab === 'visited'
                        ? 'bg-sage text-white shadow-sm'
                        : 'text-muted hover:bg-sage-soft'
                    }`}
                  >
                    <HeartIcon className="h-4 w-4" />
                    行った
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                        placeTab === 'visited'
                          ? 'bg-white/20 text-white'
                          : 'bg-sage-soft text-sage'
                      }`}
                    >
                      {visitedCount}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* 共有スペース */}
            <section className="mt-7 flex items-center gap-3 rounded-[18px] border border-line bg-paper/75 px-3.5 py-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <HeartIcon className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold tracking-[0.16em] text-faint">OUR SHARED SPACE</p>
                <h2 className="mt-0.5 truncate text-[15px] font-semibold text-ink">{couple.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => { setSpaceName(couple.name); setShowSpaceSettings(true) }}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-faint transition hover:bg-[#F4ECE5] hover:text-muted"
                aria-label="共有スペース設定"
              >
                <SettingsIcon className="h-5 w-5" />
              </button>
            </section>

            {showSpaceSettings && (
              <SpaceSettings
                couple={couple}
                spaceName={spaceName}
                setSpaceName={setSpaceName}
                spaceNameLoading={spaceNameLoading}
                isPartnerConnected={isPartnerConnected}

                onClose={() => setShowSpaceSettings(false)}

                onSave={async () => {
                  if (!couple || !spaceName.trim()) {
                    return
                  }

                  setSpaceNameLoading(true)
                  setError('')

                  const { error: updateError } = await supabase
                    .from('couples')
                    .update({
                      name: spaceName.trim(),
                    })
                    .eq('id', couple.id)

                  if (updateError) {
                    console.error(
                      'Space name update error:',
                      updateError
                    )

                    setError(
                      `スペース名変更エラー: ${updateError.message}`
                    )
                  } else {
                    setCouple({
                      ...couple,
                      name: spaceName.trim(),
                    })

                    setShowSpaceSettings(false)
                  }

                  setSpaceNameLoading(false)
                }}
              />
            )}

            {/* 件数カード（タブも兼ねる） */}
            <section className="mt-3.5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setPlaceTab('want')} aria-pressed={placeTab === 'want'} className={`rounded-[20px] border bg-accent-soft p-4 text-left transition active:scale-[0.98] ${placeTab === 'want' ? 'border-accent shadow-[0_8px_20px_rgba(120,78,62,0.13)]' : 'border-transparent hover:border-[#E3C7BB]'}`}>
                <span className="flex items-center gap-1.5 text-xs font-bold text-muted"><MapPinIcon className="h-4 w-4 text-accent" />行きたい</span>
                <span className="mt-2 block font-brand text-[34px] leading-none text-ink">{wantCount}<span className="ml-1 font-sans text-xs">件</span></span>
                <span className="mt-1.5 block text-[11px] text-muted">これからの楽しみ</span>
              </button>
              <button type="button" onClick={() => setPlaceTab('visited')} aria-pressed={placeTab === 'visited'} className={`rounded-[20px] border bg-sage-soft p-4 text-left transition active:scale-[0.98] ${placeTab === 'visited' ? 'border-sage shadow-[0_8px_20px_rgba(94,112,82,0.14)]' : 'border-transparent hover:border-[#CBD5BE]'}`}>
                <span className="flex items-center gap-1.5 text-xs font-bold text-muted"><HeartIcon className="h-4 w-4 text-sage" />行った</span>
                <span className="mt-2 block font-brand text-[34px] leading-none text-ink">{visitedCount}<span className="ml-1 font-sans text-xs">件</span></span>
                <span className="mt-1.5 block text-[11px] text-muted">ふたりの思い出</span>
              </button>
            </section>

            {/* 最近の思い出 */}
            {recentVisit && recentVisitPlace && (
              <button type="button" onClick={() => { setSearchQuery(''); setCategoryFilter('すべて'); setScrollToPlaceId(recentVisitPlace.id); setPlaceTab('visited') }} className="mt-3 flex w-full items-center gap-3 rounded-[18px] border border-line bg-paper px-4 py-3.5 text-left transition hover:bg-[#FFFCF8] active:scale-[0.99]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage-soft text-sage"><HeartIcon className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-bold tracking-[0.16em] text-faint">RECENT MEMORY</span>
                  <span className="mt-0.5 block truncate text-sm font-semibold text-ink">{recentVisitPlace.name}</span>
                  <span className="mt-0.5 block text-xs text-faint">
                    {new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(recentVisit.visited_at))}
                    {recentVisitReviews.length > 0 && ` ・ ${recentVisitReviews.length}人の評価`}
                  </span>
                </span>
                {recentVisitReviews.length > 0 && (
                  <span className="flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#A8742C]">
                    <StarIcon className="h-4 w-4" filled />
                    {(recentVisitReviews.reduce((sum, review) => sum + review.rating, 0) / recentVisitReviews.length).toFixed(1)}
                  </span>
                )}
              </button>
            )}

            {/* 場所追加 */}
            <button type="button" onClick={() => setShowAddPlaceModal(true)} className="fixed bottom-6 right-5 z-40 flex items-center gap-1.5 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-white shadow-[0_12px_26px_rgba(122,72,58,0.3)] transition hover:bg-accent-dark active:scale-[0.98] sm:right-[max(1.25rem,calc(50%-20rem))]">
              <PlusIcon className="h-4 w-4" />場所を追加
            </button>

            {/* 場所一覧 */}
            <section id="place-list-section" className="mt-5 scroll-mt-20">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-faint" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="場所を検索" className="w-full rounded-2xl border border-line bg-paper py-3 pl-11 pr-11 text-sm text-ink outline-none transition placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent/10" />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-faint transition hover:bg-[#F4ECE5] hover:text-muted" aria-label="検索をクリア">
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
                <button type="button" onClick={() => setCategoryFilter('すべて')} aria-pressed={categoryFilter === 'すべて'} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-bold transition ${categoryFilter === 'すべて' ? 'border-ink bg-ink text-white' : 'border-line bg-paper text-muted hover:border-[#DCCDBB]'}`}>
                  <span className="h-2 w-2 rounded-full bg-[#8A796C]" />すべて
                </button>
                {categories.map((category) => {
                  const theme = getCategoryTheme(category, categories)
                  const isActive = categoryFilter === category.id
                  return (
                    <button key={category.id} type="button" onClick={() => setCategoryFilter(category.id)} aria-pressed={isActive} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-bold transition ${isActive ? 'border-ink bg-ink text-white' : 'border-line bg-paper text-muted hover:border-[#DCCDBB]'}`}>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.dot }} />{category.name}
                    </button>
                  )
                })}
                <button type="button" onClick={() => setShowCategorySettings(true)} className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-bold text-muted transition hover:border-[#DCCDBB]" aria-label="カテゴリを管理">
                  <SettingsIcon className="h-4 w-4" />カテゴリ
                </button>
              </div>

              <div className="mb-3 mt-5 flex items-baseline justify-between px-0.5">
                <h2 className="text-[15px] font-semibold text-ink">{placeTab === 'want' ? '行きたい場所' : '行った場所'}</h2>
                <span className="text-xs text-faint">{filteredPlaces.length}件を表示中</span>
              </div>

              <PlaceList
                filteredPlaces={filteredPlaces}
                categories={categories}
                userId={userId}
                reviews={reviews}
                placeTab={placeTab}
                searchQuery={searchQuery}
                editingPlaceId={editingPlaceId}
                setEditingPlaceId={setEditingPlaceId}
                onUpdate={updatePlace}
                onDelete={deletePlace}
                onToggleStatus={togglePlaceStatus}
                onSaveReview={saveReview}
                onUpdateVisitDate={updateVisitDate}
                onDeleteVisit={deleteVisit}
                editName={editName}
                setEditName={setEditName}
                editGoogleMapsUrl={editGoogleMapsUrl}
                setEditGoogleMapsUrl={setEditGoogleMapsUrl}
                editingPlaceCategoryId={editingPlaceCategoryId}
                setEditingPlaceCategoryId={setEditingPlaceCategoryId}
                editMemo={editMemo}
                setEditMemo={setEditMemo}
                placeVisits={placeVisits}
                openPlaceMenuId={openPlaceMenuId}
                setOpenPlaceMenuId={setOpenPlaceMenuId}
              />

            </section>
          </>
        )}
      </div>

      {showAddPlaceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setShowAddPlaceModal(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-paper p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-ink">
                場所を追加
              </h2>
            </div>

            <input
              type="text"
              value={placeName}
              maxLength={50}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder="場所の名前"
              className="mt-5 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            />

            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="Google Maps URL"
              className="mt-3 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            />

            <select
              value={categoryId ?? ''}
              onChange={(e) => setCategoryId(e.target.value || null)}
              className="mt-3 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            >
              <option value="">カテゴリを選択</option>

              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="メモ"
              rows={3}
              maxLength={200}
              className="mt-3 w-full resize-none rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddPlaceModal(false)}
                className="rounded-2xl border border-line px-4 py-2 text-sm text-muted hover:bg-[#FAF6F0]"
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={createPlace}
                disabled={placeLoading}
                className="rounded-2xl bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-[#55463D] disabled:opacity-50"
              >
                {placeLoading ? '追加中...' : '追加'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCategorySettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setShowCategorySettings(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-paper p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-ink">
                カテゴリを管理
              </h2>

              <button
                type="button"
                onClick={() => setShowCategorySettings(false)}
                className="text-sm text-faint"
              >
                閉じる
              </button>
            </div>

            {/* カテゴリ追加 */}
            <div className="mt-5 flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                maxLength={20}
                placeholder="新しいカテゴリ"
                className="min-w-0 flex-1 rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
              />

              <button
                type="button"
                onClick={createCategory}
                disabled={categoryLoading}
                className="shrink-0 rounded-2xl bg-ink px-4 py-3 text-sm text-white disabled:opacity-50"
              >
                追加
              </button>
            </div>

            {/* カテゴリ一覧 */}
            <div className="mt-5 space-y-2">
              {categories.map((category) => (
                <div
                  key={category.id}
                  data-category-id={category.id}
                  className={`rounded-2xl border border-[#F0E6DA] bg-[#FAF6F0] p-3 ${draggingCategoryId === category.id
                    ? 'opacity-50'
                    : ''
                    }`}
                >
                  {editingCategoryId === category.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingCategoryName}
                        onChange={(e) =>
                          setEditingCategoryName(e.target.value)
                        }
                        maxLength={20}
                        className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
                      />

                      <button
                        type="button"
                        onClick={() => updateCategory(category.id)}
                        disabled={categoryLoading}
                        className="shrink-0 rounded-xl bg-ink px-3 py-2 text-xs text-white disabled:opacity-50"
                      >
                        保存
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(null)
                          setEditingCategoryName('')
                        }}
                        className="shrink-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs text-muted"
                      >
                        戻す
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="shrink-0 cursor-grab select-none touch-none text-[#CBBBA7] active:cursor-grabbing"
                          aria-label="カテゴリを並び替え"
                          onPointerDown={(e) => {
                            if (editingCategoryId === category.id) {
                              return
                            }

                            e.preventDefault()

                            setDraggingCategoryId(category.id)
                            setDragPointerId(e.pointerId)

                            categoriesRef.current = [...categories]
                          }}
                        >
                          <GripIcon className="h-5 w-5" />
                        </span>

                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: getCategoryTheme(category, categories).dot }} />
                        <span className="min-w-0 truncate text-sm font-medium text-ink">
                          {category.name}
                        </span>
                      </div>

                      <div className="flex shrink-0 gap-2">

                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            setEditingCategoryId(category.id)
                            setEditingCategoryName(category.name)
                          }}
                          className="text-xs text-faint underline"
                        >
                          編集
                        </button>

                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => deleteCategory(category)}
                          disabled={categoryLoading}
                          className="text-xs text-red-400 underline disabled:opacity-50"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showVisitDateModal && visitDatePlace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => {
            if (visitDateLoading) return

            setShowVisitDateModal(false)
            setVisitDatePlace(null)
            setVisitDate('')
          }}
        >
          <div
            className="w-full max-w-md rounded-[24px] bg-paper p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-medium text-ink">
              訪問日を登録
            </h2>

            <p className="mt-2 text-sm text-muted">
              「{visitDatePlace.name}」に行った日を選択してください。
            </p>

            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="mt-5 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowVisitDateModal(false)
                  setVisitDatePlace(null)
                  setVisitDate('')
                }}
                disabled={visitDateLoading}
                className="rounded-2xl border border-line px-4 py-2 text-sm text-muted hover:bg-[#FAF6F0] disabled:opacity-50"
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={saveVisitDate}
                disabled={visitDateLoading || !visitDate}
                className="rounded-2xl bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-[#55463D] disabled:opacity-50"
              >
                {visitDateLoading ? '保存中...' : '登録'}
              </button>
            </div>
          </div>
        </div>
      )}


    </main>
  )
}

export default Home
