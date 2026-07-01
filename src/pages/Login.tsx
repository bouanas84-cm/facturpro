import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function Login() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const result = mode === 'signin' ? await signIn(email, password) : await signUp(email, password)
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }
    if (mode === 'signup') {
      setError(null)
      alert('Compte créé! Ila l-confirmation email activée f Supabase, chek email dyalek qbel matdkhol.')
      setMode('signin')
      return
    }
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-white">
            F
          </div>
          <span className="font-bold text-xl text-slate-900">FacturPro</span>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h1 className="text-lg font-bold text-slate-900 mb-1">
            {mode === 'signin' ? 'Connexion' : 'Créer un compte'}
          </h1>
          <p className="text-sm text-slate-500 mb-5">
            {mode === 'signin' ? 'Dkhol l compte dyalek' : 'Bda gratuit, bla carte bancaire'}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="ahmed@atelier.ma"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Mot de passe</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full bg-slate-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-slate-800 transition disabled:opacity-50"
            >
              {loading ? 'Chwiya...' : mode === 'signin' ? 'Connexion' : 'Créer compte'}
            </button>
          </form>

          <button
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="mt-4 text-sm text-blue-600 hover:underline w-full text-center"
          >
            {mode === 'signin' ? "Ma 3andekch compte? Créer wa7ed" : 'Déjà 3andek compte? Connexion'}
          </button>
        </div>
      </div>
    </div>
  )
}
