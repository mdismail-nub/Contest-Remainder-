import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, ArrowRight, Shield, Calendar, Award, Star, BarChart3, Users, Flame, 
  ChevronRight, Menu, X, Mail, Github, Lock, Check, HelpCircle, Laptop, BellRing
} from 'lucide-react';
import { UserProfile } from '../types';
import { ApiService } from '../utils/api_service';

interface LandingPageProps {
  onEnterWorkspace: () => void;
  user: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
}

export default function LandingPage({ onEnterWorkspace, user, onUpdateProfile }: LandingPageProps) {
  const [emailInput, setEmailInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authStep, setAuthStep] = useState<'email' | 'otp'>('email');
  const [otpCode, setOtpCode] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);
  const [simulatedOTP, setSimulatedOTP] = useState('');

  const triggerTimezoneDetection = () => {
    try {
      const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detectedTz) {
        onUpdateProfile({ timezone: detectedTz });
      }
    } catch (e) {
      console.warn("Timezone detection failed:", e);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'github') => {
    setIsAuthenticating(true);
    triggerTimezoneDetection();
    
    setTimeout(() => {
      let updatedProfile: Partial<UserProfile> = {};
      if (provider === 'google') {
        updatedProfile = {
          name: 'Md. Ismail',
          email: 'iammdismail0@gmail.com',
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          proPlan: true
        };
      } else {
        updatedProfile = {
          name: 'Ismail Dev',
          email: 'iammdismail0@gmail.com',
          avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          proPlan: true
        };
      }
      
      if (updatedProfile.email) {
        ApiService.collectEmail(updatedProfile.email).catch(err => console.error("OAuth email save failed:", err));
      }

      onUpdateProfile(updatedProfile);
      setIsAuthenticating(false);
      setAuthSuccess(true);
      
      setTimeout(() => {
        setShowAuthModal(false);
        setAuthSuccess(false);
        onEnterWorkspace();
      }, 1000);
    }, 1500);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail) return;

    setIsAuthenticating(true);
    ApiService.collectEmail(authEmail).catch(err => console.error("Subscriber save failed:", err));

    setTimeout(() => {
      const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
      setSimulatedOTP(randomCode);
      setIsAuthenticating(false);
      setAuthStep('otp');
    }, 1200);
  };

  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) return;

    setIsAuthenticating(true);
    setTimeout(() => {
      triggerTimezoneDetection();
      onUpdateProfile({
        name: authEmail.split('@')[0],
        email: authEmail,
        proPlan: true
      });
      setIsAuthenticating(false);
      setAuthSuccess(true);
      
      setTimeout(() => {
        setShowAuthModal(false);
        setAuthSuccess(false);
        setAuthStep('email');
        setAuthEmail('');
        setOtpCode('');
        onEnterWorkspace();
      }, 1000);
    }, 1500);
  };

  const handleQuickDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      ApiService.collectEmail(emailInput).catch(err => console.error("Demo subscriber save failed:", err));
      setAuthEmail(emailInput);
      setAuthStep('email');
      setShowAuthModal(true);
    } else {
      setShowAuthModal(true);
    }
  };

  const faqs = [
    { q: "Which platforms does ContestPulse support?", a: "We aggregate live schedules from Codeforces, AtCoder, CodeChef, LeetCode, HackerRank, Toph, and other popular platforms in real-time." },
    { q: "How do Google Calendar and ICS sync work?", a: "You can download static standard ICS files for offline calendar apps, or connect your Google Calendar account to automatically create and update events as new contests are published." },
    { q: "Is ContestPulse completely free?", a: "Yes, ContestPulse is 100% free and open-source. All core features, alerts, analytics, calendar syncs, and notifications are fully accessible with no pricing barriers." },
    { q: "Can I customize notification times?", a: "Absolutely. You can choose to be reminded 15 minutes, 1 hour, or 24 hours before a contest, via in-app chimes, browser notifications, or connected webhooks." }
  ];

  return (
    <div className="relative min-h-screen bg-[#FAFBFD] overflow-hidden selection:bg-brand-lime selection:text-black">
      {/* Noise texture */}
      <div className="noise-overlay" />

      {/* Aurora blur blobs */}
      <div className="aurora-blob-1 top-[-100px] left-[-100px]" />
      <div className="aurora-blob-2 top-[20%] right-[-150px]" />
      <div className="aurora-blob-3 bottom-[-100px] left-[20%]" />

      {/* Header Navbar */}
      <header className="sticky top-0 z-50 w-full bg-white/75 backdrop-blur-md border-b border-slate-950/5 transition-all">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D9FF3F] text-black flex items-center justify-center font-display font-bold text-lg shadow-[0_4px_15px_rgba(217,255,63,0.3)] shrink-0">
              ⚡
            </div>
            <span className="font-display font-bold text-xl text-slate-900 tracking-tight">ContestPulse</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">Features</a>
            <a href="#platforms" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">Platforms</a>
            <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">Testimonials</a>
            <a href="#faq" className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => { setAuthStep('email'); setShowAuthModal(true); }}
              className="text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors px-4 py-2 cursor-pointer"
            >
              Log in
            </button>
            <button 
              onClick={() => { setAuthStep('email'); setShowAuthModal(true); }}
              className="px-5 py-2.5 bg-brand-lime text-black font-display font-bold text-xs rounded-xl shadow-[0_4px_15px_rgba(217,255,63,0.25)] hover:shadow-[0_0_25px_rgba(217,255,63,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1 cursor-pointer"
            >
              Get Started <ChevronRight size={14} />
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-3">
            <button 
              onClick={() => { setAuthStep('email'); setShowAuthModal(true); }}
              className="px-3.5 py-1.5 bg-slate-100 text-slate-800 text-xs font-bold rounded-lg cursor-pointer"
            >
              Log in
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
            >
              <div className="px-5 py-6 flex flex-col gap-4">
                <a 
                  href="#features" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 hover:text-slate-900 py-1.5 border-b border-slate-50"
                >
                  Features
                </a>
                <a 
                  href="#platforms" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 hover:text-slate-900 py-1.5 border-b border-slate-50"
                >
                  Platforms
                </a>
                <a 
                  href="#testimonials" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 hover:text-slate-900 py-1.5 border-b border-slate-50"
                >
                  Testimonials
                </a>
                <a 
                  href="#faq" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 hover:text-slate-900 py-1.5 border-b border-slate-50"
                >
                  FAQ
                </a>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setAuthStep('email'); setShowAuthModal(true); }}
                  className="w-full text-center py-3 bg-brand-lime text-black font-display font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Get Started for Free
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-16 md:pt-24 pb-20 px-4 sm:px-6 md:px-8 max-w-[1440px] mx-auto z-10">
        <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
          {/* Slogan Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-950/5 rounded-full shadow-[0_4px_20px_rgba(15,23,42,0.02)] mb-6 sm:mb-8 hover:scale-[1.02] transition-transform duration-300">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D9FF3F] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D9FF3F]"></span>
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-700 tracking-wide uppercase">Never Miss Another Contest</span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight text-slate-900 leading-[1.08] mb-6 sm:mb-8">
            Track. Prepare. Win. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              All in One Place.
            </span>
          </h1>

          {/* Slogan Paragraph */}
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-600 max-w-2xl font-normal leading-relaxed mb-8 sm:mb-10 px-2">
            ContestPulse aggregates schedules, sets instant calendar reminders, handles conflict detection, and tracks your coding consistency across every major platform.
          </p>

          {/* Get Started Box */}
          <form onSubmit={handleQuickDemoSubmit} className="w-full max-w-md flex flex-col sm:flex-row gap-2.5 p-1.5 sm:p-2 bg-white rounded-2xl sm:rounded-full border border-slate-950/5 shadow-[0_15px_50px_rgba(15,23,42,0.04)] mb-8">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="flex-1 bg-transparent px-4 py-3 sm:py-3.5 text-slate-900 text-xs sm:text-sm focus:outline-none placeholder:text-slate-400"
            />
            <button 
              type="submit"
              className="px-6 py-3 sm:py-3.5 bg-brand-lime text-black font-display font-bold text-xs rounded-xl sm:rounded-full shadow-xs hover:shadow-[0_0_20px_rgba(217,255,63,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Get Started for Free</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {/* Loved By Batch */}
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center -space-x-3">
              <img className="w-8.5 h-8.5 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80" alt="CP User" referrerPolicy="no-referrer" />
              <img className="w-8.5 h-8.5 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80" alt="CP User" referrerPolicy="no-referrer" />
              <img className="w-8.5 h-8.5 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&h=80" alt="CP User" referrerPolicy="no-referrer" />
              <img className="w-8.5 h-8.5 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80" alt="CP User" referrerPolicy="no-referrer" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
              </div>
              <span className="text-[11px] font-semibold text-slate-500">Loved by 4,000+ competitive programmers</span>
            </div>
          </div>
        </div>

        {/* Dashboard Teaser Mockup */}
        <div className="mt-16 sm:mt-20 relative max-w-6xl mx-auto rounded-3xl border border-slate-950/5 bg-white p-2 sm:p-4 shadow-[0_30px_100px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="absolute top-[-30px] right-20 w-[180px] h-[180px] bg-brand-lime/10 blur-[60px] pointer-events-none rounded-full" />
          <div className="absolute bottom-[-40px] left-10 w-[220px] h-[220px] bg-blue-500/10 blur-[80px] pointer-events-none rounded-full" />
          
          {/* Simulated Browser Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 px-2">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <div className="h-3.5 w-24 bg-slate-100 rounded-full ml-3" />
            </div>
            <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">
              https://contestpulse.app
            </div>
          </div>

          {/* Interactive Screen Preview */}
          <div className="bg-[#FAFBFD] rounded-2xl p-4 sm:p-6 border border-slate-100 overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Sidebar Mini Mock */}
              <div className="hidden lg:flex lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-950/5 flex-col gap-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <div className="w-7 h-7 rounded-lg bg-[#D9FF3F] text-black flex items-center justify-center text-xs font-bold">⚡</div>
                  <span className="font-display font-bold text-sm text-slate-900">ContestPulse</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 bg-[#D9FF3F]/20 text-slate-900 px-3 py-2 rounded-xl text-xs font-semibold">
                    <Zap size={14} className="text-slate-900" /> Dashboard
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 px-3 py-2 rounded-xl text-xs font-medium">
                    <Calendar size={14} /> Calendar
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 px-3 py-2 rounded-xl text-xs font-medium">
                    <Award size={14} /> Platforms
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 px-3 py-2 rounded-xl text-xs font-medium">
                    <BarChart3 size={14} /> Analytics
                  </div>
                </div>
              </div>

              {/* Main Mini Dashboard */}
              <div className="lg:col-span-9 flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">Good morning, Competitor 👋</h3>
                    <p className="text-[11px] text-slate-500">Here's your aggregated schedule for the upcoming division rounds.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => { setAuthStep('email'); setShowAuthModal(true); }}
                    className="self-start text-[11px] font-bold bg-[#D9FF3F] px-4 py-2 rounded-xl text-slate-900 hover:scale-105 transition-all shadow-sm cursor-pointer"
                  >
                    Enter Workspace
                  </button>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Upcoming Contests', value: '14', desc: 'Active schedule', color: 'text-blue-600' },
                    { label: 'Conflicts Detected', value: '1', desc: 'Overlap warning', color: 'text-amber-600' },
                    { label: 'Registered', value: '5', desc: 'Sync complete', color: 'text-emerald-600' },
                    { label: 'Active Reminders', value: '10', desc: 'Email + Calendar', color: 'text-[#D9FF3F]' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-3.5 rounded-2xl border border-slate-950/5 shadow-xs">
                      <span className="text-[10px] text-slate-400 block mb-1 font-semibold">{stat.label}</span>
                      <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">{stat.desc}</span>
                    </div>
                  ))}
                </div>

                {/* Main Contest Entry Sample */}
                <div className="bg-white p-4 rounded-xl border border-slate-950/5 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">📊</div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Codeforces Round 992 (Div. 2)</h4>
                      <span className="text-[10px] text-slate-400 font-mono">Today, 08:00 PM • 2 hours • 5,000 competitors</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">Div. 2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="py-20 border-t border-slate-100 bg-white relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900 mb-4">
              Everything you need to compete like a pro.
            </h2>
            <p className="text-slate-600 text-sm">
              Stop maintaining calendar invites or spreadsheets. ContestPulse automates contest aggregation so you can focus purely on coding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Calendar className="text-blue-600" size={24} />,
                title: "Unified Live Calendar",
                desc: "Beautiful month, week, and agenda view aggregating Codeforces, AtCoder, CodeChef, LeetCode, HackerRank, and Toph. Filter by platform instantly."
              },
              {
                icon: <Zap className="text-amber-500" size={24} />,
                title: "Smart Alerts & Reminders",
                desc: "Get notified before every contest. Integrate with Google Calendar, set up webhooks, or receive instant email digests so you never miss a slot."
              },
              {
                icon: <BarChart3 className="text-emerald-500" size={24} />,
                title: "Consistency Analytics",
                desc: "Track solve streaks, rating progress, and solved problem distribution in elegant interactive graphs. Monitor week-by-week trends."
              },
            ].map((feat, i) => (
              <div key={i} className="p-8 bg-[#FAFBFD] rounded-[24px] border border-slate-950/5 hover:scale-[1.02] transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center mb-6 shadow-sm">
                  {feat.icon}
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Grid */}
      <section id="platforms" className="py-20 bg-[#FAFBFD] relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900 mb-4">
              Supported Platforms
            </h2>
            <p className="text-slate-500 text-sm">
              We sync dynamically with public endpoints, official APIs, and feeds across all major contest systems.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {[
              { name: 'Codeforces', logo: '📊', text: 'text-blue-600' },
              { name: 'AtCoder', logo: '🎯', text: 'text-emerald-600' },
              { name: 'CodeChef', logo: '👨‍🍳', text: 'text-orange-600' },
              { name: 'LeetCode', logo: '💡', text: 'text-amber-600' },
              { name: 'Toph', logo: '⚡', text: 'text-cyan-600' },
              { name: 'HackerRank', logo: '💻', text: 'text-green-600' },
            ].map((p, i) => (
              <div key={i} className="p-6 bg-white border border-slate-950/5 rounded-[24px] shadow-xs text-center hover:scale-105 transition-all cursor-pointer">
                <span className="text-3xl block mb-3">{p.logo}</span>
                <span className={`text-xs font-bold uppercase tracking-wider ${p.text}`}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-white border-t border-slate-100 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900 mb-4">
              Designed by competitors, for competitors.
            </h2>
            <p className="text-slate-500 text-sm">
              Here is why developers around the world track their calendar schedules using ContestPulse.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { text: "ContestPulse completely fixed my registration routine. The auto calendar sync sends a reminder right to my devices. No more missed Codeforces rounds!", author: "Alex R.", role: "6-Star Coder" },
              { text: "The clean layout is exactly what I wanted. I can check AtCoder and LeetCode in a single bento screen, and download ICS files for offline calendar backup.", author: "Mei L.", role: "Software Engineer" },
              { text: "Dynamic handle fetch is legendary. Putting tourist or customized handles immediately feeds rating histories and streak heatmaps in beautifully loaded diagrams.", author: "Kabir S.", role: "Candidate Master" }
            ].map((t, i) => (
              <div key={i} className="p-6 bg-[#FAFBFD] border border-slate-950/5 rounded-2xl flex flex-col justify-between">
                <p className="text-xs text-slate-600 italic leading-relaxed">"{t.text}"</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{t.author}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-[#FAFBFD] border-t border-slate-100 relative z-10">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900 mb-10 text-center">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white p-5 border border-slate-950/5 rounded-2xl shadow-xs">
                <h4 className="text-sm font-bold text-slate-800 mb-2">{faq.q}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing replacement section - CTA */}
      <section className="py-20 bg-slate-900 text-white relative z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/50 via-slate-900 to-emerald-950/20 opacity-90" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight mb-4">
            Completely Free & Open Source
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto mb-8">
            No subscriptions. No credit cards. No upgrade limits. We believe competitive tools should be free for the entire coding community.
          </p>
          <button 
            onClick={() => { setAuthStep('email'); setShowAuthModal(true); }}
            className="px-8 py-3.5 bg-brand-lime text-black font-display font-bold text-xs rounded-xl shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            Enter Workspace <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-900/5 bg-white text-center text-slate-400 text-xs z-10 relative">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-lime text-black flex items-center justify-center font-bold text-xs">⚡</div>
            <span className="font-display font-bold text-sm text-slate-900">ContestPulse</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-700 cursor-pointer">About</span>
            <span className="hover:text-slate-700 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-700 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-700 cursor-pointer">Contact</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-400">© {new Date().getFullYear()} ContestPulse. Built with Vercel and Raycast aesthetics. All platform trademarks belong to their respective owners.</p>
      </footer>

      {/* Authentication Modal Popup */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (!isAuthenticating) setShowAuthModal(false); }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-white border border-slate-100 rounded-[28px] p-6 sm:p-8 shadow-[0_25px_60px_rgba(15,23,42,0.15)] z-10"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                disabled={isAuthenticating}
              >
                <X size={16} />
              </button>

              <div className="text-center mb-6">
                <div className="w-10 h-10 rounded-xl bg-brand-lime text-black flex items-center justify-center font-display font-bold text-lg shadow-sm mx-auto mb-3">
                  ⚡
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900">Welcome to ContestPulse</h3>
                <p className="text-xs text-slate-400 mt-1">Simulate premium Supabase authentication to join</p>
              </div>

              {authSuccess ? (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 border border-emerald-100 animate-bounce">
                    <Check size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">Successfully Authenticated!</h4>
                  <p className="text-xs text-slate-400 mt-1">Connecting to secure ContestPulse servers...</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {authStep === 'email' ? (
                    <>
                      {/* Social Providers */}
                      <button 
                        onClick={() => handleSocialLogin('google')}
                        disabled={isAuthenticating}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-slate-150 text-slate-800 hover:bg-slate-50 font-display font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
                      >
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path fillRule="evenodd" clipRule="evenodd" d="M23.04 12.261c0-.83-.074-1.63-.213-2.395H12v4.528h6.188c-.267 1.414-1.066 2.613-2.264 3.414v2.84h3.663c2.143-1.973 3.453-4.88 3.453-8.387z" fill="#4285F4"/>
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 23.5c3.105 0 5.71-1.03 7.613-2.84l-3.663-2.84c-1.015.68-2.316 1.084-3.95 1.084-3.04 0-5.614-2.055-6.532-4.819H1.637v2.933A11.5 11.5 0 0012 23.5z" fill="#34A853"/>
                          <path fillRule="evenodd" clipRule="evenodd" d="M5.468 14.085a6.915 6.915 0 01-.362-2.085c0-.72.124-1.42.362-2.085V6.982H1.637a11.5 11.5 0 000 10.036l3.831-2.933z" fill="#FBBC05"/>
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 5.084c1.69 0 3.204.58 4.4 1.714l3.3-3.3C17.705 1.494 15.101.5 12 .5A11.5 11.5 0 001.637 6.982l3.831 2.933c.918-2.764 3.492-4.831 6.532-4.831z" fill="#EA4335"/>
                        </svg>
                        <span>Continue with Google</span>
                      </button>

                      <button 
                        onClick={() => handleSocialLogin('github')}
                        disabled={isAuthenticating}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-slate-900 border border-slate-900 text-white hover:bg-slate-800 font-display font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Github size={14} className="shrink-0" />
                        <span>Continue with GitHub</span>
                      </button>

                      {/* Divider */}
                      <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px bg-slate-100" />
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-mono">or</span>
                        <div className="flex-1 h-px bg-slate-100" />
                      </div>

                      {/* Email credentials form */}
                      <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-slate-700 block mb-1">Email Address</label>
                          <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus-within:border-slate-200">
                            <Mail size={14} className="text-slate-400 shrink-0" />
                            <input 
                              type="email"
                              required
                              placeholder="you@example.com"
                              value={authEmail}
                              onChange={(e) => setAuthEmail(e.target.value)}
                              className="bg-transparent text-xs text-slate-800 focus:outline-none placeholder:text-slate-400 w-full"
                            />
                          </div>
                        </div>

                        <button 
                          type="submit"
                          disabled={isAuthenticating}
                          className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2"
                        >
                          {isAuthenticating ? (
                            <span>Sending link...</span>
                          ) : (
                            <>
                              <span>Continue with Email</span>
                              <ArrowRight size={12} />
                            </>
                          )}
                        </button>
                      </form>
                    </>
                  ) : (
                    /* OTP code step */
                    <form onSubmit={handleOTPSubmit} className="flex flex-col gap-4">
                      <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-[11px] text-indigo-700 leading-normal flex items-start gap-2.5">
                        <Lock size={14} className="shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">One-Time Password Sent!</span>
                          <span className="block mt-0.5">Please check your email. For this simulation, use code: <span className="font-mono font-bold text-xs bg-white px-1 py-0.5 rounded border border-indigo-200">{simulatedOTP}</span></span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-700 block mb-1">Enter 6-Digit OTP Code</label>
                        <input 
                          type="text"
                          required
                          maxLength={6}
                          placeholder="Code"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-center text-sm font-mono tracking-widest text-slate-800 focus:outline-none focus:border-slate-200"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setAuthStep('email')}
                          className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                        >
                          Back
                        </button>
                        <button 
                          type="submit"
                          disabled={isAuthenticating || otpCode.length < 6}
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-sm"
                        >
                          {isAuthenticating ? 'Verifying...' : 'Verify & Login'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

