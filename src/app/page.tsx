'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Code2, 
  Terminal, 
  Share2, 
  Zap, 
  Check, 
  ArrowRight, 
  Sparkles, 
  Flame, 
  BarChart3, 
  Lock 
} from 'lucide-react';

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen font-sans selection:bg-purple-500/30 selection:text-purple-200">
      {/* Decorative blurred background elements */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[10%] w-[350px] h-[350px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation Header */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-[#08080a]/80 backdrop-blur-md border-b border-white/5 py-4' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform-300">
              <Terminal className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
              Snippet<span className="text-indigo-400">Forge</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-neutral-400 font-medium">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-4">
            <Link 
              href="/auth" 
              className="px-4 py-2 text-sm font-medium text-neutral-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/auth?signup=true" 
              className="px-5 py-2.5 text-sm font-medium bg-white text-black hover:bg-neutral-200 rounded-xl transition-all-300 shadow-lg shadow-white/5 hover:shadow-white/10 active:scale-95"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 px-6 flex flex-col items-center text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-semibold text-indigo-300 mb-8 border border-indigo-500/10 shadow-inner">
          <Sparkles className="w-3.5 h-3.5" />
          <span>The Next-Gen Developer Companion</span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1] max-w-4xl">
          Supercharge Your Workspace with{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            SnippetForge
          </span>
        </h1>

        <p className="text-base md:text-xl text-neutral-400 max-w-2xl mb-10 leading-relaxed font-normal">
          The ultimate vault for your mission-critical code snippets and AI system prompts. 
          Save, tag, share, and track analytics instantly—all from one beautiful interface.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md mb-16">
          <Link 
            href="/auth?signup=true" 
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-base shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all-300 flex items-center justify-center gap-2 group active:scale-95"
          >
            Create Your Library
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a 
            href="#pricing" 
            className="px-8 py-4 rounded-xl glass hover:bg-white/5 text-white font-semibold text-base border border-white/5 hover:border-white/10 transition-all-300 flex items-center justify-center"
          >
            View Plans
          </a>
        </div>

        {/* Hero Product Mockup */}
        <div className="w-full relative glass rounded-2xl p-2 border border-white/10 shadow-2xl shadow-indigo-500/5 max-w-4xl">
          <div className="bg-[#0b0b0f] rounded-xl overflow-hidden border border-white/5 aspect-[1.6]">
            {/* Mock Header */}
            <div className="border-b border-white/5 px-4 py-3 flex items-center justify-between bg-[#08080a]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/60" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <span className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="bg-[#13131a] px-8 py-1 rounded-md text-[10px] text-neutral-500 font-mono select-none">
                snippetforge.com/dashboard
              </div>
              <div className="w-12" />
            </div>
            {/* Mock Workspace */}
            <div className="p-4 grid grid-cols-4 gap-4 h-full text-left font-sans text-xs">
              <div className="col-span-1 border-r border-white/5 pr-4 flex flex-col gap-2">
                <div className="h-7 bg-white/5 rounded-md flex items-center px-2 text-neutral-500">
                  Search snippets...
                </div>
                <div className="mt-2 text-[10px] font-bold text-neutral-500 tracking-wider">TAGS</div>
                <div className="flex flex-wrap gap-1">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px]">javascript</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-neutral-400 text-[10px]">react</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-neutral-400 text-[10px]">prompts</span>
                </div>
              </div>
              <div className="col-span-3 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-white text-sm">Auth Middleware</div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold">PUBLIC</span>
                </div>
                <div className="bg-[#050507] p-3 rounded-lg border border-white/5 font-mono text-[10px] text-neutral-400 leading-relaxed overflow-hidden">
                  <span className="text-purple-400">export async function</span> <span className="text-blue-400">middleware</span>(req) &#123;<br />
                  &nbsp;&nbsp;<span className="text-purple-400">const</span> token = req.cookies.get(<span className="text-green-300">&apos;session&apos;</span>);<br />
                  &nbsp;&nbsp;<span className="text-purple-400">if</span> (!token) <span className="text-purple-400">return</span> Response.redirect(<span className="text-green-300">&apos;/auth&apos;</span>);<br />
                  &#125;
                </div>
                <div className="flex items-center gap-4 text-[10px] text-neutral-500 mt-1">
                  <span className="flex items-center gap-1"><BarChart3 className="w-3.5 h-3.5" /> 148 Views</span>
                  <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> 42 Copies</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-24 border-t border-white/5 bg-[#0b0b0f]/40 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white mb-4">
              Everything You Need to Manage Code & Prompts
            </h2>
            <p className="text-neutral-400">
              Stop digging through text files and Slack logs. Manage your coding snippets with a developer-first platform.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="glass p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-6">
                <Code2 className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Snippet Repository</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Save code blocks with clean language syntax formatting. Access them from any device at any time.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6">
                <Share2 className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Instant Public Links</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Publish snippets to generate secure, readable public links. Perfect for sharing with teammates or client reviews.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center mb-6">
                <BarChart3 className="w-6 h-6 text-pink-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Copy-Paste Analytics</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Get real-time feedback. Watch how many developers view and copy your public code templates and system prompts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-neutral-400">
              Choose the plan that fits your developer workflow. Upgrade or cancel at any time.
            </p>

            {/* Monthly / Yearly toggle */}
            <div className="inline-flex items-center gap-1.5 p-1 rounded-xl glass border border-white/5 mt-8 select-none">
              <button 
                onClick={() => setBillingPeriod('monthly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                  billingPeriod === 'monthly' ? 'bg-indigo-500 text-white shadow-sm' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button 
                onClick={() => setBillingPeriod('yearly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                  billingPeriod === 'yearly' ? 'bg-indigo-500 text-white shadow-sm' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Yearly <span className="text-[10px] text-indigo-200 font-bold bg-white/20 px-1 py-0.5 rounded ml-0.5">Save 20%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            {/* Free Plan */}
            <div className="glass p-8 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all duration-300">
              <div>
                <div className="text-sm font-semibold text-neutral-400 uppercase tracking-widest mb-4">Starter</div>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-5xl font-extrabold text-white">$0</span>
                  <span className="text-neutral-400 text-sm">/month</span>
                </div>
                <p className="text-neutral-400 text-sm mb-8">
                  Perfect for hobbyists and individual developers starting their code libraries.
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Up to 3 snippets</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Public sharing only</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-400/60 line-through">
                    <Lock className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                    <span>Private snippets</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-400/60 line-through">
                    <Lock className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                    <span>Custom tags</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-400/60 line-through">
                    <Lock className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                    <span>Copy-paste analytics</span>
                  </div>
                </div>
              </div>

              <Link 
                href="/auth?signup=true" 
                className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition-all duration-200 text-center block"
              >
                Sign Up Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="glass p-8 rounded-3xl border border-indigo-500/25 relative flex flex-col justify-between hover:border-indigo-500/40 transition-all duration-300 bg-gradient-to-b from-[#0e0e1a]/80 to-[#07070a]/90 shadow-2xl shadow-indigo-500/5">
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-white" />
                RECOMMENDED
              </div>

              <div>
                <div className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-4">Pro Developer</div>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-5xl font-extrabold text-white">
                    {billingPeriod === 'monthly' ? '$9' : '$7.20'}
                  </span>
                  <span className="text-neutral-400 text-sm">/month</span>
                </div>
                <p className="text-neutral-400 text-sm mb-8">
                  For creators, freelancers, and professional developers demanding raw productivity.
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span className="font-medium text-white">Unlimited snippets</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Private snippets (gated access)</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Custom tags & categories</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Full Copy-Paste & View Analytics</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>Priority Support</span>
                  </div>
                </div>
              </div>

              <Link 
                href="/auth?signup=true" 
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-sm transition-all duration-200 text-center block shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:brightness-110"
              >
                Upgrade to Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 border-t border-white/5 bg-[#0b0b0f]/20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-white mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div className="glass p-6 rounded-xl border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">Can I cancel my Pro subscription at any time?</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Yes, absolutely. You can cancel your plan with a single click in your Account settings. Your Pro benefits will remain active until the end of your billing cycle.
              </p>
            </div>
            <div className="glass p-6 rounded-xl border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">How does the free tier snippet gating work?</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Free plan users can save up to 3 snippets. Once you reach 3, you won&apos;t be able to add new snippets until you delete an existing one or upgrade to the Pro plan. Additionally, all free snippets are public.
              </p>
            </div>
            <div className="glass p-6 rounded-xl border border-white/5">
              <h3 className="text-lg font-semibold text-white mb-2">Is there a real Stripe integration?</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Yes! The application includes standard Stripe billing in test mode. If you run the app locally without Stripe keys, it falls back to a sandbox simulation of checkout/webhooks so you can fully test the upgrade flow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-[#07070a] text-center text-neutral-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} SnippetForge. All rights reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-neutral-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-neutral-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-neutral-300 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
