import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useArchive } from '../context/archivecontext';
import { Icon } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import LabourCard from '../components/labourcard';
import NewLabourModal from '../components/newlabourmodal';

const TABS = ['All', 'Pending', 'Completed', 'Revision', 'Overdue'];

export default function Labours() {
  const { labours, addLabour, subjects } = useArchive();
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);

  const handleAddLabour = (labourData) => {
    addLabour(labourData.subjectId, parseInt(labourData.topicIndex), labourData);
    setShowModal(false);
  };

  const filteredLabours =
    filter === 'All'      ? labours :
    filter === 'Pending'  ? labours.filter(l => l.status === 'In Progress') :
    filter === 'Completed'? labours.filter(l => l.status === 'Completed') :
    filter === 'Revision' ? labours.filter(l => l.status === 'Needs Revision') :
    /* Overdue */           labours.filter(l => {
      const d = new Date(l.deadline?.replace(/\./g, '-'));
      return !isNaN(d) && d < new Date() && l.status !== 'Completed';
    });

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Labours</span>
      </nav>

      {/* Header */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="assignment" className="text-[9rem] text-(--primary)/25 rotate-6" />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Task Management</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">Labours</h1>
          <p className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-4">
            "The forge of knowledge tempers the mind through disciplined labour."
          </p>
        </div>
      </header>

      {/* Filter + Add row */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-(--line)/30 p-1.5 rounded-2xl border border-(--line) relative">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setFilter(tab)}
              className={`relative px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] transition-colors duration-300 z-10 ${
                filter === tab ? 'text-(--neutral)' : 'text-(--tertiary)/60 hover:text-(--tertiary)'
              }`}>
              {filter === tab && (
                <motion.div layoutId="filter-pill-labours"
                  className="absolute inset-0 bg-(--primary) rounded-xl -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              {tab}
            </button>
          ))}
        </div>

        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-(--tertiary) text-(--neutral) pl-2 pr-5 py-1.5 rounded-full hover:scale-105 active:scale-95 transition-all group">
          <div className="w-8 h-8 rounded-full bg-(--primary) flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
            <Icon name="add" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.3em] font-black font-['Space_Grotesk']">New Labour</span>
        </button>
      </div>

      {/* Section header */}
      <div className="flex justify-between items-center border-b-2 border-(--line) pb-4 px-1">
        <span className="text-[11px] uppercase tracking-[0.2em] text-(--tertiary) font-black font-['Space_Grotesk']">{filter}</span>
        <span className="text-[10px] text-(--primary) font-bold uppercase tracking-widest font-['Space_Grotesk']">{filteredLabours.length} Recorded</span>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
        <AnimatePresence mode="popLayout">
          {filteredLabours.map(labour => (
            <motion.div layout key={labour.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}>
              <LabourCard {...labour} />
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredLabours.length === 0 && (
          <div className="col-span-3 py-16 text-center">
            <Icon name="check_circle" className="text-(--tertiary)/20 mx-auto mb-4" style={{ fontSize: 48 }} />
            <p className="font-['Newsreader'] text-xl text-(--tertiary)/40 italic">No labours in this category.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <NewLabourModal
            onSubmit={handleAddLabour}
            onClose={() => setShowModal(false)}
            subjects={subjects}
          />
        )}
      </AnimatePresence>
    </div>
  );
}