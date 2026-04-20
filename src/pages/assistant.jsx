import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from '../components/ui';

// ─── Gemini API ──────────────────────────────────────────────────────────────
// Set your Gemini API key in .env as VITE_GEMINI_API_KEY
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const MODELS = [
  'gemini-2.5-flash',
];

async function askGemini(prompt, attempt = 0, modelIdx = 0) {
  if (!GEMINI_KEY) throw new Error('NO_KEY');
  const model = MODELS[0];
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
      }),
    }
  );
  // Try next model on 404
  // if (res.status === 404 && modelIdx < MODELS.length - 1) {
  //   return askGemini(prompt, attempt, modelIdx + 1);
  // }
  // if (res.status === 429) {
  //   if (attempt < 2) {
  //     await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
  //     return askGemini(prompt, attempt + 1, modelIdx);
  //   }
  //   throw new Error('RATE_LIMIT');
  // }
  if (!res.ok) throw new Error('API_ERROR');
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response.';
}

// ─── Quick-action cards ───────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { id: 'focus',    icon: 'my_location',   label: 'What to focus on',    color: 'bg-[#e9e0cf]' },
  { id: 'revision', icon: 'history_edu',   label: 'Revision tips',       color: 'bg-[#e4d1d1]' },
  { id: 'plan',     icon: 'calendar_today',label: 'Study plan for today', color: 'bg-[#d9e4d1]' },
  { id: 'explain',  icon: 'auto_stories',  label: 'Explain a topic',     color: 'bg-[#d1dde4]' },
];

function buildContext(subjects, labours) {
  const revisionTopics = subjects.flatMap(s =>
    (s.topics || []).filter(t => t.status === 'Needs Revision').map(t => `${t.name} (${s.title})`)
  );
  const inProgress = subjects.filter(s => s.progress > 0 && s.progress < 100);
  const completedCount = subjects.reduce((n, s) => n + (s.topics || []).filter(t => t.status === 'Completed').length, 0);
  const totalTopics    = subjects.reduce((n, s) => n + (s.topics || []).length, 0);
  const revisionLabours = labours.filter(l => l.status === 'Needs Revision').map(l => l.title);

  return `
The student's archive:
- Studies: ${subjects.map(s => `${s.title} (${s.progress}% mastery, ${s.topics?.length || 0} clauses)`).join(', ')}
- Clauses completed: ${completedCount}/${totalTopics}
- Topics needing revision: ${revisionTopics.length > 0 ? revisionTopics.join(', ') : 'none'}
- Labours flagged for revision: ${revisionLabours.length > 0 ? revisionLabours.join(', ') : 'none'}
- Studies in progress: ${inProgress.map(s => s.title).join(', ') || 'none'}
`.trim();
}

