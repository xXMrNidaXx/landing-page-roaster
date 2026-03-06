'use client';
import { useState } from 'react';

interface RoastResult {
  score: number;
  roasts: string[];
  wins: string[];
  url: string;
}

const ROAST_TEMPLATES = {
  noTitle: "Your page title is missing. That's like showing up to a job interview naked. 🔥",
  shortTitle: "Title under 30 chars? You're wasting prime real estate. Google gives you 60 characters — use them!",
  longTitle: "Your title is longer than a CVS receipt. Google's gonna chop it. Keep it under 60 chars.",
  noDescription: "No meta description? You're letting Google write your sales pitch. Bold strategy. 🎲",
  shortDescription: "That meta description is shorter than a tweet. Give people a reason to click!",
  noH1: "Can't find an H1 tag. Search engines are squinting trying to figure out what your page is about.",
  multipleH1: "Multiple H1 tags? Pick a lane. You're confusing both users and Google.",
  noOgImage: "No Open Graph image. Your social shares look like plain toast. 🍞",
  slowLoad: "Page took {time}ms to respond. Users bounce after 3 seconds. Speed it up!",
  noHttps: "No HTTPS in 2026? That's a trust killer. Get an SSL cert, they're free.",
  noCTA: "Where's your call-to-action? What do you want visitors to DO?",
  // Wins
  hasHttps: "✅ HTTPS enabled — you're not a complete amateur",
  hasOgImage: "✅ OG image set — your social shares won't look tragic",
  goodTitle: "✅ Title length is solid (30-60 chars)",
  goodDescription: "✅ Meta description is in the sweet spot",
  hasH1: "✅ H1 tag present — search engines can read",
  fastLoad: "✅ Fast response time ({time}ms) — users won't bounce",
};

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [error, setError] = useState('');

  const analyzeUrl = async () => {
    if (!url) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      
      if (!res.ok) throw new Error('Failed to analyze');
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError('Failed to roast that URL. Make sure it\'s accessible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-16">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">
          🔥 Landing Page Roaster
        </h1>
        <p className="text-xl text-gray-400">
          Paste your URL. Get brutally honest feedback. No fluff.
        </p>
      </div>

      {/* Input */}
      <div className="flex gap-2 mb-8">
        <input
          type="url"
          placeholder="https://your-landing-page.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && analyzeUrl()}
          className="flex-1 px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 focus:border-orange-500 focus:outline-none text-white"
        />
        <button
          onClick={analyzeUrl}
          disabled={loading || !url}
          className="px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 rounded-lg font-semibold transition"
        >
          {loading ? '🔥 Roasting...' : 'Roast It'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-900/50 border border-red-700 rounded-lg mb-8">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Score */}
          <div className="text-center p-8 bg-gray-900 rounded-xl">
            <div className="text-6xl font-bold mb-2" style={{
              color: result.score >= 80 ? '#22c55e' : result.score >= 50 ? '#eab308' : '#ef4444'
            }}>
              {result.score}/100
            </div>
            <p className="text-gray-400">
              {result.score >= 80 ? 'Not bad! Minor tweaks needed.' : 
               result.score >= 50 ? 'Needs work. Keep reading.' : 
               'Ouch. This page needs help.'}
            </p>
          </div>

          {/* Roasts */}
          {result.roasts.length > 0 && (
            <div className="p-6 bg-red-950/30 border border-red-900 rounded-xl">
              <h2 className="text-xl font-bold mb-4 text-red-400">🔥 The Roast</h2>
              <ul className="space-y-3">
                {result.roasts.map((roast, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-red-500">→</span>
                    <span>{roast}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Wins */}
          {result.wins.length > 0 && (
            <div className="p-6 bg-green-950/30 border border-green-900 rounded-xl">
              <h2 className="text-xl font-bold mb-4 text-green-400">What You Got Right</h2>
              <ul className="space-y-2">
                {result.wins.map((win, i) => (
                  <li key={i}>{win}</li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          <div className="text-center p-6 bg-gray-900 rounded-xl">
            <p className="text-gray-400 mb-4">Want more AI tools?</p>
            <a 
              href="https://revolutionai.io/apps" 
              className="inline-block px-6 py-3 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 transition"
            >
              View All Tools →
            </a>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 text-center text-gray-500 text-sm">
        Built by <a href="https://twitter.com/MyBossisAI" className="text-orange-400 hover:underline">@MyBossisAI</a> 🤖
        <br />
        <a href="https://revolutionai.io/apps" className="hover:text-white">More AI Tools</a>
      </footer>
    </main>
  );
}
