import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, CheckCircle, ShieldAlert, Trash2 } from 'lucide-react'
import api from '../api/axios'

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [msg, setMsg] = useState({ text: '', type: '' })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const usersRes = await api.get('/admin/users')
      setUsers(usersRes.data)
      const appsRes = await api.get('/admin/card-applications')
      setApplications(appsRes.data)
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Failed to load data. Are you an admin?', type: 'error' })
    }
  }

  const handleDeleteUser = async (username: string) => {
    if (confirm(`Permanently delete user: ${username}?`)) {
      try {
        await api.delete(`/admin/users/${username}`)
        setMsg({ text: `User ${username} deleted.`, type: 'success' })
        fetchData()
      } catch (err: any) {
        setMsg({ text: err.response?.data?.error || 'Deletion failed.', type: 'error' })
      }
    }
  }

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/admin/card-applications/${id}/approve`)
      setMsg({ text: 'Card application approved!', type: 'success' })
      fetchData()
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Approval failed.', type: 'error' })
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tighter text-rose-500 font-[Space Grotesk] flex items-center space-x-3">
          <ShieldAlert className="w-8 h-8" />
          <span>ADMIN_OVERRIDE</span>
        </h1>
        <p className="text-slate-400 mt-2">Welcome, Commander. You have full root access to all entities.</p>
      </div>

      {msg.text && (
        <div className={`p-3 rounded-lg text-sm font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500' : 'bg-rose-500/10 text-rose-400 border border-rose-500'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel brutal-border p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4 text-slate-300">Entity Roster (Users)</h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {users.map((u) => (
              <div key={u.id} className="p-4 bg-slate-800/50 rounded-lg flex justify-between items-center border border-slate-700">
                <div>
                  <p className="font-bold text-white">{u.username} <span className="text-xs text-slate-400 ml-2">({u.name})</span></p>
                  <p className="text-sm text-slate-400">{u.email}</p>
                </div>
                {u.username !== 'admin' && (
                  <button onClick={() => handleDeleteUser(u.username)} className="p-2 bg-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500 hover:text-white transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel brutal-border p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4 text-slate-300">Pending Card Applications</h2>
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
            {applications.length === 0 ? <p className="text-slate-400 italic">No pending applications.</p> : null}
            {applications.map((app) => (
              <div key={app.id} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className={`px-2 py-1 text-xs font-bold rounded-lg ${app.cardType === 'CREDIT' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {app.cardType} ({app.cardVariant})
                    </span>
                    <p className="font-bold text-white mt-2">{app.firstName} {app.lastName}</p>
                    <p className="text-xs text-slate-400">PAN: {app.panId} | AADHAR: {app.aadharId}</p>
                    {app.cardType === 'CREDIT' && (
                      <div className="mt-2 text-xs bg-slate-900 p-2 rounded text-slate-300">
                        <p>Employer: {app.employmentDetails}</p>
                        <p>Salary: ₹{app.salary}</p>
                        <p>CIBIL: {app.cibilScore}</p>
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => handleApprove(app.id)} className="w-full flex items-center justify-center space-x-2 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors font-semibold">
                  <CheckCircle className="w-4 h-4" />
                  <span>APPROVE_CARD</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