function buildPrompt(actionId, context, customQuestion) {
  const base = `You are a concise academic advisor for a student using a study tracking app. ${context}\n\n`;
  switch (actionId) {
    case 'focus':
      return base + 'In 2-3 sentences, tell the student what they should focus on today based on their data. Be direct and specific.';
    case 'revision':
      return base + 'Give 2-3 specific, actionable revision tips based on their overdue topics. If nothing is overdue, suggest proactive review habits.';
    case 'plan':
      return base + 'Write a brief, practical study plan for today (3-4 bullet points) based on their current progress and revision needs.';
    case 'explain':
      return base + `The student wants help understanding: "${customQuestion}". Explain it clearly in 3-4 sentences as it relates to their studies.`;
    case 'ask':
      return base + `The student asks: "${customQuestion}". Answer helpfully and concisely in 2-4 sentences, referencing their study data where relevant.`;
    default:
      return base + customQuestion;
  }
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Assistant() {
  const navigate = useNavigate();
  const { subjects, labours } = useArchive();

  const [activeAction, setActiveAction] = useState(null);
  const [customInput, setCustomInput]   = useState('');
  const [result, setResult]             = useState(null);   // { actionId, text }
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);
  const hasKey = !!GEMINI_KEY;

  const context = buildContext(subjects, labours);

  // Derived data for the at-a-glance panel
  const revisionTopics = subjects.flatMap(s =>
    (s.topics || [])
      .map((t, i) => ({ ...t, subjectId: s.id, topicIdx: i, subjectTitle: s.title, subjectIcon: s.icon }))
      .filter(t => t.status === 'Needs Revision')
  );
  const overallProgress = subjects.length
    ? Math.round(subjects.reduce((n, s) => n + (s.progress || 0), 0) / subjects.length)
    : 0;
  const activeLabours = labours.filter(l => l.status === 'In Progress').length;

  async function run(actionId, question) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const prompt = buildPrompt(actionId, context, question);
      const text = await askGemini(prompt);
      setResult({ actionId, text });
    } catch (e) {
      if (e.message === 'NO_KEY') {
        setError('no_key');
      } else if (e.message === 'RATE_LIMIT') {
        setError('rate_limit');
      } else {
        setError('api_error');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleQuickAction(id) {
    if (id === 'explain' || id === 'ask') {
      setActiveAction(id);
      setResult(null);
    } else {
      setActiveAction(id);
      setResult(null);
      run(id, '');
    }
  }

  function handleAsk(e) {
    e.preventDefault();
    if (!customInput.trim()) return;
    run(activeAction || 'ask', customInput);
  }

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Assistant</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="smart_toy" className="text-(--primary)/25 rotate-6" style={{ fontSize: 144 }} />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Powered by Gemini</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">Archive Assistant</h1>
          <p className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-4">
            "Your personal academic advisor."
          </p>
        </div>
      </header>

      {/* No API key warning */}
      {!hasKey && (
        <div className="flex items-start gap-4 p-5 bg-amber-50 border border-amber-200 rounded-2xl">
          <Icon name="key" className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-['Newsreader'] text-(--tertiary) font-medium">Gemini API key not configured</p>
            <p className="text-[11px] text-amber-700 font-['Space_Grotesk'] mt-1 leading-relaxed">
              Add <code className="bg-amber-100 px-1 rounded">VITE_GEMINI_API_KEY=your_key</code> to your <code className="bg-amber-100 px-1 rounded">.env</code> file and restart the dev server.
              Get a free key at <a href="https://aistudio.google.com" target="_blank" rel="noreferrer" className="underline">aistudio.google.com</a>.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left: quick actions + ask */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick action cards */}
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] text-(--tertiary)/40 font-black font-['Space_Grotesk'] px-1">Quick Actions</span>
            <div className="grid grid-cols-2 gap-3 mt-3">
              {QUICK_ACTIONS.map(({ id, icon, label, color }) => (
                <motion.button key={id}
                  whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickAction(id)}
                  disabled={!hasKey || loading}
                  className={`flex items-center gap-4 p-5 ${color} rounded-2xl border border-(--line)/30 hover:border-(--line) transition-all text-left disabled:opacity-40 disabled:cursor-not-allowed ${
                    activeAction === id ? 'ring-2 ring-(--primary)/40 border-(--primary)/30' : ''
                  }`}>
                  <div className="w-10 h-10 rounded-xl bg-(--neutral)/60 flex items-center justify-center shrink-0">
                    <Icon name={icon} className="text-(--primary)" />
                  </div>
                  <span className="text-sm font-['Newsreader'] text-(--tertiary) font-medium">{label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Custom question input */}
          <form onSubmit={handleAsk} className="relative">
            <input
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              placeholder="Ask anything about your studies..."
              disabled={!hasKey || loading}
              className="w-full bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 pr-14 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/50 transition-colors placeholder:text-(--tertiary)/25 text-(--tertiary) disabled:opacity-40"
            />
            <button type="submit" disabled={!hasKey || loading || !customInput.trim()}
              onClick={() => setActiveAction('ask')}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-(--primary) text-(--neutral) rounded-xl flex items-center justify-center hover:opacity-80 active:scale-95 transition-all disabled:opacity-30">
              <Icon name="send" className="text-sm" />
            </button>
          </form>

          {/* Result area */}
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 p-6 bg-(--line)/10 border border-(--line)/40 rounded-2xl">
                <div className="flex gap-1">
                  {[0,1,2].map(i => (
                    <motion.div key={i} className="w-2 h-2 bg-(--primary) rounded-full"
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                </div>
                <span className="text-sm font-['Newsreader'] text-(--tertiary)/50 italic">Consulting the archive...</span>
              </motion.div>
            )}

            {error === 'no_key' && (
              <motion.div key="nokey" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="p-6 bg-amber-50 border border-amber-200 rounded-2xl">
                <p className="text-sm font-['Newsreader'] text-(--tertiary)">Please add your Gemini API key first (see warning above).</p>
              </motion.div>
            )}

            {error === 'rate_limit' && (
              <motion.div key="ratelimit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="p-6 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                <Icon name="timer" className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-['Newsreader'] text-(--tertiary) font-medium">Rate limited — wait a moment and try again.</p>
                  <p className="text-[11px] text-amber-700 font-['Space_Grotesk'] mt-1">The free Gemini tier allows ~15 requests/minute.</p>
                </div>
              </motion.div>
            )}

            {error === 'api_error' && (
              <motion.div key="apierr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="p-6 bg-red-50 border border-red-200 rounded-2xl">
                <p className="text-sm font-['Newsreader'] text-(--tertiary)">Something went wrong with the Gemini API. Check your key and try again.</p>
              </motion.div>
            )}

            {result && !loading && (
              <motion.div key="result" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="p-7 bg-(--neutral) border border-(--line) rounded-[2rem] relative">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-(--primary) opacity-50 rounded-l-[2rem]" />
                <div className="flex items-center gap-2 mb-4">
                  <Icon name="smart_toy" className="text-(--primary)/60 text-sm" />
                  <span className="text-[9px] uppercase tracking-[0.3em] font-black font-['Space_Grotesk'] text-(--primary)/60">Gemini</span>
                </div>
                <p className="font-['Newsreader'] text-[17px] text-(--tertiary) leading-relaxed whitespace-pre-wrap">{result.text}</p>
                <button onClick={() => { setResult(null); setActiveAction(null); setCustomInput(''); }}
                  className="mt-5 text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/40 hover:text-(--tertiary) transition-colors flex items-center gap-1.5">
                  <Icon name="refresh" className="text-sm" /> Ask again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: at-a-glance sidebar */}
        <aside className="space-y-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-(--tertiary)/40 font-black font-['Space_Grotesk'] px-1">At a Glance</span>

          {/* Stats */}
          <div className="p-6 bg-(--line)/10 border border-(--line)/40 rounded-3xl space-y-5">
            {[
              { label: 'Overall Mastery', value: `${overallProgress}%`, icon: 'insights' },
              { label: 'Studies',         value: subjects.length,       icon: 'menu_book' },
              { label: 'Active Labours',  value: activeLabours,         icon: 'assignment' },
            ].map(({ label, value, icon }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon name={icon} className="text-(--primary)/50 shrink-0" />
                <div>
                  <p className="text-xl font-['Newsreader'] text-(--tertiary) font-medium leading-none">{value}</p>
                  <p className="text-[8px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk'] mt-0.5">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Revision due */}
          <div className={`p-5 rounded-3xl border space-y-3 ${revisionTopics.length > 0 ? 'bg-amber-50 border-amber-200' : 'bg-(--line)/5 border-(--line)/30'}`}>
            <div className="flex items-center gap-2">
              <Icon name="history_edu" className={revisionTopics.length > 0 ? 'text-amber-600' : 'text-(--tertiary)/30'} />
              <span className={`text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] ${revisionTopics.length > 0 ? 'text-amber-600' : 'text-(--tertiary)/40'}`}>
                Due for Revision
              </span>
            </div>
            {revisionTopics.length === 0 ? (
              <p className="text-sm font-['Newsreader'] italic text-(--tertiary)/40">Nothing overdue.</p>
            ) : (
              <div className="space-y-2">
                {revisionTopics.slice(0, 4).map((t, i) => (
                  <button key={i}
                    onClick={() => navigate(`/studies/${t.subjectId}/clause/${t.topicIdx}`)}
                    className="w-full flex items-center gap-2 text-left hover:opacity-70 transition-opacity">
                    <Icon name={t.subjectIcon} className="text-amber-600 text-sm shrink-0" />
                    <span className="text-sm font-['Newsreader'] text-(--tertiary) truncate">{t.name}</span>
                  </button>
                ))}
                {revisionTopics.length > 4 && (
                  <Link to="/review" className="text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-amber-600 hover:opacity-70">
                    +{revisionTopics.length - 4} more →
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Studies progress */}
          {subjects.length > 0 && (
            <div className="p-5 bg-(--line)/5 border border-(--line)/30 rounded-3xl space-y-3">
              <span className="text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/40">Studies</span>
              {subjects.map(s => (
                <button key={s.id} onClick={() => navigate(`/studies/${s.id}`)}
                  className="w-full flex items-center gap-3 hover:opacity-70 transition-opacity">
                  <Icon name={s.icon} className="text-(--primary)/60 shrink-0 text-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-['Newsreader'] text-(--tertiary) font-medium truncate">{s.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex-1 h-1 bg-(--line)/30 rounded-full overflow-hidden">
                        <div className="h-full bg-(--primary) rounded-full" style={{ width: `${s.progress}%` }} />
                      </div>
                      <span className="text-[8px] font-bold text-(--tertiary)/30 font-['Space_Grotesk'] shrink-0">{s.progress}%</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}