import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import api from '../api/axios'

interface Transaction {
  id: string
  amount: number
  type: string
  status: string
  referenceHash: string
  transactionDate: string
  sender: { username: string } | null
  receiver: { username: string } | null
}

export default function Transactions() {
  const [history, setHistory] = useState<Transaction[]>([])
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await api.get('/transactions/history')
      setHistory(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const filteredHistory = history.filter(tx => filter === 'ALL' || tx.type === filter)

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
        TRANSACTION<span className="text-indigo-500">_LOGS</span>
      </h1>

      <div className="flex space-x-2">
        {['ALL', 'DEPOSIT', 'WITHDRAW', 'TRANSFER', 'BILL_PAY'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${filter === f ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            {f === 'BILL_PAY' ? 'BILL PAY' : f}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-xl overflow-hidden brutal-border">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-slate-400">NO TRANSACTIONS FOUND</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800">
                <th className="p-4 text-xs font-semibold text-slate-400 tracking-wider">REF ID</th>
                <th className="p-4 text-xs font-semibold text-slate-400 tracking-wider">TYPE</th>
                <th className="p-4 text-xs font-semibold text-slate-400 tracking-wider">DETAILS</th>
                <th className="p-4 text-xs font-semibold text-slate-400 tracking-wider">DATE</th>
                <th className="p-4 text-xs font-semibold text-slate-400 tracking-wider text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((tx) => (
                <motion.tr 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  key={tx.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                >
                  <td className="p-4 font-mono text-xs text-slate-400">{tx.referenceHash.substring(0, 12)}...</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      tx.type === 'DEPOSIT' ? 'bg-emerald-500/20 text-emerald-400' :
                      tx.type === 'WITHDRAW' ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-300">
                    {tx.type === 'TRANSFER' && tx.sender && tx.receiver ? `${tx.sender.username} → ${tx.receiver.username}` : 'Wallet Operation'}
                  </td>
                  <td className="p-4 text-sm text-slate-400">{new Date(tx.transactionDate).toLocaleString()}</td>
                  <td className="p-4 text-right font-mono font-bold text-white">
                    ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
