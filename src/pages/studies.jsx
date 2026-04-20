import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useArchive } from '../context/archivecontext';
import StudyCard from '../components/studycard';
import NewStudyModal from '../components/newstudymodal';
import { Icon } from '../components/ui';

const QUOTES = [
  "The roots of education are bitter, but the fruit is sweet.",
  "He who is a searcher of majesty shall be overwhelmed by glory.",
  "In the silence of the scriptorium, the mind finds its compass.",
  "Knowledge is the only wealth that grows when shared.",
  "Truth is the daughter of time, not of authority.",
  "An unexamined life is a journey through shadows.",
  "Patience is the companion of wisdom.",
  "Doubt is the beginning of all wisdom.",
];

export default function Studies() {
  const { subjects, addSubject } = useArchive();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [quote, setQuote] = useState('');

  useEffect(() => {
    const update = () => setQuote(QUOTES[new Date().getHours() % QUOTES.length]);
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, []);

  const categories = ['All', ...new Set(subjects.map(s => s.category).filter(Boolean))];
  const filtered = filter === 'All' ? subjects : subjects.filter(s => s.category === filter);

  return (
    <div className="flex flex-col max-w-7xl mx-auto space-y-8 pb-20">
      <nav className="breadcrumb-nav">
        <Link to="/scriptorium" className="breadcrumb-link">Scriptorium</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Studies</span>
      </nav>

      {/* Header — same structure as every other page */}
      <header className="relative bg-(--line)/15 border border-(--line) rounded-[3.5rem] overflow-hidden min-h-[200px] flex items-center">
        <div className="absolute top-0 right-0 w-[28%] h-full bg-(--line)/40 rounded-bl-[8rem] border-l border-b border-(--line)/50 flex items-center justify-center z-0">
          <Icon name="menu_book" className="text-[9rem] text-(--primary)/25 rotate-6" />
        </div>
        <div className="relative z-10 p-12 pr-[32%]">
          <span className="text-[11px] uppercase tracking-[0.5em] text-(--tertiary)/50 font-black font-['Space_Grotesk']">Curriculum Cabinet</span>
          <h1 className="text-6xl font-['Newsreader'] text-(--tertiary) font-medium tracking-tight mt-3 leading-none">Studies</h1>
          <motion.p key={quote} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="text-[15px] font-['Newsreader'] italic text-(--tertiary)/50 mt-4">"{quote}"</motion.p>
        </div>
      </header>

      {/* Filter + Add row */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-(--line)/30 p-1.5 rounded-2xl border border-(--line) relative">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`relative px-5 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black font-['Space_Grotesk'] transition-colors duration-300 z-10 ${
                filter === cat ? 'text-(--neutral)' : 'text-(--tertiary)/60 hover:text-(--tertiary)'
              }`}>
              {filter === cat && (
                <motion.div layoutId="filter-pill-studies"
                  className="absolute inset-0 bg-(--primary) rounded-xl -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              {cat}
            </button>
          ))}
        </div>

        <button onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-3 bg-(--tertiary) text-(--neutral) pl-2 pr-5 py-1.5 rounded-full hover:scale-105 active:scale-95 transition-all group">
          <div className="w-8 h-8 rounded-full bg-(--primary) flex items-center justify-center group-hover:rotate-90 transition-transform duration-500">
            <Icon name="add" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.3em] font-black font-['Space_Grotesk']">New Study</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
        <AnimatePresence mode="popLayout">
          {filtered.map(study => (
            <motion.div key={study.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <StudyCard {...study} />
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="col-span-3 py-20 text-center">
            <Icon name="search_off" className="text-(--tertiary)/20 text-5xl mx-auto mb-4" />
            <p className="font-['Newsreader'] text-xl text-(--tertiary)/40 italic">No studies in this category.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <NewStudyModal
          onSubmit={s => { addSubject(s); setIsModalOpen(false); }}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}