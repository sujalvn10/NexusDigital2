import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Lock, Unlock } from 'lucide-react'
import api from '../api/axios'

export default function MyCards() {
  const [cards, setCards] = useState<any[]>([])

  useEffect(() => {
    fetchCards()
  }, [])

  const fetchCards = async () => {
    try {
      const res = await api.get('/cards/my-cards')
      setCards(res.data)
    } catch (err) {}
  }

  const toggleCard = async (id: string) => {
    try {
      await api.post(`/cards/${id}/toggle`)
      fetchCards()
    } catch (err) {}
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
          MY<span className="text-indigo-500">_CARDS</span>
        </h1>
        <p className="text-slate-400 mt-2">Manage your virtual hardware tokens.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.length === 0 ? (
          <p className="text-slate-500 italic p-4 glass-panel rounded-lg">No active cards found. Apply for one in the Card Registry.</p>
        ) : null}

        {cards.map((card) => {
          const isFrozen = card.status === 'FROZEN'
          const isCredit = card.cardClass === 'CREDIT'
          
          return (
            <motion.div 
              key={card.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`relative overflow-hidden rounded-2xl p-6 h-56 flex flex-col justify-between shadow-xl ${isCredit ? 'bg-gradient-to-tr from-indigo-900 to-indigo-700' : 'bg-gradient-to-tr from-emerald-900 to-emerald-700'} ${isFrozen ? 'opacity-50 grayscale' : ''}`}
            >
              <div className="flex justify-between items-start z-10">
                <div>
                  <h3 className="text-white/80 font-bold uppercase tracking-widest text-sm">{card.cardClass}</h3>
                  <CreditCard className="w-8 h-8 text-white/50 mt-1" />
                </div>
                <button onClick={() => toggleCard(card.id)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                  {isFrozen ? <Lock className="w-5 h-5 text-rose-400" /> : <Unlock className="w-5 h-5 text-emerald-400" />}
                </button>
              </div>

              <div className="z-10 mt-auto">
                <p className="font-mono text-2xl text-white tracking-[0.2em] mb-2">{card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}</p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-white/60 uppercase">Valid Thru</p>
                    <p className="font-mono text-white">{card.expiry}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60 uppercase">CVV</p>
                    <p className="font-mono text-white">***</p>
                  </div>
                </div>
              </div>
              
              {/* Card visual embellishments */}
              <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
