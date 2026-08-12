import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useArchive } from '../context/archivecontext';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../components/ui';

const STATUS_MAP = {
  'Initiated':      { color: 'text-(--tertiary)/40', icon: 'radio_button_unchecked', label: 'Not Started' },
  'In Progress':    { color: 'text-blue-800',         icon: 'pending',                label: 'In Progress' },
  'Needs Revision': { color: 'text-amber-700',        icon: 'history_edu',            label: 'Revision'    },
  'Completed':      { color: 'text-(--primary)',      icon: 'verified',               label: 'Completed'   },
};

export default function SubjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { subjects, addTopic, deleteTopic } = useArchive();
  const subject = subjects.find(s => String(s.id) === String(id));
  const [topicInput, setTopicInput] = useState('');
  const [deletingIdx, setDeletingIdx] = useState(null);

  if (!subject) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-(--tertiary)">
      <Icon name="search_off" className="opacity-20 mb-6" style={{ fontSize: 64 }} />
      <h2 className="text-4xl font-['Newsreader'] mb-4">Record Missing</h2>
      <button onClick={() => navigate('/studies')}
        className="px-8 py-3 bg-(--line) rounded-xl text-[10px] font-black tracking-[0.2em] uppercase">
        Return to Archives
      </button>
    </div>
  );

  return (
    <div className="flex flex-col space-y-8 mx-auto max-w-7xl pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <Link to="/studies" className="breadcrumb-link">Studies</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{subject.title}</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[260px] flex items-center">
        <div className="absolute top-0 right-0 w-[30%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center overflow-hidden z-0">
          <Icon name={subject.icon} className="text-(--primary)/35 select-none rotate-12" style={{ fontSize: 160 }} />
        </div>
        <div className="relative z-10 w-full p-12 pr-[35%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">
            Study · {subject.category || 'General'}
          </span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) leading-none mt-3 tracking-tight">
            {subject.title}
          </h1>
          <div className="flex items-center gap-4 mt-5">
            <span className="text-2xl font-['Newsreader'] text-(--tertiary) font-medium">{subject.progress}%</span>
            <div className="flex-1 max-w-xs h-1.5 bg-(--line)/40 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${subject.progress}%` }}
                className="h-full bg-(--primary) rounded-full"
                transition={{ duration: 1.2, ease: 'circOut' }} />
            </div>
            <span className="text-[9px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">Mastery</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-2">
        <div className="lg:col-span-2 space-y-6">

          {/* Section header */}
          <div className="flex justify-between items-center border-b-2 border-(--line) pb-4 px-1">
            <span className="text-[11px] uppercase tracking-[0.2em] text-(--tertiary) font-black font-['Space_Grotesk']">Clauses</span>
            <span className="text-[10px] text-(--primary) font-bold uppercase tracking-widest font-['Space_Grotesk']">{subject.topics?.length || 0} Recorded</span>
          </div>

          <div className="flex flex-col gap-2">
            <AnimatePresence mode="popLayout">
              {subject.topics?.length === 0 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="py-8 text-center font-['Newsreader'] italic text-(--tertiary)/40 text-lg">
                  No clauses yet. Add one below.
                </motion.p>
              )}

              {subject.topics?.map((topic, i) => {
                const state = STATUS_MAP[topic.status || 'Initiated'];
                return (
                  <motion.div layout key={i}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="group relative">

                    {/* Delete confirm overlay */}
                    <AnimatePresence>
                      {deletingIdx === i && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="absolute inset-0 z-20 bg-(--neutral)/95 rounded-2xl flex items-center justify-center gap-3 px-4">
                          <span className="text-sm font-['Newsreader'] text-(--tertiary)">Remove this clause?</span>
                          <button onClick={() => setDeletingIdx(null)}
                            className="px-3 py-1.5 rounded-lg border border-(--line) text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                            Cancel
                          </button>
                          <button onClick={() => { deleteTopic(id, i); setDeletingIdx(null); }}
                            className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] hover:bg-red-600 transition-colors">
                            Remove
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div onClick={() => navigate(`/studies/${id}/clause/${i}`)}
                      className="bg-(--line)/10 border border-(--line)/40 p-4 rounded-2xl flex justify-between items-center hover:bg-(--line)/20 transition-all cursor-pointer">

                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-(--neutral) border border-(--line) flex items-center justify-center shrink-0 shadow-sm ${state.color}`}>
                          <Icon name={state.icon} />
                        </div>
                        <div>
                          <p className={`font-['Newsreader'] text-xl ${topic.status === 'Completed' ? 'text-(--tertiary)/30 line-through' : 'text-(--tertiary) font-medium'}`}>
                            {topic.name}
                          </p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className={`text-[8px] uppercase tracking-[0.2em] font-black font-['Space_Grotesk'] ${state.color}`}>{state.label}</span>
                            {topic.progress > 0 && (
                              <>
                                <div className="w-16 h-1 bg-(--line)/30 rounded-full overflow-hidden">
                                  <motion.div initial={{ width: 0 }} animate={{ width: `${topic.progress}%` }} className="h-full bg-(--primary)" />
                                </div>
                                <span className="text-[8px] font-bold text-(--tertiary)/30 font-['Space_Grotesk']">{topic.progress}%</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-40 transition-opacity font-['Space_Grotesk']">Open</span>
                        <button
                          onClick={e => { e.stopPropagation(); setDeletingIdx(i); }}
                          className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                          aria-label="Remove clause">
                          <Icon name="delete" className="text-sm text-red-700" />
                        </button>
                        <Icon name="chevron_right" className="text-(--tertiary)/20 group-hover:text-(--primary) group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Add clause form */}
            <form onSubmit={e => { e.preventDefault(); if (topicInput.trim()) { addTopic(id, topicInput); setTopicInput(''); } }}
              className="mt-4 relative">
              <input value={topicInput} onChange={e => setTopicInput(e.target.value)}
                placeholder="Add new clause..."
                className="w-full bg-transparent border-b-2 border-(--line) px-2 py-5 text-[11px] uppercase tracking-[0.4em] focus:outline-none focus:border-(--primary) text-(--tertiary) placeholder:text-(--tertiary)/20 font-black font-['Space_Grotesk'] transition-colors" />
              <button className="absolute right-0 top-1/2 -translate-y-1/2 bg-(--primary) text-(--neutral) p-3 rounded-xl hover:scale-110 active:scale-95 transition-all group">
                <Icon name="add" className="group-hover:rotate-90 transition-transform" />
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <aside>
          <div className="p-8 bg-(--line)/5 border border-(--line)/40 rounded-[2.5rem] relative overflow-hidden sticky top-8">
            <Icon name="auto_stories" className="text-(--primary)/10 absolute -top-4 -right-4" style={{ fontSize: 80 }} />
            <h5 className="text-[10px] uppercase tracking-[0.4em] font-black text-(--tertiary)/50 mb-5 font-['Space_Grotesk'] relative z-10">About this Study</h5>
            <div className="space-y-4 relative z-10">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">Category</span>
                <p className="text-lg font-['Newsreader'] text-(--tertiary) mt-0.5">{subject.category || 'General'}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">Difficulty</span>
                <p className="text-lg font-['Newsreader'] text-(--tertiary) mt-0.5">{subject.difficulty || '—'}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">Clauses</span>
                <p className="text-lg font-['Newsreader'] text-(--tertiary) mt-0.5">{subject.topics?.length || 0}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-(--tertiary)/50 italic font-['Newsreader'] mt-6 pt-6 border-t border-(--line)/30">
              "Clause progress is automated — add labours to each clause to advance the mastery index."
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}