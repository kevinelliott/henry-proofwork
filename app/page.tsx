'use client'

import Link from 'next/link'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const features = [
  {
    icon: '📍',
    title: 'GPS-Verified Check-In',
    desc: 'Automatic location capture when your tech arrives. Timestamped, coordinates logged, impossible to fake.'
  },
  {
    icon: '📋',
    title: 'Task Documentation',
    desc: 'Log every task completed on-site. Before/after notes. Time-stamped work record that holds up in court.'
  },
  {
    icon: '✍️',
    title: 'Client Digital Signature',
    desc: 'Client signs off on completion right on the device or via secure link. Name, signature, IP, timestamp — all captured.'
  },
  {
    icon: '🛡️',
    title: 'Proof Certificate',
    desc: 'Auto-generated tamper-evident service certificate. Unique verification code. Share with insurance, courts, or clients.'
  },
  {
    icon: '⚖️',
    title: 'Dispute Protection',
    desc: '"They never showed up" — wrong. GPS says otherwise. "The work wasn\'t done" — wrong. Client signed it complete.'
  },
  {
    icon: '📊',
    title: 'Job History Archive',
    desc: 'Every job, every proof, permanently archived. Years of service history = irreplaceable evidence. Scary to cancel.'
  }
]

const industries = [
  'House Cleaning', 'Landscaping', 'HVAC', 'Pest Control', 'Pool Service',
  'Plumbing', 'Electrical', 'Property Management', 'Janitorial', 'Auto Detailing'
]

const pricingPlans = [
  {
    name: 'Solo',
    price: '$19',
    period: '/month',
    desc: 'For independent contractors',
    features: ['1 technician', '50 jobs/month', 'GPS verification', 'Client signatures', 'Proof certificates', 'Email support'],
    cta: 'Start Free Trial',
    highlight: false
  },
  {
    name: 'Team',
    price: '$49',
    period: '/month',
    desc: 'For growing service businesses',
    features: ['Up to 10 technicians', 'Unlimited jobs', 'GPS verification', 'Client signatures', 'Proof certificates', 'Priority support', 'Team dashboard', 'Custom branding'],
    cta: 'Start Free Trial',
    highlight: true
  },
  {
    name: 'Enterprise',
    price: '$99',
    period: '/month',
    desc: 'For multi-location operations',
    features: ['Unlimited technicians', 'Unlimited jobs', 'Everything in Team', 'API access', 'Dedicated support', 'SLA guarantee', 'Audit trail exports', 'Custom integrations'],
    cta: 'Contact Sales',
    highlight: false
  }
]

