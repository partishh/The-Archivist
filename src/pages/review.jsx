import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from '../components/ui';

const REVISION_MS = 14 * 24 * 60 * 60 * 1000;

function daysAgo(ts) {
  if (!ts) return null;
  const d = Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24));
  if (d === 0) return 'Today';
  if (d === 1) return '1 day ago';
  return `${d} days ago`;
}

function daysUntilRevision(completedAt) {
  if (!completedAt) return null;
  const remaining = Math.ceil((completedAt + REVISION_MS - Date.now()) / (1000 * 60 * 60 * 24));
  return Math.max(0, remaining);
}

const TAB_ITEMS = ['Due for Revision', 'Completed', 'In Progress', 'All Clauses'];

export default function Review() {
  const navigate = useNavigate();
  const { subjects, labours, dismissRevision } = useArchive();
  const [tab, setTab] = useState('Due for Revision');
  const [dismissingKey, setDismissingKey] = useState(null);

  // Flatten all clauses with context
  const allClauses = subjects.flatMap(s =>
    (s.topics || []).map((t, i) => ({
      ...t,
      subjectTitle: s.title,
      subjectIcon: s.icon,
      subjectId: String(s.id),
      topicIdx: i,
      labourCount: labours.filter(l => String(l.subjectId) === String(s.id) && l.topicIndex === i).length,
    }))
  );

  const dueForRevision  = allClauses.filter(t => t.status === 'Needs Revision');
  const completed       = allClauses.filter(t => t.status === 'Completed');
  const inProgress      = allClauses.filter(t => t.status === 'In Progress');

  const displayList =
    tab === 'Due for Revision' ? dueForRevision :
    tab === 'Completed'        ? completed :
    tab === 'In Progress'      ? inProgress :
    allClauses;

  // Stats
  const revisionLabours = labours.filter(l => l.status === 'Needs Revision');
  const totalClauses    = allClauses.length;
  const masteredCount   = completed.length;
  const revisionCount   = dueForRevision.length;

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Review</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="event_note" className="text-(--primary)/25 rotate-6" style={{ fontSize: 144 }} />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Spaced Repetition</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">Review</h1>
          <p className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-4">
            "Knowledge retained is knowledge revisited."
          </p>
        </div>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Due for Revision', value: revisionCount, icon: 'history_edu', urgent: revisionCount > 0 },
          { label: 'Mastered',         value: masteredCount,  icon: 'verified',    urgent: false },
          { label: 'Total Clauses',    value: totalClauses,   icon: 'ballot',      urgent: false },
        ].map(({ label, value, icon, urgent }) => (
          <div key={label} className={`rounded-3xl p-6 flex flex-col gap-2 border ${
            urgent ? 'bg-amber-50 border-amber-200' : 'bg-(--line)/10 border-(--line)/40'
          }`}>
            <Icon name={icon} className={urgent ? 'text-amber-600' : 'text-(--primary)/50'} />
            <span className={`text-4xl font-['Newsreader'] font-medium leading-none ${urgent ? 'text-amber-700' : 'text-(--tertiary)'}`}>
              {value}
            </span>
            <span className={`text-[9px] uppercase tracking-[0.25em] font-bold font-['Space_Grotesk'] ${urgent ? 'text-amber-600' : 'text-(--tertiary)/50'}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Revision labours alert */}
      {revisionLabours.length > 0 && (
        <div className="flex items-start gap-4 p-5 bg-amber-50 border border-amber-200 rounded-2xl">
          <Icon name="warning" className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-['Newsreader'] text-(--tertiary) font-medium">
              {revisionLabours.length} labour{revisionLabours.length !== 1 ? 's' : ''} manually flagged for revision
            </p>
            <p className="text-[9px] uppercase tracking-widest text-amber-600 font-bold font-['Space_Grotesk'] mt-1">
              {revisionLabours.map(l => l.title).join(' · ')}
            </p>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-(--line)/30 p-1.5 rounded-2xl border border-(--line) relative">
          {TAB_ITEMS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] transition-colors duration-300 z-10 ${
                tab === t ? 'text-(--neutral)' : 'text-(--tertiary)/60 hover:text-(--tertiary)'
              }`}>
              {tab === t && (
                <motion.div layoutId="review-tab"
                  className={`absolute inset-0 rounded-xl -z-10 ${t === 'Due for Revision' ? 'bg-amber-600' : 'bg-(--primary)'}`}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              {t}
              {t === 'Due for Revision' && revisionCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-600 text-white text-[8px] font-black">
                  {revisionCount}
                </span>
              )}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-(--primary) font-bold uppercase tracking-widest font-['Space_Grotesk']">
          {displayList.length} clauses
        </span>
      </div>

      {/* Clause list */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {displayList.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="py-16 text-center">
              <Icon name="check_circle" className="text-(--tertiary)/20 mx-auto mb-4" style={{ fontSize: 48 }} />
              <p className="font-['Newsreader'] italic text-(--tertiary)/40 text-lg">
                {tab === 'Due for Revision' ? "Nothing due for revision — great work." : "Nothing here yet."}
              </p>
            </motion.div>
          )}

          {displayList.map(clause => {
            const key = `${clause.subjectId}-${clause.topicIdx}`;
            const isDismissing = dismissingKey === key;
            const isDue = clause.status === 'Needs Revision';
            const daysLeft = daysUntilRevision(clause.completedAt);
            const completedAgoStr = daysAgo(clause.completedAt);

            return (
              <motion.div key={key} layout
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="group relative">

                {/* Dismiss confirm */}
                <AnimatePresence>
                  {isDismissing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 bg-(--neutral)/95 rounded-2xl flex items-center justify-center gap-3 px-4">
                      <span className="text-sm font-['Newsreader'] text-(--tertiary)">Mark as reviewed — resets 14-day timer.</span>
                      <button onClick={() => setDismissingKey(null)}
                        className="px-3 py-1.5 rounded-lg border border-(--line) text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                        Cancel
                      </button>
                      <button onClick={() => { dismissRevision(clause.subjectId, clause.topicIdx); setDismissingKey(null); }}
                        className="px-3 py-1.5 rounded-lg bg-(--primary) text-(--neutral) text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] hover:opacity-80 transition-colors">
                        Reviewed
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div
                  onClick={() => navigate(`/studies/${clause.subjectId}/clause/${clause.topicIdx}`)}
                  className={`p-4 rounded-2xl border flex items-center gap-4 cursor-pointer transition-all hover:scale-[1.005] ${
                    isDue
                      ? 'bg-amber-50 border-amber-200 hover:bg-amber-100'
                      : 'bg-(--line)/10 border-(--line)/40 hover:bg-(--line)/20'
                  }`}>

                  {/* Subject icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    isDue ? 'bg-amber-100 border-amber-200 text-amber-600' : 'bg-(--line)/30 border-(--line)/40 text-(--primary)'
                  }`}>
                    <Icon name={clause.subjectIcon} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--primary)/70">
                        {clause.subjectTitle}
                      </span>
                      {isDue && (
                        <span className="text-[8px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                          Due for revision
                        </span>
                      )}
                    </div>
                    <p className="font-['Newsreader'] text-lg text-(--tertiary) font-medium mt-0.5">{clause.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[8px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">
                        {clause.labourCount} labour{clause.labourCount !== 1 ? 's' : ''}
                      </span>
                      {completedAgoStr && (
                        <>
                          <span className="text-(--tertiary)/20 text-xs">·</span>
                          <span className="text-[8px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">
                            Completed {completedAgoStr}
                          </span>
                        </>
                      )}
                      {daysLeft !== null && !isDue && (
                        <>
                          <span className="text-(--tertiary)/20 text-xs">·</span>
                          <span className="text-[8px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">
                            Revision in {daysLeft}d
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Progress */}
                  {clause.progress > 0 && (
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xl font-['Newsreader'] text-(--tertiary) font-medium">{clause.progress}%</span>
                      <div className="w-16 h-1 bg-(--line)/30 rounded-full overflow-hidden">
                        <div className="h-full bg-(--primary) rounded-full" style={{ width: `${clause.progress}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {isDue && (
                      <button
                        onClick={e => { e.stopPropagation(); setDismissingKey(key); }}
                        className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-(--primary)/10 border border-(--primary)/20 hover:bg-(--primary) hover:text-(--neutral) hover:border-(--primary) transition-all text-[8px] font-black uppercase tracking-widest font-['Space_Grotesk'] text-(--primary)">
                        <Icon name="done_all" className="text-sm" />
                        Reviewed
                      </button>
                    )}
                    <Icon name="chevron_right" className="text-(--tertiary)/20 group-hover:text-(--primary) transition-colors" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}