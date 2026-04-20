import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, DifficultyDot } from './ui';
import { useArchive } from '../context/archivecontext';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_MAP = {
  'Initiated':      { color: 'text-(--tertiary)/40', icon: 'radio_button_unchecked', label: 'Not Started' },
  'In Progress':    { color: 'text-blue-800',         icon: 'pending',                label: 'In Progress' },
  'Needs Revision': { color: 'text-amber-700',        icon: 'history_edu',            label: 'Revision'    },
  'Completed':      { color: 'text-(--primary)',      icon: 'verified',               label: 'Done'        },
};

export default function StudyCard({ id, title, icon, progress, topics, difficulty }) {
  const navigate = useNavigate();
  const { deleteSubject } = useArchive();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="bg-(--line)/10 border border-(--line) rounded-[2.5rem] flex flex-col relative overflow-hidden group"
    >
      {/* Inline delete confirm overlay */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-(--neutral)/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-4 rounded-[2.5rem] p-8">
            <Icon name="delete_forever" className="text-red-500" style={{ fontSize: 40 }} />
            <p className="text-sm font-['Newsreader'] text-(--tertiary) text-center">
              Delete <strong>{title}</strong>?<br />
              <span className="text-(--tertiary)/50 text-xs">All clauses and labours will be removed.</span>
            </p>
            <div className="flex gap-3">
              <button onClick={e => { e.stopPropagation(); setConfirmDelete(false); }}
                className="px-5 py-2 rounded-xl border border-(--line) text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                Cancel
              </button>
              <button onClick={e => { e.stopPropagation(); deleteSubject(id); }}
                className="px-5 py-2 rounded-xl bg-red-500 text-white text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] hover:bg-red-600 transition-colors">
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete button */}
      <button onClick={e => { e.stopPropagation(); setConfirmDelete(true); }}
        className="absolute top-4 right-4 w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white z-20"
        aria-label="Delete study">
        <Icon name="delete" className="text-sm" />
      </button>

      {/* Icon corner */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-(--line) rounded-bl-[2rem] flex items-center justify-center border-l border-b border-(--line)/40 text-(--primary) z-10">
        <Icon name={icon} className="text-3xl" />
      </div>

      {/* Main card body — clickable to navigate */}
      <div className="p-7 pb-5 flex flex-col gap-4 cursor-pointer"
        onClick={() => !confirmDelete && navigate(`/studies/${id}`)}>

        {/* Difficulty */}
        <div className="flex items-center gap-2 mt-1">
          <DifficultyDot difficulty={difficulty} />
          <span className="text-[8px] uppercase tracking-[0.2em] text-(--tertiary)/50 font-bold font-['Space_Grotesk']">{difficulty}</span>
        </div>

        {/* Title */}
        <div className="max-w-[78%]">
          <h2 className="text-2xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight leading-snug">{title}</h2>
          <div className="w-full h-px bg-(--line) mt-3 relative overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }}
              className="absolute top-0 left-0 h-full bg-(--primary)" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-3xl font-['Newsreader'] text-(--tertiary) leading-none">{progress || 0}%</span>
            <span className="text-[8px] tracking-[0.3em] text-(--tertiary)/40 uppercase font-bold font-['Space_Grotesk']">Mastery</span>
          </div>
        </div>
      </div>

      {/* Clauses toggle section */}
      {topics?.length > 0 && (
        <div className="border-t border-(--line)/40 mx-4">
          {/* Toggle button */}
          <button
            onClick={() => setExpanded(v => !v)}
            className="w-full flex items-center justify-between px-3 py-3 text-[9px] uppercase tracking-[0.25em] font-black font-['Space_Grotesk'] text-(--tertiary)/50 hover:text-(--tertiary) transition-colors">
            <span>{topics.length} Clause{topics.length !== 1 ? 's' : ''}</span>
            <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <Icon name="expand_more" className="text-base" />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="clauses"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden">
                <div className="pb-4 flex flex-col gap-1.5">
                  {topics.map((topic, i) => {
                    const state = STATUS_MAP[topic.status || 'Initiated'];
                    return (
                      <div key={i}
                        onClick={() => navigate(`/studies/${id}/clause/${i}`)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer hover:bg-(--line)/30 transition-colors ${state.color}`}>
                        <Icon name={state.icon} className="text-base shrink-0" />
                        <span className="text-sm font-['Newsreader'] text-(--tertiary) flex-1 truncate">{topic.name}</span>
                        {topic.progress > 0 && (
                          <span className="text-[8px] font-bold font-['Space_Grotesk'] text-(--tertiary)/40 shrink-0">{topic.progress}%</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* CTA */}
      <div className="px-4 pb-4 mt-auto pt-2">
        <button
          onClick={() => navigate(`/studies/${id}`)}
          className="w-full py-3 rounded-xl border border-(--line)/60 flex items-center justify-center gap-3 text-[9px] uppercase tracking-[0.3em] text-(--tertiary)/60 font-bold font-['Space_Grotesk'] hover:bg-(--primary) hover:text-(--neutral) hover:border-(--primary) transition-all">
          Open Study
          <Icon name="arrow_right_alt" className="text-base" />
        </button>
      </div>
    </motion.div>
  );
}