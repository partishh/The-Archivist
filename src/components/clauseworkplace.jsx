import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from './ui';

const PRIORITY_DOT = { High: 'bg-red-400', Medium: 'bg-yellow-400', Low: 'bg-green-400' };
const STATUS_STYLE = {
  'In Progress':    'text-blue-800 bg-blue-50 border-blue-200',
  'Completed':      'text-(--primary) bg-[#d9e4d1] border-green-200',
  'Needs Revision': 'text-amber-700 bg-amber-50 border-amber-200',
};

export default function ClauseWorkplace() {
  const { id: subjectId, topicIndex } = useParams();
  const { subjects, addLabour, labours, toggleLabourStatus, deleteLabour } = useArchive();

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [autoRevision, setAutoRevision] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const subject = subjects.find(s => String(s.id) === String(subjectId));
  const clause = subject?.topics[parseInt(topicIndex)];

  const localLabours = labours.filter(l =>
    String(l.subjectId) === String(subjectId) &&
    parseInt(l.topicIndex) === parseInt(topicIndex)
  );

  const handleLogLabour = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addLabour(subjectId, parseInt(topicIndex), {
      title, studyName: subject.title, priority, autoRevision,
      deadline: new Date().toLocaleDateString('ja-JP').replace(/\//g, '.'),
    });
    setTitle('');
  };

  if (!clause) return (
    <div className="p-20 text-center font-['Newsreader'] italic text-(--tertiary)/40 text-xl">
      Accessing Archive...
    </div>
  );

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <Link to="/studies" className="breadcrumb-link">Studies</Link>
        <span className="breadcrumb-separator">/</span>
        <Link to={`/studies/${subjectId}`} className="breadcrumb-link">{subject.title}</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{clause.name}</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="history_edu" className="text-(--primary)/25 rotate-6" style={{ fontSize: 144 }} />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Clause Workplace</span>
          <h1 className="text-5xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-snug">{clause.name}</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-2">

        {/* Add Labour form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleLogLabour}
            className="p-7 bg-(--neutral) border border-(--line) rounded-[2.5rem] relative overflow-hidden sticky top-8">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-(--primary) opacity-50 rounded-l-[2.5rem]" />

            <div className="space-y-7">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.4em] text-(--primary) font-black font-['Space_Grotesk'] flex items-center gap-1.5">
                  <Icon name="edit_note" className="text-sm" /> Task
                </label>
                <textarea required value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="Describe this labour..."
                  className="w-full bg-transparent border-b-2 border-(--line) py-2 text-xl font-['Newsreader'] focus:outline-none focus:border-(--primary) transition-all min-h-[100px] resize-none text-(--tertiary) placeholder:text-(--tertiary)/25" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.4em] text-(--primary) font-black font-['Space_Grotesk'] flex items-center gap-1.5">
                  <Icon name="low_priority" className="text-sm" /> Priority
                </label>
                <div className="flex gap-2">
                  {['Low', 'Medium', 'High'].map(p => (
                    <button key={p} type="button" onClick={() => setPriority(p)}
                      className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                        priority === p ? 'bg-(--primary) text-(--neutral) border-(--primary)' : 'bg-(--line)/10 border-(--line) text-(--tertiary)/40'
                      }`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setAutoRevision(!autoRevision)}>
                  <div className={`w-9 h-5 rounded-full transition-all flex items-center px-0.5 ${autoRevision ? 'bg-(--primary)' : 'bg-(--line)'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full transition-all shadow-sm ${autoRevision ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-(--tertiary)/50 font-['Space_Grotesk']">Auto-Revision</span>
                </div>

                <button className="flex items-center gap-3 bg-(--tertiary) text-(--neutral) pl-2 pr-4 py-1.5 rounded-full hover:scale-105 active:scale-95 transition-all group">
                  <div className="w-7 h-7 rounded-full bg-(--primary) flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
                    <Icon name="add" className="text-sm" />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.3em] font-black font-['Space_Grotesk']">Add Labour</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Labour list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center border-b-2 border-(--line) pb-4 px-1">
            <span className="text-[11px] uppercase tracking-[0.2em] font-black font-['Space_Grotesk'] text-(--tertiary)">Labours</span>
            <span className="text-[10px] font-bold text-(--primary) font-['Space_Grotesk'] uppercase tracking-widest">{localLabours.length} Recorded</span>
          </div>

          {localLabours.length === 0 && (
            <p className="py-10 text-center font-['Newsreader'] italic text-(--tertiary)/40 text-lg">
              No labours yet. Add one to begin tracking progress.
            </p>
          )}

          <div className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {localLabours.map(labour => (
                <motion.div layout key={labour.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="group relative">

                  {/* Delete confirm overlay */}
                  <AnimatePresence>
                    {deletingId === labour.id && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 z-20 bg-(--neutral)/95 rounded-2xl flex items-center justify-center gap-3 px-4">
                        <span className="text-sm font-['Newsreader'] text-(--tertiary)">Remove this labour?</span>
                        <button onClick={() => setDeletingId(null)}
                          className="px-3 py-1.5 rounded-lg border border-(--line) text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                          Cancel
                        </button>
                        <button onClick={() => { deleteLabour(labour.id); setDeletingId(null); }}
                          className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[9px] uppercase tracking-widest font-black font-['Space_Grotesk'] hover:bg-red-600 transition-colors">
                          Remove
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="bg-(--line)/10 border border-(--line)/40 p-4 rounded-2xl flex items-center gap-4 hover:bg-(--line)/20 transition-colors">
                    {/* Priority dot */}
                    <div className={`w-2 h-2 rounded-full shrink-0 ${PRIORITY_DOT[labour.priority] || 'bg-(--line)'}`} />

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className={`font-['Newsreader'] text-lg text-(--tertiary) font-medium truncate ${labour.status === 'Completed' ? 'line-through opacity-40' : ''}`}>
                        {labour.title}
                      </p>
                      <span className="text-[8px] uppercase tracking-widest text-(--tertiary)/40 font-bold font-['Space_Grotesk']">
                        {labour.priority} Priority · Due {labour.deadline}
                      </span>
                    </div>

                    {/* Status pill — click to cycle */}
                    <button onClick={() => toggleLabourStatus(labour.id)}
                      className={`shrink-0 px-3 py-1.5 rounded-xl border text-[9px] uppercase tracking-[0.2em] font-bold font-['Space_Grotesk'] transition-all hover:scale-105 ${STATUS_STYLE[labour.status] || 'border-(--line)/60 text-(--tertiary)'}`}>
                      {labour.status}
                    </button>

                    {/* Delete */}
                    <button onClick={() => setDeletingId(labour.id)}
                      className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shrink-0"
                      aria-label="Remove labour">
                      <Icon name="delete" className="text-sm text-red-700" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}