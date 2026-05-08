import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [step, setStep] = useState<'REGISTER' | 'OTP'>('REGISTER')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  
  const navigate = useNavigate()

  const validatePassword = (password: string) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/
    return regex.test(password)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your secure password.')
      return
    }
    if (!validatePassword(password)) {
      setError('Password must be at least 8 characters long, contain at least 1 uppercase letter, 1 number, and 1 special character.')
      return
    }
    try {
      const res = await api.post('/auth/register', { name, email, username, phoneNumber, password })
      setMsg(res.data.message)
      setStep('OTP')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed.')
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/auth/verify-otp', { username, otp })
      // Auto-login after verification
      const loginRes = await api.post('/auth/login', { username, password })
      localStorage.setItem('nexus_token', loginRes.data.token)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || 'OTP Verification failed.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel brutal-border p-8 rounded-xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk] mb-2">
            {step === 'REGISTER' ? <>NEW<span className="text-emerald-500">_ENTITY</span></> : <>VERIFY<span className="text-emerald-500">_OTP</span></>}
          </h1>
          <p className="text-slate-400">
            {step === 'REGISTER' ? 'Register with the Terminal' : 'Check backend terminal for OTP'}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg mb-4 text-sm font-semibold">
            {error}
          </div>
        )}
        
        {msg && step === 'OTP' && (
          <div className="bg-emerald-500/10 border border-emerald-500 text-emerald-400 p-3 rounded-lg mb-4 text-sm font-semibold text-center">
            {msg}
          </div>
        )}

        {step === 'REGISTER' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">CALLSIGN (NAME)</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 transition-colors" placeholder="Neo" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">USER ID (USERNAME)</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 transition-colors" placeholder="neo_matrix" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">IDENTIFIER (EMAIL)</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 transition-colors" placeholder="neo@matrix.sys" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">PHONE NUMBER (10 DIGITS)</label>
              <input 
                type="text" 
                value={phoneNumber} 
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 10) setPhoneNumber(val);
                }} 
                required
                pattern="\d{10}"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white font-mono focus:border-emerald-500 transition-colors" 
                placeholder="9876543210" 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">SECURE PASSWORD</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 transition-colors" 
                placeholder="Enter a strong password" 
              />
              <p className="text-xs text-slate-500 mt-2 font-medium">
                Password must be min 8 characters, with at least 1 uppercase letter, 1 number, and 1 special character.
              </p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">CONFIRM PASSWORD</label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 transition-colors" 
                placeholder="Re-enter password" 
              />
            </div>
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest">
              INITIALIZE
            </button>
          </form>
        )}

        {step === 'OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT OTP</label>
              <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required maxLength={6}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center text-2xl tracking-[0.5em] text-white focus:border-emerald-500 transition-colors" placeholder="000000" />
            </div>
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest">
              VERIFY IDENTITY
            </button>
          </form>
        )}

        {step === 'REGISTER' && (
          <p className="text-center mt-6 text-slate-400 text-sm">
            Already registered? <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold">Authenticate Here</Link>
          </p>
        )}
      </motion.div>
    </div>
  )
}
