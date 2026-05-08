import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function Settings() {
  const [profile, setProfile] = useState({ name: '', email: '', notificationsEnabled: true })
  const [profileStep, setProfileStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST')
  const [profileOtp, setProfileOtp] = useState('')

  const [oldPin, setOldPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [pinOtp, setPinOtp] = useState('')
  const [pinStep, setPinStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST')

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordOtp, setPasswordOtp] = useState('')
  const [passwordStep, setPasswordStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST')

  const [msg, setMsg] = useState({ text: '', type: '' })
  const navigate = useNavigate()

  const validatePassword = (password: string) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/
    return regex.test(password)
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me')
      setProfile({ name: res.data.name, email: res.data.email, notificationsEnabled: res.data.notificationsEnabled })
    } catch (err) {}
  }

  const handleRequestProfileOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      await api.post('/users/profile/request-otp')
      setMsg({ text: 'OTP sent to server console.', type: 'success' })
      setProfileStep('VERIFY')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Failed to request OTP.', type: 'error' })
    }
  }

  const handleVerifyProfileOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      await api.post('/users/profile/verify', { ...profile, otp: profileOtp })
      setMsg({ text: 'Profile updated successfully.', type: 'success' })
      setProfileStep('REQUEST')
      setProfileOtp('')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Update failed.', type: 'error' })
    }
  }

  const handleRequestPinOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      await api.post('/users/change-pin/request-otp', { oldPin })
      setMsg({ text: 'OTP sent to server console.', type: 'success' })
      setPinStep('VERIFY')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Failed to request OTP.', type: 'error' })
    }
  }

  const handleVerifyPinOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    
    if (oldPin === newPin) {
      return setMsg({ text: 'New PIN must be different from current PIN.', type: 'error' })
    }

    try {
      await api.post('/users/change-pin/verify', { newPin, otp: pinOtp })
      setMsg({ text: 'PIN changed successfully.', type: 'success' })
      setPinStep('REQUEST')
      setOldPin(''); setNewPin(''); setPinOtp('')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'PIN Change failed.', type: 'error' })
    }
  }

  const handleRequestPasswordOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      await api.post('/users/change-password/request-otp', { oldPassword })
      setMsg({ text: 'OTP sent to server console.', type: 'success' })
      setPasswordStep('VERIFY')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Failed to request OTP.', type: 'error' })
    }
  }

  const handleVerifyPasswordOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })

    if (oldPassword === newPassword) {
      return setMsg({ text: 'New password must be different from current password.', type: 'error' })
    }
    if (!validatePassword(newPassword)) {
      return setMsg({ text: 'Password must be at least 8 chars, 1 uppercase, 1 number, and 1 special char.', type: 'error' })
    }

    try {
      await api.post('/users/change-password/verify', { newPassword, otp: passwordOtp })
      setMsg({ text: 'Password changed successfully.', type: 'success' })
      setPasswordStep('REQUEST')
      setOldPassword(''); setNewPassword(''); setPasswordOtp('')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Password Change failed.', type: 'error' })
    }
  }

  const handleDeleteAccount = async () => {
    if (confirm("CRITICAL WARNING: This will permanently delete your identity. Proceed?")) {
      try {
        await api.delete('/users/account')
        localStorage.removeItem('nexus_token')
        navigate('/login')
      } catch (err: any) {
        setMsg({ text: err.response?.data?.error || 'Cannot delete account.', type: 'error' })
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
          SYSTEM<span className="text-indigo-500">_CONFIG</span>
        </h1>
      </div>

      {msg.text && (
        <div className={`p-3 rounded-lg text-sm font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500' : 'bg-rose-500/10 text-rose-400 border border-rose-500'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PROFILE UPDATE */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel brutal-border p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4 text-slate-300">Identity Parameters</h2>
          {profileStep === 'REQUEST' ? (
            <form onSubmit={handleRequestProfileOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">CALLSIGN (NAME)</label>
                <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">CONTACT VECTOR (EMAIL)</label>
                <input type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500" />
              </div>
              <label className="flex items-center space-x-3 cursor-pointer mt-4">
                <input type="checkbox" checked={profile.notificationsEnabled} onChange={(e) => setProfile({...profile, notificationsEnabled: e.target.checked})} className="form-checkbox h-5 w-5 text-indigo-500 bg-slate-800 border-slate-700 rounded focus:ring-indigo-500 focus:ring-offset-slate-900" />
                <span className="text-slate-300 font-semibold text-sm">Enable System Alerts</span>
              </label>
              <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">REQUEST OTP TO UPDATE</button>
            </form>
          ) : (
            <form onSubmit={handleVerifyProfileOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT OTP</label>
                <input type="text" value={profileOtp} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setProfileOtp(v); }} required pattern="\d{6}" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:border-indigo-500" placeholder="••••••" />
              </div>
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">VERIFY & UPDATE IDENTITY</button>
              <button type="button" onClick={() => setProfileStep('REQUEST')} className="w-full text-slate-400 hover:text-white mt-2 text-sm font-semibold">CANCEL</button>
            </form>
          )}
        </motion.div>

        <div className="space-y-6">
          {/* PASSWORD CHANGE */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel brutal-border p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4 text-slate-300">Authentication Key (PASSWORD)</h2>
            {passwordStep === 'REQUEST' ? (
              <form onSubmit={handleRequestPasswordOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">CURRENT PASSWORD</label>
                  <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500" placeholder="••••••••" />
                </div>
                <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">REQUEST OTP</button>
              </form>
            ) : (
              <form onSubmit={handleVerifyPasswordOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">NEW PASSWORD</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500" placeholder="••••••••" />
                  <p className="text-xs text-slate-500 mt-2 font-medium">
                    Password must be min 8 characters, with at least 1 uppercase letter, 1 number, and 1 special character.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT OTP</label>
                  <input type="text" value={passwordOtp} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setPasswordOtp(v); }} required pattern="\d{6}" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:border-indigo-500" placeholder="••••••" />
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">VERIFY & ROTATE PASSWORD</button>
                <button type="button" onClick={() => setPasswordStep('REQUEST')} className="w-full text-slate-400 hover:text-white mt-2 text-sm font-semibold">CANCEL</button>
              </form>
            )}
          </motion.div>

          {/* PIN CHANGE */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel brutal-border p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4 text-slate-300">Security Key (PIN)</h2>
            {pinStep === 'REQUEST' ? (
              <form onSubmit={handleRequestPinOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">CURRENT PIN</label>
                  <input type="password" value={oldPin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setOldPin(v); }} pattern="\d{6}" required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:border-indigo-500" placeholder="••••••" />
                </div>
                <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">REQUEST OTP</button>
              </form>
            ) : (
              <form onSubmit={handleVerifyPinOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">NEW PIN</label>
                  <input type="password" value={newPin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setNewPin(v); }} pattern="\d{6}" required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:border-indigo-500" placeholder="••••••" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT OTP</label>
                  <input type="text" value={pinOtp} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setPinOtp(v); }} required pattern="\d{6}" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:border-indigo-500" placeholder="••••••" />
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors">VERIFY & ROTATE PIN</button>
                <button type="button" onClick={() => setPinStep('REQUEST')} className="w-full text-slate-400 hover:text-white mt-2 text-sm font-semibold">CANCEL</button>
              </form>
            )}
          </motion.div>

          {/* DESTRUCT SEQUENCE */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-panel brutal-border border-rose-500/50 p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-2 text-rose-400">Danger Zone</h2>
            <p className="text-slate-400 text-sm mb-4">Permanently erase your identity and wallet from the Nexus.</p>
            <button onClick={handleDeleteAccount} className="w-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/50 font-bold py-3 rounded-lg transition-colors">INITIATE DESTRUCT</button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
