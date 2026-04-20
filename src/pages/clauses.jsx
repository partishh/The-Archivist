import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from '../components/ui';
import { Link, useNavigate } from 'react-router-dom';

const STATUS_MAP = {
  'Initiated':      { color: 'text-(--tertiary)/40', icon: 'radio_button_unchecked', label: 'Not Started' },
  'In Progress':    { color: 'text-blue-800',         icon: 'pending',                label: 'In Progress' },
  'Needs Revision': { color: 'text-amber-700',        icon: 'history_edu',            label: 'Revision'    },
  'Completed':      { color: 'text-(--primary)',      icon: 'verified',               label: 'Completed'   },
};

export default function Clauses() {
  const navigate = useNavigate();
  const { subjects, addTopic, deleteTopic, toggleTopicStatus } = useArchive();
  const [newTitle, setNewTitle] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [deletingKey, setDeletingKey] = useState(null); // "subjectId-topicIndex"

  const allClauses = subjects.flatMap(subject =>
    (subject.topics || []).map((topic, index) => ({
      ...topic,
      subjectTitle: subject.title,
      subjectId: String(subject.id),
      topicIndex: index,
      status: topic.status || 'Initiated',
    }))
  );

  const handleFormalize = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !selectedSubjectId) return;
    addTopic(selectedSubjectId, newTitle);
    setNewTitle('');
    setSelectedSubjectId('');
    setIsDropdownOpen(false);
  };

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Clauses</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="ballot" className="text-[9rem] text-(--primary)/25 rotate-6" />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Regulatory Framework</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">Clauses</h1>
          <p className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-4">
            "Order is the shape of freedom."
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-2">
        <div className="lg:col-span-2 space-y-6">

          {/* Section header */}
          <div className="flex justify-between items-center border-b-2 border-(--line) pb-4 px-1">
            <span className="text-[11px] uppercase tracking-[0.2em] text-(--tertiary) font-black font-['Space_Grotesk']">All Clauses</span>
            <span className="text-[10px] text-(--primary) font-bold uppercase tracking-widest font-['Space_Grotesk']">{allClauses.length} Recorded</span>
          </div>

          {/* Clause list */}
          <div className="flex flex-col gap-2">
            <AnimatePresence mode="popLayout">
              {allClauses.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="py-12 text-center text-(--tertiary)/30 font-['Newsreader'] italic text-lg">
                  No clauses yet. Add one below.
                </motion.div>
              )}
              {allClauses.map((clause) => {
                const state = STATUS_MAP[clause.status];
                const key = `${clause.subjectId}-${clause.topicIndex}`;
                const isDeleting = deletingKey === key;

                return (
                  <motion.div layout key={key}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.97, filter: 'blur(4px)' }}
                    className="group relative">

                    {/* Delete confirm overlay */}
                    <AnimatePresence>
                      {isDeleting && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="absolute inset-0 z-20 bg-(--neutral)/95 rounded-2xl flex items-center justify-center gap-3 px-4">
                          <span className="text-sm font-['Newsreader'] text-(--tertiary)">Remove this clause?</span>
                          <button onClick={() => setDeletingKey(null)}
                            className="px-3 py-1.5 rounded-lg border border-(--line) text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                            Cancel
                          </button>
                          <button onClick={() => { deleteTopic(clause.subjectId, clause.topicIndex); setDeletingKey(null); }}
                            className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] hover:bg-red-600 transition-colors">
                            Remove
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div
                      onClick={() => navigate(`/studies/${clause.subjectId}/clause/${clause.topicIndex}`)}
                      className="bg-(--line)/10 border border-(--line)/40 p-4 rounded-2xl flex justify-between items-center hover:bg-(--line)/20 transition-all cursor-pointer">

                      <div className="flex items-center gap-4">
                        {/* Status toggle */}
                        <button
                          onClick={e => { e.stopPropagation(); toggleTopicStatus(clause.subjectId, clause.topicIndex); }}
                          className={`w-9 h-9 rounded-xl bg-(--neutral) border border-(--line) flex items-center justify-center shrink-0 hover:scale-110 active:scale-90 transition-all ${state.color}`}>
                          <Icon name={state.icon} />
                        </button>

                        <div>
                          <span className="text-[9px] uppercase tracking-widest text-(--primary) font-black font-['Space_Grotesk']">
                            {clause.subjectTitle}
                          </span>
                          <p className={`font-['Newsreader'] text-xl mt-0.5 ${clause.status === 'Completed' ? 'text-(--tertiary)/30 line-through' : 'text-(--tertiary) font-medium'}`}>
                            {clause.name}
                          </p>
                          <span className={`text-[8px] uppercase tracking-[0.2em] font-black font-['Space_Grotesk'] ${state.color}`}>{state.label}</span>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={e => { e.stopPropagation(); setDeletingKey(key); }}
                        className="opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors">
                        <Icon name="delete" className="text-sm text-red-700 group-hover:text-white" />
                        <span className="text-[8px] font-black uppercase tracking-tight text-red-700 hover:text-white font-['Space_Grotesk']">Remove</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Add clause form */}
          <form onSubmit={handleFormalize}
            className="mt-6 p-7 bg-(--neutral) border border-(--line) rounded-[2rem] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-(--primary) opacity-50 rounded-l-[2rem]" />

            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Subject dropdown */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.4em] text-(--primary) font-black font-['Space_Grotesk'] flex items-center gap-1.5">
                    <Icon name="folder_open" className="text-sm" /> Study
                  </label>
                  <div className="relative">
                    <div onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full bg-(--line)/10 border-b-2 border-(--line) px-3 py-2.5 cursor-pointer rounded-t-xl text-lg font-['Newsreader'] text-(--tertiary) flex justify-between items-center hover:bg-(--line)/20 transition-all">
                      {subjects.find(s => String(s.id) === String(selectedSubjectId))?.title || 'Select study'}
                      <Icon name="expand_more" className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </div>
                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="absolute z-50 w-full bg-(--neutral) border border-(--line) rounded-b-xl shadow-xl max-h-48 overflow-y-auto">
                          {subjects.map(s => (
                            <div key={s.id} onClick={() => { setSelectedSubjectId(s.id); setIsDropdownOpen(false); }}
                              className="px-4 py-3 text-base font-['Newsreader'] hover:bg-(--primary) hover:text-(--neutral) cursor-pointer border-b border-(--line)/10 last:border-none transition-colors">
                              {s.title}
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Clause title */}
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.4em] text-(--primary) font-black font-['Space_Grotesk'] flex items-center gap-1.5">
                    <Icon name="edit_note" className="text-sm" /> Clause Title
                  </label>
                  <input required value={newTitle} onChange={e => setNewTitle(e.target.value)}
                    placeholder="Enter new clause..."
                    className="w-full bg-transparent border-b-2 border-(--line) py-2.5 text-xl font-['Newsreader'] focus:outline-none focus:border-(--primary) transition-all text-(--tertiary) placeholder:text-(--tertiary)/25" />
                </div>
              </div>

              <div className="flex justify-end">
                <button className="flex items-center gap-3 bg-(--tertiary) text-(--neutral) pl-2 pr-5 py-1.5 rounded-full hover:scale-105 active:scale-95 transition-all group">
                  <div className="w-8 h-8 rounded-full bg-(--primary) flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
                    <Icon name="add" />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.3em] font-black font-['Space_Grotesk']">Add Clause</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <aside>
          <div className="p-8 bg-(--line)/5 border border-(--line)/40 rounded-[2.5rem] relative overflow-hidden sticky top-8">
            <Icon name="ballot" className="text-7xl text-(--primary)/10 absolute -top-4 -right-4" />
            <h5 className="text-[10px] uppercase tracking-[0.4em] font-black text-(--tertiary)/50 mb-6 font-['Space_Grotesk'] relative z-10">How it works</h5>
            <p className="text-base leading-relaxed text-(--tertiary)/60 italic font-['Newsreader'] relative z-10">
              "Clauses are the individual topics within a Study. Add labours to a clause to track your work and advance its progress."
            </p>
            <div className="mt-8 pt-6 border-t border-(--line)/30 space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-(--tertiary)/50">
                <Icon name="touch_app" className="text-sm text-(--primary)/50" /> Click status icon to cycle
              </div>
              <div className="flex items-center gap-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-(--tertiary)/50">
                <Icon name="open_in_new" className="text-sm text-(--primary)/50" /> Click row to open clause
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}