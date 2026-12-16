import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (event?: FormEvent) => {
    event?.preventDefault()
    setError('')

    if (!email || !password) {
      setError('メールアドレスとパスワードを入力してください。')
      return
    }

    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError('メールアドレスまたはパスワードが正しくありません。')
    }
    // ログイン後の画面遷移は App 側の認証状態監視で処理する

    setLoading(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-bold tracking-[0.34em] text-accent">
            OUR
          </p>

          <h1 className="mt-1 font-brand text-4xl tracking-[0.08em] text-ink">
            PLACES
          </h1>

          <p className="mt-4 text-sm text-muted">
            ふたりの「行きたい」を残そう。
          </p>
        </div>

        <form onSubmit={handleLogin} className="rounded-[24px] border border-line bg-paper p-6 shadow-[0_7px_18px_rgba(91,70,56,0.06)]">
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            メールアドレス
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            className="mt-2 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
          />

          <label htmlFor="password" className="mt-5 block text-sm font-medium text-ink">
            パスワード
          </label>

          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-2 w-full rounded-2xl border border-line px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
          />

          {error && (
            <p className="mt-4 text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-full bg-accent py-3 text-sm font-bold text-white transition hover:bg-accent-dark disabled:opacity-50"
          >
            {loading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-faint">
          ふたりだけの場所を、ひとつずつ。
        </p>
      </div>
    </main>
  )
}

export default Login
