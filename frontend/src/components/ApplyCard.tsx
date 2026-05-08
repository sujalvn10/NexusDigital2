import { useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, CheckCircle } from 'lucide-react'
import api from '../api/axios'

export default function ApplyCard() {
  const [type, setType] = useState<'DEBIT' | 'CREDIT' | null>(null)
  const [msg, setMsg] = useState({ text: '', type: '' })
  
  const [form, setForm] = useState({
    firstName: '', middleName: '', lastName: '',
    dob: '', gender: 'MALE', homeAddress: '', phoneNumber: '',
    panId: '', aadharId: '', emailId: '', accountNumber: '',
    cardVariant: '',
    employmentDetails: '', salary: '', cibilScore: ''
  })

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg({ text: '', type: '' })
    try {
      await api.post('/cards/apply', { ...form, cardType: type })
      setMsg({ text: 'Application successfully submitted to the Nexus.', type: 'success' })
      setType(null)
    } catch (err: any) {
      setMsg({ text: err.response?.data?.error || 'Application failed.', type: 'error' })
    }
  }

  const handleChange = (e: any) => {
    let { name, value } = e.target
    if (['firstName', 'middleName', 'lastName'].includes(name)) value = value.replace(/[^a-zA-Z\s]/g, '')
    if (name === 'panId') { value = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 10); }
    if (name === 'aadharId') { value = value.replace(/\D/g, '').substring(0, 12); }
    if (name === 'phoneNumber') { value = value.replace(/\D/g, '').substring(0, 10); }
    
    setForm(prev => ({ ...prev, [name]: value }))
  }

  if (msg.text && msg.type === 'success') {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-white mb-2">APPLICATION SUBMITTED</h2>
        <p className="text-slate-400">Your application has been routed to the administrative queue for verification.</p>
        <button onClick={() => setMsg({text:'', type:''})} className="mt-8 px-6 py-3 bg-indigo-500 text-white font-bold rounded-lg">Submit Another</button>
      </div>
    )
  }

  if (!type) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tighter text-white font-[Space Grotesk]">
            CARD<span className="text-indigo-500">_REGISTRY</span>
          </h1>
          <p className="text-slate-400 mt-2">Select a card tier to initiate your application.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button onClick={() => setType('DEBIT')} className="glass-panel brutal-border p-8 rounded-xl text-left hover:bg-slate-800 transition-colors group">
            <CreditCard className="w-12 h-12 text-emerald-400 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-2xl font-bold text-white mb-2">Debit Access</h2>
            <p className="text-slate-400 text-sm">Direct link to your available liquidity. Choose between Visa, MasterCard, or RuPay networks.</p>
          </button>
          <button onClick={() => setType('CREDIT')} className="glass-panel brutal-border border-indigo-500/50 p-8 rounded-xl text-left hover:bg-slate-800 transition-colors group">
            <CreditCard className="w-12 h-12 text-indigo-400 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-2xl font-bold text-white mb-2">Credit Black</h2>
            <p className="text-slate-400 text-sm">Elevate your purchasing power. Requires verified employment data and CIBIL score checks.</p>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">{type} APPLICATION</h1>
        <button onClick={() => setType(null)} className="text-sm font-semibold text-slate-400 hover:text-white">← BACK</button>
      </div>
      
      {msg.text && <div className="p-3 mb-6 bg-rose-500/10 text-rose-400 border border-rose-500 rounded-lg text-sm">{msg.text}</div>}

      <form onSubmit={handleApply} className="glass-panel brutal-border p-6 rounded-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className="text-xs font-bold text-slate-400">FIRST NAME</label><input required name="firstName" value={form.firstName} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>
          <div><label className="text-xs font-bold text-slate-400">MIDDLE NAME</label><input name="middleName" value={form.middleName} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>
          <div><label className="text-xs font-bold text-slate-400">LAST NAME</label><input required name="lastName" value={form.lastName} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-400">DATE OF BIRTH</label><input required type="date" name="dob" value={form.dob} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>
          <div><label className="text-xs font-bold text-slate-400">GENDER</label>
            <select name="gender" value={form.gender} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white">
              <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        <div><label className="text-xs font-bold text-slate-400">HOME ADDRESS</label><input required name="homeAddress" value={form.homeAddress} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="text-xs font-bold text-slate-400">PHONE (10 DIGITS)</label><input required name="phoneNumber" value={form.phoneNumber} onChange={handleChange} pattern="\d{10}" className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono" /></div>
          <div><label className="text-xs font-bold text-slate-400">EMAIL</label><input required type="email" name="emailId" value={form.emailId} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className="text-xs font-bold text-slate-400">PAN ID</label><input required name="panId" value={form.panId} onChange={handleChange} pattern="[A-Z0-9]{10}" className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono uppercase" placeholder="ABCDE1234F" /></div>
          <div><label className="text-xs font-bold text-slate-400">AADHAR ID (12 DIGIT)</label><input required name="aadharId" value={form.aadharId} onChange={handleChange} pattern="\d{12}" className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono" /></div>
          <div><label className="text-xs font-bold text-slate-400">ACCOUNT NUMBER</label><input required name="accountNumber" value={form.accountNumber} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono" /></div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400">CARD VARIANT</label>
          <select required name="cardVariant" value={form.cardVariant} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white">
            <option value="">-- SELECT VARIANT --</option>
            {type === 'DEBIT' ? (
              <><option value="VISA">Visa</option><option value="MASTERCARD">MasterCard</option><option value="RUPAY">RuPay</option></>
            ) : (
              <><option value="REWARDS">Rewards</option><option value="CASHBACK">Cashback</option><option value="TRAVEL">Travel</option></>
            )}
          </select>
        </div>

        {type === 'CREDIT' && (
          <div className="border-t border-slate-700 pt-6 mt-6 space-y-4">
            <h3 className="font-bold text-indigo-400 mb-4">Financial Background Check</h3>
            <div><label className="text-xs font-bold text-slate-400">EMPLOYMENT DETAILS</label><input required name="employmentDetails" value={form.employmentDetails} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white" placeholder="e.g. Software Engineer at Tyrell Corp" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-slate-400">ANNUAL SALARY (INR)</label><input required type="number" name="salary" value={form.salary} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono" /></div>
              <div><label className="text-xs font-bold text-slate-400">CIBIL SCORE</label><input required type="number" min="300" max="900" name="cibilScore" value={form.cibilScore} onChange={handleChange} className="w-full bg-slate-800 p-3 rounded-lg text-white font-mono" /></div>
            </div>
          </div>
        )}

        <button type="submit" className={`w-full py-4 rounded-lg font-bold text-white tracking-widest mt-8 transition-colors ${type === 'CREDIT' ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}>
          SUBMIT APPLICATION
        </button>
      </form>
    </div>
  )
}
