import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KNOWLEDGE_MAP } from '../data/knowledgemap';
import { Icon, Label, AnimatedPill } from './ui';

const DIFFICULTY_CONFIG = {
  Easy:   { activeBg: 'bg-[#d9e4d1]', activeText: 'text-[#4a5d3f]' },
  Medium: { activeBg: 'bg-[#e9e0cf]', activeText: 'text-[#7a6038]' },
  Hard:   { activeBg: 'bg-[#e4d1d1]', activeText: 'text-[#8a4a4a]' },
};

function NewStudyModal({ onSubmit, onClose }) {
  const [isAutoIcon, setIsAutoIcon] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ title: '', icon: '', category: '', difficulty: 'Medium' });

  const [suggestedIcon, setSuggestedIcon] = useState(null);

  useEffect(() => {
    if (!isAutoIcon || formData.title.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestedIcon(null);
      return;
    }
    const suggested = KNOWLEDGE_MAP.find(opt =>
      opt.keywords.some(kw => formData.title.toLowerCase().includes(kw))
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSuggestedIcon(suggested || null);
  }, [formData.title, isAutoIcon]);

  useEffect(() => {
    if (suggestedIcon && suggestedIcon.id !== formData.icon) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData(prev => ({ ...prev, icon: suggestedIcon.id, category: suggestedIcon.label }));
    }
  }, [suggestedIcon, formData.icon]);

  const handleIconClick = (opt) => {
    if (formData.icon === opt.id) {
      setIsAutoIcon(true);
      setFormData(prev => ({ ...prev, icon: '', category: '' }));
    } else {
      setIsAutoIcon(false);
      setFormData(prev => ({ ...prev, icon: opt.id, category: opt.label }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.icon) return;
    onSubmit({ ...formData, topics: [] });
  };

  const filtered = KNOWLEDGE_MAP.filter(item =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-(--tertiary)/40 backdrop-blur-md p-4 font-['Space_Grotesk']">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-(--neutral) border border-(--line) w-full max-w-md rounded-[2.5rem] p-10 shadow-none"
      >
        <h2 className="text-3xl font-['Newsreader'] text-(--tertiary) font-medium mb-8 tracking-tight">Initiate New Study</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* Title */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Title of Pursuit</Label>
            <input
              required autoFocus
              value={formData.title}
              onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
              placeholder="eg. Heisenberg uncertainty principle"
              className="bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/40 transition-colors placeholder:text-(--tertiary)/20 text-(--tertiary)"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between ml-1">
              <div className="flex items-center gap-3">
                <Label>Category</Label>
                <input
                  type="text" placeholder="Search..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none text-[8px] tracking-widest focus:outline-none text-(--primary) placeholder:text-(--tertiary)/20"
                />
              </div>
              <AnimatePresence>
                {isAutoIcon && formData.category && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 px-2 py-0.5 bg-(--primary)/5 rounded-full border border-(--primary)/10">
                    <div className="w-1 h-1 bg-(--primary) rounded-full animate-pulse" />
                    <span className="text-[6px] text-(--primary) uppercase tracking-[0.15em] font-bold">Mapped to {formData.category}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-(--line)/10 rounded-2xl p-1 border border-(--line)/30">
              <div className="grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-1 custom-scrollbar scroll-smooth">
                {filtered.map(opt => (
                  <button key={opt.id} type="button" onClick={() => handleIconClick(opt)}
                    className={`relative flex flex-col items-center justify-center py-4 rounded-xl transition-all duration-300 z-10 gap-1.5 ${
                      formData.icon === opt.id ? 'text-(--primary)' : 'text-(--tertiary)/30 hover:text-(--tertiary)'
                    }`}>
                    {formData.icon === opt.id && <AnimatedPill layoutId="icon-pill" className="bg-(--line)" />}
                    <Icon name={opt.id} className="text-[30px] text-(--primary)" />
                    <span className="text-[8px] uppercase tracking-tighter font-bold text-center leading-tight px-1">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Difficulty */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Depth of Study</Label>
            <div className="flex gap-1 p-1 bg-(--line)/10 rounded-2xl border border-(--line)/30 relative">
              {['Easy', 'Medium', 'Hard'].map(lvl => {
                const active = formData.difficulty === lvl;
                return (
                  <button key={lvl} type="button" onClick={() => setFormData(p => ({ ...p, difficulty: lvl }))}
                    className={`relative flex-1 py-3 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all duration-300 z-10 ${
                      active ? DIFFICULTY_CONFIG[lvl].activeText : 'text-(--tertiary)/30 hover:text-(--tertiary)'
                    }`}>
                    {active && <AnimatedPill layoutId="diff-pill" className={DIFFICULTY_CONFIG[lvl].activeBg} />}
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-2">
            <button type="button" onClick={onClose}
              className="group flex-1 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-(--tertiary)/40 hover:text-red-700 transition-all duration-300 flex items-center justify-center gap-2">
              <Icon name="close" className="text-sm opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all" />
              Discard
            </button>
            <button type="submit" disabled={!formData.icon}
              className={`flex-1 py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all active:scale-95 ${
                formData.icon ? 'bg-(--line) text-(--primary) hover:bg-(--primary) hover:text-(--neutral)' : 'bg-(--line)/20 text-(--tertiary)/20 cursor-not-allowed'
              }`}>
              Formalize
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default NewStudyModal;