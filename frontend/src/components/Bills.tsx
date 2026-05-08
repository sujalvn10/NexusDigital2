import { useState } from 'react'
import { motion } from 'framer-motion'
import { Smartphone, Zap, Droplet, Tv } from 'lucide-react'
import api from '../api/axios'

export default function Bills() {
  const [provider, setProvider] = useState<string | null>(null)
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })

  const providers = [
    { id: 'MOBILE', name: 'Mobile Recharge', icon: Smartphone, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/50' },
    { id: 'ELECTRICITY', name: 'Electricity Board', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/50' },
    { id: 'WATER', name: 'Water Utilities', icon: Droplet, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/50' },
    { id: 'DTH', name: 'DTH / Cable', icon: Tv, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/50' },
  ]

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    if (!provider) return setMsg({ text: 'Select a provider first', type: 'error' })

    try {
      await api.post('/transactions/bill-pay', { provider, accountId, amount: parseFloat(amount), pin })
      setMsg({ text: 'Bill Payment Successful!', type: 'success' })
      setAccountId('')
      setAmount('')
      setPin('')
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Payment failed.', type: 'error' })
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
          UTILITY<span className="text-indigo-500">_SETTLEMENT</span>
        </h1>
        <p className="text-slate-400 mt-2">Select a provider and process your settlement instantly.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {providers.map((p) => {
          const Icon = p.icon
          const isActive = provider === p.id
          return (
            <button
              key={p.id}
              onClick={() => setProvider(p.id)}
              className={`p-6 rounded-xl border transition-all text-left flex flex-col items-center justify-center space-y-3
                ${isActive ? p.bg : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}
            >
              <Icon className={`w-8 h-8 ${p.color}`} />
              <span className="font-semibold text-sm text-slate-300">{p.name}</span>
            </button>
          )
        })}
      </div>

      {provider && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel brutal-border p-6 rounded-xl mt-8">
          {msg.text && (
            <div className={`p-3 rounded-lg mb-4 text-sm font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500' : 'bg-rose-500/10 text-rose-400 border border-rose-500'}`}>
              {msg.text}
            </div>
          )}

          <form onSubmit={handlePayment} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1 tracking-widest uppercase">
                {provider === 'MOBILE' && '10-Digit Mobile Number'}
                {provider === 'ELECTRICITY' && 'Electricity Board No'}
                {provider === 'WATER' && 'Customer Number'}
                {provider === 'DTH' && 'Subscriber ID'}
              </label>
              <input 
                type="text" 
                value={accountId} 
                onChange={(e) => {
                  let val = e.target.value;
                  if (provider === 'MOBILE') {
                    val = val.replace(/\D/g, '');
                    if (val.length > 10) val = val.substring(0, 10);
                  } else if (provider) {
                    val = val.replace(/[^a-zA-Z0-9]/g, '');
                    if (val.length > 14) val = val.substring(0, 14);
                  }
                  setAccountId(val.toUpperCase());
                }}
                pattern={provider === 'MOBILE' ? "[0-9]{10}" : "[A-Z0-9]{1,14}"}
                maxLength={provider === 'MOBILE' ? 10 : 14}
                required 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500" 
                placeholder={provider === 'MOBILE' ? "9876543210" : "A1B2C3D4E5F6G7"} 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">AMOUNT (INR)</label>
              <input type="number" step="0.01" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 font-mono text-xl" placeholder="500.00" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">6-DIGIT SECURE PIN</label>
              <input type="password" value={pin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setPin(v); }} pattern="\d{6}" required className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:outline-none focus:border-indigo-500" placeholder="••••••" />
            </div>
            <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest">
              PROCESS SETTLEMENT
            </button>
          </form>
        </motion.div>
      )}
    </div>
  )
}
