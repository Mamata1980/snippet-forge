'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Terminal, 
  Copy, 
  Check, 
  Globe, 
  Lock, 
  ArrowRight, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';

interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
  is_public: number;
  created_at: string;
  tags: string[];
}

export default function PublicSnippetPage({ params }: { params: { id: string } }) {
  const snippetId = params.id;
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSnippet = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/snippets/public?id=${snippetId}`);
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch snippet');
        }

        setSnippet(data.snippet);
      } catch (err: any) {
        setError(err.message || 'Snippet not found or private');
      } finally {
        setLoading(false);
      }
    };

    if (snippetId) {
      fetchSnippet();
    }
  }, [snippetId]);

  const handleCopyCode = async () => {
    if (!snippet) return;

    try {
      await navigator.clipboard.writeText(snippet.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);

      // Increment copies count via POST request
      await fetch('/api/snippets/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: snippet.id }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08080a]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <span className="text-sm text-neutral-400 font-medium">Loading snippet...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#08080a] relative">
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="w-full max-w-md z-10 text-center">
          <Link href="/" className="inline-flex items-center gap-2 group mb-8">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform-300">
              <Terminal className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Snippet<span className="text-indigo-400">Forge</span>
            </span>
          </Link>

          <div className="glass p-8 rounded-2xl border border-white/5 shadow-xl text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Access Denied</h3>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6">
              {error === 'Snippet is private' 
                ? 'This snippet is private and can only be viewed by its owner.' 
                : 'The snippet you are looking for does not exist or has been deleted.'}
            </p>
            <Link 
              href="/"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-xs transition-all-300 block hover:brightness-110"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-[#08080a]">
      {/* Background glow */}
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header navbar */}
      <nav className="border-b border-white/5 bg-[#08080a]/60 backdrop-blur-md py-4 px-6 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform-300">
              <Terminal className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Snippet<span className="text-indigo-400">Forge</span>
            </span>
          </Link>

          <Link 
            href="/auth?signup=true"
            className="px-4 py-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
          >
            <span>Create Your Library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Main Workspace content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col justify-center">
        {snippet && (
          <div className="glass rounded-2xl border border-white/5 p-6 md:p-8 flex flex-col text-left">
            
            {/* Meta header info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/5">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="px-2.5 py-0.5 bg-neutral-900 border border-white/5 rounded text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                    {snippet.language}
                  </span>
                  <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 rounded text-[10px] font-semibold flex items-center gap-0.5 uppercase tracking-wider">
                    <Globe className="w-3 h-3" /> Shared Publicly
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">{snippet.title}</h1>
                <p className="text-neutral-500 text-xs mt-1.5">
                  Published on {new Date(snippet.created_at).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {snippet.tags.map((tag) => (
                  <span 
                    key={tag} 
                    className="px-2 py-0.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-indigo-300 font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Code Block Container */}
            <div className="relative rounded-2xl border border-white/5 overflow-hidden bg-[#050507] mb-8 flex-1 min-h-[300px] flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-[#08080c] text-xs text-neutral-500 font-mono">
                <span>source code</span>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 hover:text-white transition-colors font-semibold"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-5 font-mono text-xs md:text-sm overflow-auto text-neutral-300 flex-1 leading-relaxed bg-[#050507]">
                <code>{snippet.content}</code>
              </pre>
            </div>

            {/* Bottom Call to Action */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-500/5 to-purple-500/5 border border-indigo-500/10 text-center">
              <h4 className="text-sm font-bold text-white mb-1.5 flex items-center justify-center gap-1.5">
                <Terminal className="w-4.5 h-4.5 text-indigo-400" />
                <span>Want to build your own snippet repository?</span>
              </h4>
              <p className="text-neutral-400 text-xs max-w-md mx-auto mb-4 leading-relaxed">
                SnippetForge is the fastest way to organize, search, and securely share code snippets and AI prompts. Get started for free today.
              </p>
              <Link 
                href="/auth?signup=true"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-500/10 active:scale-95"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 bg-[#07070a] text-center text-neutral-500 text-[10px] mt-12">
        <div>
          &copy; {new Date().getFullYear()} SnippetForge. Powered by Advanced Agentic Coding.
        </div>
      </footer>
    </div>
  );
}
