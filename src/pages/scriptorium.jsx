import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from '../components/ui';

const NAV_CARDS = [
  { label: 'Studies',  sub: 'Browse your curriculum',  icon: 'menu_book',  path: '/studies', accent: 'bg-[#e9e0cf]' },
  { label: 'Clauses',  sub: 'Manage all mandates',     icon: 'ballot',     path: '/clauses', accent: 'bg-[#d9e4d1]' },
  { label: 'Labours',  sub: 'Track active tasks',      icon: 'assignment', path: '/labours', accent: 'bg-[#e4d1d1]' },
  { label: 'Review',   sub: 'Revisit completed work',  icon: 'event_note', path: '/review',  accent: 'bg-[#d1dde4]' },
];

const QUOTES = [
  "The roots of education are bitter, but the fruit is sweet.",
  "In the silence of the scriptorium, the mind finds its compass.",
  "Truth is the daughter of time, not of authority.",
  "Every book is a conversation across the ages.",
];

export default function Scriptorium() {
  const { subjects, labours } = useArchive();

  const totalClauses     = subjects.reduce((n, s) => n + (s.topics?.length || 0), 0);
  const completedClauses = subjects.reduce((n, s) => n + (s.topics?.filter(t => t.status === 'Completed').length || 0), 0);
  const activeLabours    = labours.filter(l => l.status !== 'Completed').length;
  const overallProgress  = subjects.length
    ? Math.round(subjects.reduce((n, s) => n + (s.progress || 0), 0) / subjects.length)
    : 0;

  const quote = QUOTES[new Date().getHours() % QUOTES.length];
  const recentSubjects = [...subjects].slice(-3).reverse();

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-10 pb-20">

      {/* HERO */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[220px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="library_books" className="text-[9rem] text-(--primary)/25 rotate-6" />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Welcome Back</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">The Scriptorium</h1>
          <p className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-5 leading-relaxed">"{quote}"</p>
        </div>
      </header>

      {/* STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Studies',         value: subjects.length,       icon: 'menu_book'  },
          { label: 'Clauses',         value: totalClauses,          icon: 'ballot'     },
          { label: 'Active Labours',  value: activeLabours,         icon: 'assignment' },
          { label: 'Overall Mastery', value: `${overallProgress}%`, icon: 'insights'   },
        ].map(({ label, value, icon }) => (
          <div key={label} className="bg-(--line)/10 border border-(--line)/40 rounded-3xl p-6 flex flex-col gap-3">
            <Icon name={icon} className="text-(--primary)/50" />
            <span className="text-4xl font-['Newsreader'] text-(--tertiary) font-medium leading-none">{value}</span>
            <span className="text-[9px] uppercase tracking-[0.25em] text-(--tertiary)/50 font-bold font-['Space_Grotesk']">{label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* QUICK NAV */}
        <div className="lg:col-span-2 space-y-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-(--tertiary)/40 font-black font-['Space_Grotesk'] px-1">Navigate</span>
          <div className="grid grid-cols-2 gap-4">
            {NAV_CARDS.map(({ label, sub, icon, path, accent }) => (
              <motion.div key={label} whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                <Link to={path} className={`flex flex-col gap-4 p-7 ${accent} rounded-3xl border border-(--line)/30 hover:border-(--line) transition-all group`}>
                  <Icon name={icon} className="text-(--primary)" />
                  <div>
                    <p className="text-xl font-['Newsreader'] text-(--tertiary) font-medium">{label}</p>
                    <p className="text-[10px] uppercase tracking-widest text-(--tertiary)/50 font-bold font-['Space_Grotesk'] mt-1">{sub}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* RECENT STUDIES */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] uppercase tracking-[0.3em] text-(--tertiary)/40 font-black font-['Space_Grotesk']">Recent Studies</span>
            <Link to="/studies" className="text-[9px] uppercase tracking-widest text-(--primary) font-bold font-['Space_Grotesk'] hover:opacity-70 transition-opacity">View All</Link>
          </div>
          <div className="flex flex-col gap-3">
            {recentSubjects.length === 0 ? (
              <div className="p-6 bg-(--line)/10 border border-(--line)/30 rounded-2xl text-center">
                <p className="text-sm font-['Newsreader'] text-(--tertiary)/40 italic">No studies yet.</p>
                <Link to="/studies" className="text-[9px] uppercase tracking-widest text-(--primary) font-bold font-['Space_Grotesk'] mt-2 inline-block">Begin one →</Link>
              </div>
            ) : recentSubjects.map(s => (
              <Link key={s.id} to={`/studies/${s.id}`} className="flex items-center gap-4 p-4 bg-(--line)/10 border border-(--line)/30 rounded-2xl hover:bg-(--line)/20 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-(--line)/50 flex items-center justify-center shrink-0">
                  <Icon name={s.icon} className="text-(--primary)" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-['Newsreader'] text-(--tertiary) font-medium truncate">{s.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 bg-(--line)/40 rounded-full overflow-hidden">
                      <div className="h-full bg-(--primary) rounded-full" style={{ width: `${s.progress}%` }} />
                    </div>
                    <span className="text-[9px] font-bold text-(--tertiary)/40 font-['Space_Grotesk'] shrink-0">{s.progress}%</span>
                  </div>
                </div>
                <Icon name="chevron_right" className="text-(--tertiary)/20 group-hover:text-(--primary) transition-colors" />
              </Link>
            ))}
          </div>

          {totalClauses > 0 && (
            <div className="p-6 bg-(--line)/5 border border-(--line)/40 rounded-3xl space-y-3">
              <span className="text-[10px] uppercase tracking-[0.3em] text-(--tertiary)/40 font-black font-['Space_Grotesk']">Clause Progress</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-['Newsreader'] text-(--tertiary)">{completedClauses}</span>
                <span className="text-sm font-['Newsreader'] text-(--tertiary)/40">/ {totalClauses} complete</span>
              </div>
              <div className="w-full h-2 bg-(--line)/30 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${totalClauses ? Math.round(completedClauses / totalClauses * 100) : 0}%` }}
                  transition={{ duration: 1, ease: 'circOut' }}
                  className="h-full bg-(--primary) rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}