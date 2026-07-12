'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Terminal, 
  Search, 
  Plus, 
  LogOut, 
  User, 
  Tag, 
  Eye, 
  Copy, 
  Check, 
  Lock, 
  Globe, 
  Trash2, 
  Edit2, 
  BarChart3, 
  Sparkles, 
  Zap, 
  Loader2, 
  X, 
  CreditCard, 
  ShieldCheck 
} from 'lucide-react';

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'html', 'css', 'sql', 'react', 'markdown', 'rust', 'go', 'json'
];

const DEFAULT_TAGS = ['javascript', 'python', 'html', 'css', 'sql', 'react', 'markdown'];

interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
  is_public: number;
  views: number;
  copies: number;
  created_at: string;
  tags: string[];
}

export default function Dashboard() {
  const router = useRouter();
  
  // Auth state
  const [user, setUser] = useState<{ id: number; email: string; plan: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Core snippets state
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [snippetsLoading, setSnippetsLoading] = useState(true);

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSimulationOpen, setIsSimulationOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  
  // Modal / Form state for Create & Edit
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [formId, setFormId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formLanguage, setFormLanguage] = useState('javascript');
  const [formIsPublic, setFormIsPublic] = useState(true);
  const [formTagsText, setFormTagsText] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Simulation Form state
  const [simCardNumber, setSimCardNumber] = useState('4242 •••• •••• 4242');
  const [simCardExpiry, setSimCardExpiry] = useState('12/28');
  const [simCardCvc, setSimCardCvc] = useState('•••');
  const [simLoading, setSimLoading] = useState(false);

  // Confetti particles for premium celebration
  const [confetti, setConfetti] = useState<{ x: number; y: number; color: string; size: number; speedY: number; speedX: number }[]>([]);

  // Verify auth session
  const verifySession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (!data.authenticated) {
        router.push('/auth');
      } else {
        setUser(data.user);
        loadSnippets();
      }
    } catch (err) {
      router.push('/auth');
    } finally {
      setAuthLoading(false);
    }
  };

  // Load snippets
  const loadSnippets = async () => {
    try {
      setSnippetsLoading(true);
      const res = await fetch('/api/snippets');
      const data = await res.json();
      if (res.ok) {
        setSnippets(data.snippets || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSnippetsLoading(false);
    }
  };

  useEffect(() => {
    verifySession();
    
    // Check for simulation URL parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get('simulate_upgrade') === 'true') {
      setIsSimulationOpen(true);
    }
    if (params.get('checkout_success') === 'true') {
      triggerConfetti();
      // Clean query parameters
      router.replace('/dashboard');
    }
  }, []);

  const triggerConfetti = () => {
    const colors = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b'];
    const particles = Array.from({ length: 150 }).map(() => ({
      x: Math.random() * window.innerWidth,
      y: -20,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      speedY: Math.random() * 5 + 3,
      speedX: Math.random() * 4 - 2,
    }));
    setConfetti(particles);

    const interval = setInterval(() => {
      setConfetti((prev) => {
        const updated = prev
          .map((p) => ({
            ...p,
            y: p.y + p.speedY,
            x: p.x + p.speedX,
          }))
          .filter((p) => p.y < window.innerHeight);
        if (updated.length === 0) clearInterval(interval);
        return updated;
      });
    }, 16);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  // Open creation modal
  const openCreateModal = () => {
    setFormMode('create');
    setFormId('');
    setFormTitle('');
    setFormContent('');
    setFormLanguage('javascript');
    setFormIsPublic(true);
    setFormTagsText('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open editing modal
  const openEditModal = (snippet: Snippet) => {
    setFormMode('edit');
    setFormId(snippet.id);
    setFormTitle(snippet.title);
    setFormContent(snippet.content);
    setFormLanguage(snippet.language);
    setFormIsPublic(snippet.is_public === 1);
    setFormTagsText(snippet.tags.join(', '));
    setFormError('');
    setIsModalOpen(true);
  };

  // Create or Update submit handler
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    const tagsArray = formTagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    const payload = {
      id: formId,
      title: formTitle,
      content: formContent,
      language: formLanguage,
      is_public: formIsPublic,
      tags: tagsArray,
    };

    const method = formMode === 'create' ? 'POST' : 'PUT';

    try {
      const res = await fetch('/api/snippets', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save snippet');
      }

      setIsModalOpen(false);
      loadSnippets();
      if (selectedSnippet && selectedSnippet.id === formId) {
        setSelectedSnippet(data.snippet);
      }
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete handler
  const handleDeleteSnippet = async (id: string) => {
    if (!confirm('Are you sure you want to delete this snippet?')) return;
    try {
      const res = await fetch(`/api/snippets?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSelectedSnippet(null);
        loadSnippets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Copy code handler
  const handleCopyCode = async (snippet: Snippet) => {
    try {
      await navigator.clipboard.writeText(snippet.content);
      setCopiedId(snippet.id);
      setTimeout(() => setCopiedId(null), 2000);

      // Call API to track copy analytics
      await fetch('/api/snippets/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: snippet.id }),
      });
      
      // Increment copy metric locally for instant visual feedback
      setSnippets(prev => prev.map(s => s.id === snippet.id ? { ...s, copies: s.copies + 1 } : s));
      if (selectedSnippet && selectedSnippet.id === snippet.id) {
        setSelectedSnippet(prev => prev ? { ...prev, copies: prev.copies + 1 } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Copy shareable link
  const handleCopyLink = async (id: string) => {
    try {
      const origin = window.location.origin;
      const shareUrl = `${origin}/s/${id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  // Start Stripe checkout (or simulation)
  const handleUpgrade = async () => {
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        if (data.simulated) {
          setIsSimulationOpen(true);
        } else {
          // Stripe checkout redirect
          window.location.href = data.url;
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulated subscription payment submission
  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSimLoading(true);

    try {
      // Create mock Stripe event
      const payload = {
        isSimulation: true,
        event: {
          type: 'checkout.session.completed',
          data: {
            object: {
              metadata: {
                userId: user.id.toString(),
              },
              customer: 'sim_cust_' + Math.random().toString(36).substr(2, 9),
              subscription: 'sim_sub_' + Math.random().toString(36).substr(2, 9),
            },
          },
        },
      };

      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Simulation failed');

      // Success
      setTimeout(() => {
        setSimLoading(false);
        setIsSimulationOpen(false);
        // Refresh session
        verifySession();
        triggerConfetti();
      }, 1500);

    } catch (err) {
      alert('Mock payment failed');
      setSimLoading(false);
    }
  };

  // Simulated cancel plan subscription
  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your Pro subscription? Your account will instantly return to the Free tier.')) return;
    try {
      const res = await fetch('/api/billing/cancel', { method: 'POST' });
      if (res.ok) {
        verifySession();
        alert('Your subscription has been cancelled.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Extraction of unique tags from snippets for filtration list
  const allTags = Array.from(new Set(snippets.flatMap((s) => s.tags || [])));

  // Filtered snippets based on query, tag, and language
  const filteredSnippets = snippets.filter((s) => {
    const matchesSearch = 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || s.tags.includes(selectedTag);
    const matchesLanguage = !selectedLanguage || s.language === selectedLanguage;
    return matchesSearch && matchesTag && matchesLanguage;
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08080a]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <span className="text-sm text-neutral-400 font-medium">Verifying session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Canvas confetti rendering */}
      {confetti.map((c, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none z-50 transition-all duration-75"
          style={{
            left: c.x,
            top: c.y,
            width: c.size,
            height: c.size,
            backgroundColor: c.color,
            boxShadow: `0 0 10px ${c.color}`,
          }}
        />
      ))}

      {/* Top Navigation */}
      <header className="border-b border-white/5 bg-[#08080a]/80 backdrop-blur-md py-4 px-6 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform-300">
              <Terminal className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Snippet<span className="text-indigo-400">Forge</span>
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <User className="w-4 h-4 text-neutral-400" />
              <span className="text-xs text-neutral-300 font-medium hidden sm:inline">{user?.email}</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ml-1 tracking-wider ${
                user?.plan === 'pro' 
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white' 
                  : 'bg-neutral-800 text-neutral-400'
              }`}>
                {user?.plan}
              </span>
            </div>

            <button 
              onClick={handleLogout} 
              className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Dashboard Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column - Billing & Filters */}
        <div className="col-span-1 flex flex-col gap-6">
          
          {/* Plan & Usage Card */}
          <div className="glass p-5 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
            <h3 className="text-sm font-bold text-white mb-3">Workspace Status</h3>
            
            <div className="space-y-4">
              {user?.plan === 'free' ? (
                <>
                  <div>
                    <div className="flex justify-between text-xs text-neutral-400 mb-1.5">
                      <span>Snippet limits</span>
                      <span className="font-semibold text-white">{snippets.length} / 3</span>
                    </div>
                    <div className="w-full bg-neutral-900 rounded-full h-1.5 border border-white/5 overflow-hidden">
                      <div 
                        className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((snippets.length / 3) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleUpgrade}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 text-white font-semibold text-xs transition-all-300 flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/10"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    Upgrade to Pro ($9/mo)
                  </button>
                </>
              ) : (
                <>
                  <div className="p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-neutral-300 text-xs flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-white">Pro Plan Unlocked</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Unlimited snippets, custom tags, private files, and copy metrics active.</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleCancelSubscription}
                    className="w-full py-2 bg-neutral-900 border border-white/5 hover:border-red-500/20 hover:bg-red-500/5 text-neutral-400 hover:text-red-400 font-semibold text-xs rounded-xl transition-all-300"
                  >
                    Cancel Plan
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Filters card */}
          <div className="glass p-5 rounded-2xl border border-white/5 flex-1 flex flex-col">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Search & Filters</h3>
            
            {/* Search box */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input 
                type="text"
                placeholder="Search code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0d0d12] border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-indigo-500/50 text-white"
              />
            </div>

            {/* Languages filter dropdown */}
            <div className="mb-6">
              <label className="block text-[10px] font-bold text-neutral-500 tracking-wider mb-2">LANGUAGE</label>
              <select
                value={selectedLanguage || ''}
                onChange={(e) => setSelectedLanguage(e.target.value || null)}
                className="w-full bg-[#0d0d12] border border-white/5 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-indigo-500/50"
              >
                <option value="">All languages</option>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Tags filtration list */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-neutral-500 tracking-wider">TAGS</span>
                {(selectedTag || selectedLanguage || searchQuery) && (
                  <button 
                    onClick={() => { setSelectedTag(null); setSelectedLanguage(null); setSearchQuery(''); }}
                    className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
              
              {allTags.length === 0 ? (
                <div className="text-[11px] text-neutral-500 py-2">No tags created yet.</div>
              ) : (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${
                        selectedTag === tag 
                          ? 'bg-indigo-500 text-white' 
                          : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center/Right - Workspace Workspace */}
        <div className="col-span-1 lg:col-span-3 grid grid-cols-1 md:grid-cols-5 gap-6">
          
          {/* Snippet list column (2/5 size) */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-4 max-h-[80vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Snippets ({filteredSnippets.length})</span>
              <button 
                onClick={openCreateModal}
                className="p-1.5 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-white transition-all shadow-md active:scale-95 flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            {snippetsLoading ? (
              <div className="flex-1 flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-neutral-600 animate-spin" />
              </div>
            ) : filteredSnippets.length === 0 ? (
              <div className="glass p-8 rounded-2xl text-center border border-white/5 text-neutral-500 text-xs py-16">
                No snippets found. Click &quot;New&quot; to build one!
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSnippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    onClick={() => setSelectedSnippet(snippet)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all-300 text-left relative overflow-hidden ${
                      selectedSnippet?.id === snippet.id
                        ? 'bg-indigo-500/5 border-indigo-500/30'
                        : 'glass border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded uppercase font-mono">
                        {snippet.language}
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {new Date(snippet.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm mb-1.5 truncate pr-8">{snippet.title}</h4>
                    
                    {/* Tags in card */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {snippet.tags.map((t) => (
                        <span key={t} className="text-[9px] text-indigo-300 font-medium">#{t}</span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-neutral-500 border-t border-white/5 pt-2">
                      <div className="flex items-center gap-1">
                        {snippet.is_public === 1 ? (
                          <span className="text-emerald-400 flex items-center gap-0.5"><Globe className="w-3 h-3" /> Public</span>
                        ) : (
                          <span className="text-purple-400 flex items-center gap-0.5"><Lock className="w-3 h-3" /> Private</span>
                        )}
                      </div>
                      
                      {user?.plan === 'pro' && (
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" /> {snippet.views}</span>
                          <span className="flex items-center gap-0.5"><Copy className="w-3 h-3" /> {snippet.copies}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Snippet Details Workspace (3/5 size) */}
          <div className="col-span-1 md:col-span-3">
            {selectedSnippet ? (
              <div className="glass rounded-2xl border border-white/5 p-6 flex flex-col h-full text-left relative">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="px-2 py-0.5 bg-neutral-900 border border-white/5 rounded text-[10px] font-mono text-neutral-400 uppercase">
                        {selectedSnippet.language}
                      </span>
                      {selectedSnippet.is_public === 1 ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 rounded text-[10px] font-semibold flex items-center gap-0.5">
                          <Globe className="w-3 h-3" /> Public
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/10 rounded text-[10px] font-semibold flex items-center gap-0.5">
                          <Lock className="w-3 h-3" /> Private
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white">{selectedSnippet.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(selectedSnippet)}
                      className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 text-neutral-400 hover:text-white transition-colors"
                      title="Edit snippet"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteSnippet(selectedSnippet.id)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/10 text-red-400 hover:text-red-300 transition-colors"
                      title="Delete snippet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {selectedSnippet.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-indigo-300 font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Code panel with copy button */}
                <div className="relative rounded-xl border border-white/5 overflow-hidden bg-[#050507] mb-6 flex-1 min-h-[300px] flex flex-col">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-[#08080c] text-xs text-neutral-500 font-mono">
                    <span>source code</span>
                    <button
                      onClick={() => handleCopyCode(selectedSnippet)}
                      className="flex items-center gap-1 hover:text-white transition-colors"
                    >
                      {copiedId === selectedSnippet.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy code</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 font-mono text-xs overflow-auto text-neutral-300 flex-1 leading-relaxed bg-[#050507]">
                    <code>{selectedSnippet.content}</code>
                  </pre>
                </div>

                {/* Footer Metrics & Sharing links */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-white/5 pt-4">
                  {/* Gated analytics dashboard stats */}
                  <div className="flex items-center gap-4 text-xs text-neutral-400">
                    {user?.plan === 'pro' ? (
                      <>
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-neutral-500" />
                          <strong className="text-white">{selectedSnippet.views}</strong> views
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Copy className="w-4 h-4 text-neutral-500" />
                          <strong className="text-white">{selectedSnippet.copies}</strong> copies
                        </span>
                      </>
                    ) : (
                      <button 
                        onClick={handleUpgrade}
                        className="flex items-center gap-1.5 text-[10px] text-indigo-400 hover:text-indigo-300 font-bold tracking-wide uppercase"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Unlock view/copy analytics with Pro
                      </button>
                    )}
                  </div>

                  {selectedSnippet.is_public === 1 && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-neutral-500 font-mono hidden sm:inline">
                        /s/{selectedSnippet.id}
                      </span>
                      <button
                        onClick={() => handleCopyLink(selectedSnippet.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/10 hover:border-indigo-500/20 text-indigo-400 hover:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-3.5 h-3.5" />
                            <span>Share Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="glass rounded-2xl border border-white/5 p-12 text-center text-neutral-500 text-xs flex flex-col items-center justify-center h-full min-h-[400px]">
                <Terminal className="w-10 h-10 text-neutral-700 mb-4" />
                <p className="font-semibold text-neutral-400 text-sm mb-1.5">No Snippet Selected</p>
                <p className="max-w-xs leading-relaxed text-neutral-500">Select a snippet from the list to view its code, copy tags, share links, and inspect analytics.</p>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* CREATE & EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass w-full max-w-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden text-left flex flex-col animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {formMode === 'create' ? 'Create New Snippet' : 'Edit Snippet'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
              {formError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs font-medium">
                  {formError}
                </div>
              )}

              {/* Title & Language */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Snippet Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JWT Token Generator"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-[#0d0d12] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Language</label>
                  <select
                    value={formLanguage}
                    onChange={(e) => setFormLanguage(e.target.value)}
                    className="w-full bg-[#0d0d12] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-neutral-300 focus:outline-none focus:border-indigo-500/50 uppercase font-mono"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Code Content */}
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Code Content</label>
                <textarea
                  required
                  rows={8}
                  placeholder="Paste your code or prompt text here..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full bg-[#050507] border border-white/5 rounded-xl p-4 text-xs font-mono text-neutral-300 placeholder-neutral-700 focus:outline-none focus:border-indigo-500/50 leading-relaxed"
                />
              </div>

              {/* Tags */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tags</label>
                  {user?.plan === 'free' && (
                    <span className="text-[9px] text-neutral-500 font-medium">Free limits: default tags only</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="comma separated, e.g. javascript, react, sql"
                  value={formTagsText}
                  onChange={(e) => setFormTagsText(e.target.value)}
                  className="w-full bg-[#0d0d12] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500/50"
                />
                {user?.plan === 'free' && (
                  <p className="text-[10px] text-neutral-500 mt-1 pl-1">
                    Allowed: <span className="font-mono">{DEFAULT_TAGS.join(', ')}</span>. Upgrade to Pro for custom tags!
                  </p>
                )}
              </div>

              {/* Visiblity settings */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    {formIsPublic ? (
                      <>
                        <Globe className="w-4 h-4 text-emerald-400" />
                        <span>Public Snippet</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-purple-400" />
                        <span>Private Snippet</span>
                      </>
                    )}
                  </h4>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    {formIsPublic 
                      ? 'Anyone with the link can view. Generates views and copies statistics.' 
                      : 'Only visible to you. Shielded from public access.'}
                  </p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={!formIsPublic}
                    onChange={(e) => {
                      if (user?.plan === 'free') {
                        // Prevent private toggle
                        alert('Private snippets are only available on the Pro plan. Upgrade to unlock!');
                        return;
                      }
                      setFormIsPublic(!e.target.checked);
                    }}
                    className={`w-4 h-4 rounded border-white/10 text-indigo-500 bg-[#0d0d12] cursor-pointer ${
                      user?.plan === 'free' ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                  />
                  <label className="text-[10px] font-bold text-neutral-400 ml-1.5 uppercase select-none cursor-pointer">
                    Private
                  </label>
                </div>
              </div>

              {/* Modal footer submit */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-neutral-400 hover:text-white text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 text-white text-xs font-bold transition-all flex items-center gap-1"
                >
                  {formSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Snippet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STRIPE SIMULATION CHECKOUT OVERLAY */}
      {isSimulationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass w-full max-w-3xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-200 min-h-[450px]">
            
            {/* Left side: Invoice Billing Details */}
            <div className="md:w-1/2 bg-[#09090d] p-8 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center gap-2 text-neutral-400 mb-6">
                  <Terminal className="w-5 h-5 text-indigo-400" />
                  <span className="font-bold text-xs tracking-wide uppercase">SnippetForge checkout</span>
                </div>

                <div className="text-xs text-indigo-400 font-semibold uppercase tracking-widest mb-1.5">Subscribe to</div>
                <h3 className="text-2xl font-extrabold text-white mb-2">Pro Developer Plan</h3>
                
                <div className="flex items-baseline gap-1.5 mb-8">
                  <span className="text-4xl font-extrabold text-white">$9.00</span>
                  <span className="text-neutral-400 text-sm font-medium">per month</span>
                </div>

                <div className="space-y-3.5 text-xs text-neutral-300">
                  <div className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400" />
                    <span>Unlimited snippets vault storage</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400" />
                    <span>Encryption and Private toggles</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400" />
                    <span>Customizable tagging categorization</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-neutral-500 flex items-center gap-1.5 mt-8 border-t border-white/5 pt-4">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                <span>Simulated Sandbox Webhook Payment Gateway.</span>
              </div>
            </div>

            {/* Right side: Payment form */}
            <div className="md:w-1/2 p-8 flex flex-col justify-between text-left bg-[#0c0c12]">
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1">
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  <span>Card Information</span>
                </span>
                <button
                  onClick={() => setIsSimulationOpen(false)}
                  className="p-1 rounded bg-white/5 text-neutral-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSimulatePayment} className="space-y-4 flex-1">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Card Number</label>
                  <input
                    type="text"
                    required
                    value={simCardNumber}
                    onChange={(e) => setSimCardNumber(e.target.value)}
                    className="w-full bg-[#060609] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Expiration</label>
                    <input
                      type="text"
                      required
                      value={simCardExpiry}
                      onChange={(e) => setSimCardExpiry(e.target.value)}
                      className="w-full bg-[#060609] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">CVC</label>
                    <input
                      type="text"
                      required
                      value={simCardCvc}
                      onChange={(e) => setSimCardCvc(e.target.value)}
                      className="w-full bg-[#060609] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Doe"
                    className="w-full bg-[#060609] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-neutral-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={simLoading}
                  className="w-full py-3.5 rounded-xl bg-[#6366f1] hover:bg-[#5053e3] text-white font-bold text-xs mt-6 transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {simLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying Card...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Simulate Pay $9.00</span>
                    </>
                  )}
                </button>
              </form>

              <div className="text-[9px] text-neutral-500 text-center mt-6">
                Pressing pay will send a simulated <code>checkout.session.completed</code> Stripe webhook payload to the backend, upgrading your account status.
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
