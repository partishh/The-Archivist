import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import { Icon } from './ui';

const PRIORITY_MAP = {
  'High':   { dot: 'bg-red-400',    label: 'HIGH'   },
  'Medium': { dot: 'bg-yellow-400', label: 'MEDIUM' },
  'Low':    { dot: 'bg-green-400',  label: 'LOW'    },
};

const STATUS_OPTIONS = ['In Progress', 'Completed', 'Needs Revision'];

const STATUS_STYLE = {
  'In Progress':    'text-blue-800 bg-blue-50 border-blue-200',
  'Completed':      'text-(--primary) bg-[#d9e4d1] border-green-200',
  'Needs Revision': 'text-amber-700 bg-amber-50 border-amber-200',
};

function LabourCard({ id, title, priority, studyName, status, deadline, subjectId, topicIndex }) {
  const navigate = useNavigate();
  const { toggleLabourStatus, subjects, deleteLabour } = useArchive();
  const [isOpen, setIsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const priorityInfo = PRIORITY_MAP[priority] || PRIORITY_MAP['Medium'];
  const subject = subjects.find(s => String(s.id) === String(subjectId));
  const subjectIcon = subject?.icon || 'auto_stories';

  const handleStatusChange = (newStatus) => {
    const currentIndex = STATUS_OPTIONS.indexOf(status);
    const newIndex = STATUS_OPTIONS.indexOf(newStatus);
    const steps = (newIndex - currentIndex + STATUS_OPTIONS.length) % STATUS_OPTIONS.length;
    for (let i = 0; i < steps; i++) setTimeout(() => toggleLabourStatus(id), i * 50);
  };

  return (
    <motion.div
      onClick={() => !confirmDelete && !isOpen && navigate(`/studies/${subjectId}/clause/${topicIndex}`)}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="bg-(--line)/10 border border-(--line) rounded-[2.5rem] p-7 pb-6 flex flex-col gap-5 cursor-pointer hover:bg-(--line)/20 transition-colors relative overflow-hidden group"
    >
      {/* Inline delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.stopPropagation()}
            className="absolute inset-0 bg-(--neutral)/95 z-30 flex flex-col items-center justify-center gap-4 rounded-[2.5rem] p-8">
            <Icon name="delete_forever" className="text-red-500 text-4xl" />
            <p className="text-sm font-['Newsreader'] text-(--tertiary) text-center">Delete this labour?</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(false)}
                className="px-5 py-2 rounded-xl border border-(--line) text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:bg-(--line)/30 transition-colors">
                Cancel
              </button>
              <button onClick={() => deleteLabour(id)}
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
        aria-label="Delete">
        <Icon name="delete" className="text-sm" />
      </button>

      {/* Icon Corner */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-(--line) rounded-bl-[2rem] flex items-center justify-center border-l border-b border-(--line)/40 text-(--primary)">
        <Icon name={subjectIcon} className="text-3xl" />
      </div>

      {/* Priority */}
      <div className="flex items-center gap-2 mt-1">
        <div className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dot}`} />
        <span className="text-[8px] uppercase tracking-[0.2em] text-(--tertiary)/50 font-bold font-['Space_Grotesk']">{priorityInfo.label} Priority</span>
      </div>

      {/* Title */}
      <div className="max-w-[75%]">
        <h2 className="text-2xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight leading-snug line-clamp-3">{title}</h2>
      </div>

      {/* Study Context */}
      <div className="bg-(--neutral)/40 border border-(--line)/20 rounded-2xl p-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-['Newsreader'] text-(--tertiary)/70 truncate">{studyName}</span>
          <span className="text-[7px] uppercase tracking-[0.15em] text-(--tertiary)/40 font-bold font-['Space_Grotesk'] shrink-0 ml-2">Study</span>
        </div>
      </div>

      {/* Status Selector */}
      <div className="mt-auto relative" onClick={e => e.stopPropagation()}>
        <button onClick={() => setIsOpen(!isOpen)}
          className={`w-full py-3 rounded-xl border flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.3em] font-bold font-['Space_Grotesk'] transition-all ${STATUS_STYLE[status] || 'border-(--line)/60 text-(--tertiary)'}`}>
          {status}
          <Icon name="expand_more" className={`text-base transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="absolute bottom-full left-0 right-0 mb-2 bg-(--neutral) border border-(--line) rounded-xl overflow-hidden z-50 shadow-lg">
              {STATUS_OPTIONS.map(opt => (
                <button key={opt} onClick={() => { handleStatusChange(opt); setIsOpen(false); }}
                  className={`w-full px-4 py-3 text-[9px] uppercase tracking-[0.2em] font-bold transition-colors text-left font-['Space_Grotesk'] ${
                    status === opt ? 'bg-(--primary) text-(--neutral)' : 'text-(--tertiary) hover:bg-(--line)/20'
                  }`}>
                  {opt}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center mt-3 text-[10px] font-['Space_Grotesk'] font-bold text-(--tertiary)/25 uppercase tracking-[0.2em]">
          Deadline: {deadline}
        </p>
      </div>
    </motion.div>
  );
}

export default LabourCard;