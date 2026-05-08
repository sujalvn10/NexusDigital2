import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRightLeft, Download, Upload, X, Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../api/axios'

interface UserProfile {
  name: string
  username: string
  balance: number
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [showBalance, setShowBalance] = useState(false)
  
  // Modal states
  const [activeModal, setActiveModal] = useState<'DEPOSIT' | 'WITHDRAW' | 'TRANSFER' | null>(null)
  const [amount, setAmount] = useState('')
  const [pin, setPin] = useState('')
  const [receiver, setReceiver] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })

  const fetchProfile = async () => {
    try {
      const res = await api.get('/transactions/me')
      setProfile(res.data)
    } catch (err) {
      navigate('/login')
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('nexus_token')
    navigate('/login')
  }

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      if (activeModal === 'DEPOSIT') {
        await api.post('/transactions/deposit', { amount: parseFloat(amount), pin })
        setMsg({ text: 'Deposit successful!', type: 'success' })
      } else if (activeModal === 'WITHDRAW') {
        await api.post('/transactions/withdraw', { amount: parseFloat(amount), pin })
        setMsg({ text: 'Withdrawal successful!', type: 'success' })
      } else if (activeModal === 'TRANSFER') {
        await api.post('/transactions/transfer', { receiverUsername: receiver, amount: parseFloat(amount), pin })
        setMsg({ text: 'Transfer successful!', type: 'success' })
      }
      
      setAmount('')
      setPin('')
      setReceiver('')
      fetchProfile() // Refresh balance
      
      // Auto close after 2s
      setTimeout(() => {
        setActiveModal(null)
        setMsg({ text: '', type: '' })
      }, 2000)
      
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Transaction failed.', type: 'error' })
    }
  }

  if (!profile) return <div className="min-h-screen flex items-center justify-center text-white">INITIALIZING...</div>

  return (
    <div className="min-h-screen p-8 relative">
      <header className="mb-12 border-b border-slate-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
            NEXUS<span className="text-indigo-500">_TERMINAL</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">OPERATOR: <span className="text-indigo-400 font-mono">{profile.username}</span></p>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition-colors brutal-border">
          DISCONNECT
        </button>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="col-span-1 md:col-span-2 glass-panel p-6 rounded-xl relative">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-bold text-slate-300 uppercase tracking-widest">Available Liquidity</h2>
            <button 
              onClick={() => setShowBalance(!showBalance)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          
          <div className="text-5xl md:text-7xl font-extrabold tracking-tight mb-2 text-white flex items-center min-h-[5rem]">
            {showBalance ? (
              `₹${profile.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
            ) : (
              <button 
                onClick={() => setShowBalance(true)}
                className="text-2xl tracking-widest bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl transition-colors font-bold flex items-center space-x-3"
              >
                <span>CHECK BALANCE</span>
              </button>
            )}
          </div>
          <p className="text-emerald-400 text-sm font-medium">+SECURE CONNECTION ESTABLISHED</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="col-span-1 glass-panel p-6 rounded-xl brutal-border">
          <h2 className="text-xl font-bold mb-4 text-slate-300 uppercase tracking-widest">Terminal Actions</h2>
          <div className="space-y-3">
            <button onClick={() => setActiveModal('DEPOSIT')} className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
              <span className="font-semibold text-emerald-400">Add Funds</span>
              <Download className="w-5 h-5 text-emerald-400" />
            </button>
            <button onClick={() => setActiveModal('WITHDRAW')} className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
              <span className="font-semibold text-rose-400">Withdraw Funds</span>
              <Upload className="w-5 h-5 text-rose-400" />
            </button>
            <button onClick={() => setActiveModal('TRANSFER')} className="w-full flex items-center justify-between p-4 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/50 rounded-lg transition-colors">
              <span className="font-semibold text-indigo-400">P2P Transfer</span>
              <ArrowRightLeft className="w-5 h-5 text-indigo-400" />
            </button>
          </div>
        </motion.div>
      </main>

      {/* MODAL SYSTEM */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="glass-panel brutal-border p-6 rounded-xl w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white tracking-tighter">
                  {activeModal === 'DEPOSIT' && 'DEPOSIT_FUNDS'}
                  {activeModal === 'WITHDRAW' && 'WITHDRAW_FUNDS'}
                  {activeModal === 'TRANSFER' && 'INITIATE_TRANSFER'}
                </h3>
                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X /></button>
              </div>

              {msg.text && (
                <div className={`p-3 rounded-lg mb-4 text-sm font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500' : 'bg-rose-500/10 text-rose-400 border border-rose-500'}`}>
                  {msg.text}
                </div>
              )}

              <form onSubmit={handleTransaction} className="space-y-4">
                {activeModal === 'TRANSFER' && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-1">RECEIVER (USER ID OR PHONE)</label>
                    <input type="text" value={receiver} onChange={(e) => setReceiver(e.target.value)} required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500" placeholder="target_user_id or 9876543210" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">AMOUNT (INR)</label>
                  <input type="number" step="0.01" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 font-mono text-xl" placeholder="100.00" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT SECURE PIN</label>
                  <input type="password" value={pin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setPin(v); }} pattern="\d{6}" required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:outline-none focus:border-indigo-500" placeholder="••••••" />
                </div>
                <button type="submit" className={`w-full font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest ${activeModal === 'DEPOSIT' ? 'bg-emerald-500 hover:bg-emerald-600' : activeModal === 'WITHDRAW' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-indigo-500 hover:bg-indigo-600'} text-white`}>
                  EXECUTE
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
