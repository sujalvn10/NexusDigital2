import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const response = await api.post('/auth/login', { username, password })
      localStorage.setItem('nexus_token', response.data.token)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Verify credentials.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel brutal-border p-8 rounded-xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk] mb-2">
            NEXUS<span className="text-indigo-500">_AUTH</span>
          </h1>
          <p className="text-slate-400">Initialize Identity Handshake</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg mb-4 text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">USER ID (USERNAME)</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="neo_matrix"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">SECURE PASSWORD</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Enter your password"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest"
          >
            AUTHENTICATE
          </button>
        </form>

          <div className="text-center mt-6">
            <p className="text-slate-400 text-sm">
              Don't have an account?{' '}
              <button type="button" onClick={() => navigate('/register')} className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
                Initialize Vector
              </button>
            </p>
          </div>
      </motion.div>
    </div>
  )
}
