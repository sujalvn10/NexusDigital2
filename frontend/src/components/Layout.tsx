import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LayoutDashboard, History, Settings, LogOut, FileText, CreditCard, ShieldAlert } from 'lucide-react'
import { useNavigate, Outlet, useLocation } from 'react-router-dom'
import api from '../api/axios'

export default function Layout() {
  const [isOpen, setIsOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [showPinSetup, setShowPinSetup] = useState(false)
  const [setupPinData, setSetupPinData] = useState({ password: '', pin: '', confirmPin: '' })
  const [setupPinError, setSetupPinError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    api.get('/users/me').then(res => {
      if (res.data.username === 'admin') {
        setIsAdmin(true)
        if (location.pathname !== '/admin' && location.pathname !== '/settings') {
          navigate('/admin')
        }
      } else {
        if (!res.data.isPinSet) {
          setShowPinSetup(true)
        }
        if (location.pathname === '/admin') navigate('/dashboard')
      }
    }).catch(() => {})
  }, [location.pathname, navigate])

  const handleLogout = () => {
    localStorage.removeItem('nexus_token')
    navigate('/login')
  }

  let menuItems = []
  if (isAdmin) {
    menuItems = [
      { name: 'Admin Dashboard', path: '/admin', icon: ShieldAlert },
      { name: 'Settings', path: '/settings', icon: Settings },
    ]
  } else {
    menuItems = [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Transactions', path: '/transactions', icon: History },
      { name: 'Pay Bills', path: '/bills', icon: FileText },
      { name: 'Apply Card', path: '/apply-card', icon: CreditCard },
      { name: 'My Cards', path: '/my-cards', icon: CreditCard },
      { name: 'Settings', path: '/settings', icon: Settings },
    ]
  }

  return (
    <div className="min-h-screen flex">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPinSetup && (
          <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel brutal-border p-8 rounded-xl w-full max-w-md">
              <h2 className="text-2xl font-bold text-white mb-2">INITIALIZE SECURE PIN</h2>
              <p className="text-slate-400 mb-6 text-sm">You must configure a 6-digit PIN for transactions. This is required only once.</p>
              
              {setupPinError && <div className="bg-rose-500/10 text-rose-400 p-3 rounded-lg mb-4 text-sm font-bold border border-rose-500">{setupPinError}</div>}
              
              <form onSubmit={async (e) => {
                e.preventDefault()
                if (setupPinData.pin !== setupPinData.confirmPin) {
                  setSetupPinError('PINs do not match')
                  return
                }
                try {
                  await api.post('/users/setup-pin', { password: setupPinData.password, pin: setupPinData.pin })
                  setShowPinSetup(false)
                } catch (err: any) {
                  setSetupPinError(err.response?.data?.error || 'Setup failed')
                }
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">ACCOUNT PASSWORD</label>
                  <input type="password" required value={setupPinData.password} onChange={(e) => setSetupPinData({...setupPinData, password: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500" placeholder="Verify your password" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">NEW 6-DIGIT PIN</label>
                  <input type="password" required value={setupPinData.pin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setSetupPinData({...setupPinData, pin: v}); }} pattern="\d{6}" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:outline-none focus:border-indigo-500" placeholder="••••••" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-1">CONFIRM 6-DIGIT PIN</label>
                  <input type="password" required value={setupPinData.confirmPin} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if(v.length<=6) setSetupPinData({...setupPinData, confirmPin: v}); }} pattern="\d{6}" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-center tracking-[0.5em] text-white focus:outline-none focus:border-indigo-500" placeholder="••••••" />
                </div>
                <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors tracking-widest">CONFIGURE PIN</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <motion.aside
        className={`fixed inset-y-0 left-0 w-64 glass-panel border-r border-slate-800 z-50 transform transition-transform duration-300 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:static md:block`}
      >
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
              NEXUS<span className="text-indigo-500">_TX</span>
            </h1>
            <button className="md:hidden text-slate-400" onClick={() => setIsOpen(false)}><X /></button>
          </div>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <button
                  key={item.name}
                  onClick={() => { navigate(item.path); setIsOpen(false); }}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-semibold">{item.name}</span>
                </button>
              )
            })}
          </nav>

          <button onClick={handleLogout} className="w-full flex items-center space-x-3 p-3 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors mt-auto">
            <LogOut className="w-5 h-5" />
            <span className="font-semibold">Disconnect</span>
          </button>
        </div>
      </motion.aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="md:hidden p-4 glass-panel border-b border-slate-800 flex items-center justify-between">
          <button onClick={() => setIsOpen(true)} className="text-white"><Menu /></button>
          <h1 className="text-xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
            NEXUS<span className="text-indigo-500">_TX</span>
          </h1>
          <div className="w-6" /> {/* Spacer */}
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