export default function Home() {
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyName || !email) return
    setLoading(true)
    
    const { data, error } = await supabase
      .from('companies')
      .insert({ name: companyName, email })
      .select()
      .single()

    if (data) {
      router.push(`/dashboard?company=${data.id}`)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTMwVjBoLTJ2NEgyNFYwSDR2NEgwdjJoNHYyNEgwdjJoNHYyNEgwdjJoMjR2LTJoMnYyaDI0di0yaDJ2LTJoLTJ2LTI0aDJ2LTJoLTJ2LTI0aDJ2LTJoLTJ6bS0yIDJ2MjRIMjRWNmgxMnpNNiA2aDEydjI0SDZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>
        
        <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-2xl">🛡️</div>
            <span className="text-xl font-bold text-white">ProofWork</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-white/80 hover:text-white text-sm">Features</a>
            <a href="#pricing" className="text-white/80 hover:text-white text-sm">Pricing</a>
            <Link href="/dashboard" className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
              Dashboard →
            </Link>
          </div>
        </nav>

        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 pulse-green"></span>
            <span className="text-white/90 text-sm">GPS-verified proof of every service call</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
            Never Lose a<br/>
            <span className="text-emerald-200">Service Dispute</span> Again
          </h1>
          
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
            GPS check-in. Timestamped tasks. Client signature. Tamper-evident certificate. 
            <span className="text-white font-semibold"> Every job, every proof, every time.</span>
          </p>

          <form onSubmit={handleSignup} className="max-w-lg mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Company name"
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-300 outline-none"
              required
            />
            <input
              type="email"
              placeholder="Work email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-300 outline-none"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-emerald-700 font-bold px-8 py-3 rounded-lg hover:bg-emerald-50 transition disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Creating...' : 'Start Free →'}
            </button>
          </form>

          <p className="text-white/50 text-sm mt-4">Free 14-day trial · No credit card required</p>
        </div>
      </header>

      {/* Trust bar */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <p className="text-center text-sm text-gray-500 mb-3">Trusted by service businesses in</p>
          <div className="flex flex-wrap justify-center gap-3">
            {industries.map(ind => (
              <span key={ind} className="bg-white px-3 py-1 rounded-full text-xs font-medium text-gray-600 border">{ind}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Problem Statement */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              "They never showed up."<br/>
              <span className="text-red-500">Sound familiar?</span>
            </h2>
            <div className="space-y-4 text-gray-600">
              <p className="flex items-start gap-3">
                <span className="text-red-500 mt-1">✗</span>
                <span><strong>$5,000+</strong> average dispute cost for service businesses without proof</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="text-red-500 mt-1">✗</span>
                <span><strong>23%</strong> of service businesses face "no-show" or "incomplete work" claims yearly</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="text-red-500 mt-1">✗</span>
                <span><strong>Text messages and emails</strong> don't hold up. You need timestamped, GPS-verified, signed proof.</span>
              </p>
            </div>
          </div>
          <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
            <h3 className="font-bold text-emerald-800 text-lg mb-4">With ProofWork:</h3>
            <div className="space-y-3 text-emerald-700">
              <p className="flex items-start gap-3">
                <span className="text-emerald-500 mt-1">✓</span>
                <span>GPS proves you were at the address at the recorded time</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="text-emerald-500 mt-1">✓</span>
                <span>Task log proves what work was performed</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="text-emerald-500 mt-1">✓</span>
                <span>Client signature proves they accepted the work</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="text-emerald-500 mt-1">✓</span>
                <span>Certificate with verification code proves authenticity</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">How ProofWork Protects You</h2>
          <p className="text-center text-gray-500 mb-12 max-w-2xl mx-auto">
            Four layers of proof that create an airtight record of every service call
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map(f => (
              <div key={f.title} className="bg-white rounded-xl p-6 border hover:shadow-lg transition">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          <div className="space-y-0">
            {[
              { step: '1', title: 'Check In at Job Site', desc: 'Open ProofWork when you arrive. GPS coordinates and timestamp are automatically captured. The system verifies you\'re within range of the service address.', color: 'emerald' },
              { step: '2', title: 'Document Your Work', desc: 'Log each task as you complete it. Add notes, mark items done. Everything is timestamped. The work record builds in real-time.', color: 'teal' },
              { step: '3', title: 'Get Client Sign-Off', desc: 'Hand your device to the client or send them a secure link. They review the work, type their name, and sign. IP address and timestamp recorded.', color: 'cyan' },
              { step: '4', title: 'Certificate Generated', desc: 'A tamper-evident proof certificate is automatically created with all evidence: GPS data, task log, signature, timestamps. Verifiable via unique code.', color: 'blue' }
            ].map((s, i) => (
              <div key={s.step} className="flex gap-6 items-start pb-8">
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full bg-${s.color}-100 text-${s.color}-700 flex items-center justify-center font-bold text-lg shrink-0`}>
                    {s.step}
                  </div>
                  {i < 3 && <div className="w-0.5 h-full bg-gray-200 mt-2"></div>}
                </div>
                <div className="pt-2">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{s.title}</h3>
                  <p className="text-gray-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-center text-gray-500 mb-12">One dispute costs more than a year of ProofWork</p>
          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map(plan => (
              <div key={plan.name} className={`rounded-2xl p-8 ${plan.highlight ? 'bg-emerald-700 text-white ring-4 ring-emerald-300 scale-105' : 'bg-white border'}`}>
                <h3 className={`font-bold text-lg ${plan.highlight ? 'text-emerald-100' : 'text-gray-500'}`}>{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-2 mb-1">
                  <span className={`text-4xl font-extrabold ${plan.highlight ? 'text-white' : 'text-gray-900'}`}>{plan.price}</span>
                  <span className={`${plan.highlight ? 'text-emerald-200' : 'text-gray-400'}`}>{plan.period}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlight ? 'text-emerald-200' : 'text-gray-500'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <span className={`${plan.highlight ? 'text-emerald-300' : 'text-emerald-500'}`}>✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-lg font-bold text-sm transition ${
                  plan.highlight 
                    ? 'bg-white text-emerald-700 hover:bg-emerald-50' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Stop Losing Money to Disputes</h2>
          <p className="text-gray-500 mb-8 text-lg">
            Every job without proof is a liability. Start documenting today.
          </p>
          <Link href="/dashboard" className="inline-flex items-center gap-2 bg-emerald-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-emerald-700 transition text-lg">
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              <span className="font-bold text-gray-900">ProofWork</span>
            </div>
            <p className="text-sm text-gray-400">© 2026 ProofWork. GPS-verified proof of service.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
