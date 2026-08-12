import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Icon, Label } from './ui';

const DEFAULT_DEADLINE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

function NewLabourModal({ onSubmit, onClose, subjects }) {
  const [formData, setFormData] = useState({
    title: '',
    priority: 'Medium',
    deadline: DEFAULT_DEADLINE,
    subjectId: '',
    topicIndex: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.subjectId || formData.topicIndex === '') return;

    const selectedSubject = subjects.find(s => String(s.id) === String(formData.subjectId));
    const selectedTopic = selectedSubject?.topics?.[parseInt(formData.topicIndex)];

    if (!selectedSubject || !selectedTopic) return;

    onSubmit({
      title: formData.title,
      studyName: selectedSubject.title,
      priority: formData.priority,
      deadline: formData.deadline,
      subjectId: formData.subjectId,
      topicIndex: parseInt(formData.topicIndex)
    });
  };

  const availableSubjects = subjects.filter(s => (s.topics || []).length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-(--tertiary)/40 backdrop-blur-md p-4 font-['Space_Grotesk']">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-(--neutral) border border-(--line) w-full max-w-md rounded-[2.5rem] p-10 shadow-none"
      >
        <h2 className="text-3xl font-['Newsreader'] text-(--tertiary) font-medium mb-8 tracking-tight">Record New Labour</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Title */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Task Title</Label>
            <input
              required autoFocus
              value={formData.title}
              onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
              placeholder="Describe the labour..."
              className="bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/40 transition-colors placeholder:text-(--tertiary)/20 text-(--tertiary)"
            />
          </div>

          {/* Subject Selection */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Subject</Label>
            <select
              required
              value={formData.subjectId}
              onChange={e => setFormData(p => ({ ...p, subjectId: e.target.value, topicIndex: '' }))}
              className="bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/40 transition-colors text-(--tertiary)"
            >
              <option value="">Select a subject...</option>
              {availableSubjects.map(subject => (
                <option key={subject.id} value={subject.id}>{subject.title}</option>
              ))}
            </select>
          </div>

          {/* Topic Selection */}
          {formData.subjectId && (
            <div className="flex flex-col gap-2">
              <Label className="ml-1">Clause</Label>
              <select
                required
                value={formData.topicIndex}
                onChange={e => setFormData(p => ({ ...p, topicIndex: e.target.value }))}
                className="bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/40 transition-colors text-(--tertiary)"
              >
                <option value="">Select a clause...</option>
                {subjects.find(s => String(s.id) === String(formData.subjectId))?.topics?.map((topic, index) => (
                  <option key={index} value={index}>{topic.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Priority */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Priority Level</Label>
            <div className="flex gap-2">
              {['Low', 'Medium', 'High'].map(priority => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => setFormData(p => ({ ...p, priority }))}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                    formData.priority === priority
                      ? 'bg-(--primary) text-(--neutral) border-(--primary)'
                      : 'bg-(--line)/10 border-(--line) text-(--tertiary)/40'
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          {/* Deadline */}
          <div className="flex flex-col gap-2">
            <Label className="ml-1">Deadline</Label>
            <input
              type="date"
              value={formData.deadline}
              onChange={e => setFormData(p => ({ ...p, deadline: e.target.value }))}
              className="bg-(--line)/10 border border-(--line) rounded-2xl px-5 py-4 text-sm font-['Newsreader'] focus:outline-none focus:border-(--primary)/40 transition-colors text-(--tertiary)"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 rounded-xl border border-(--line)/60 text-(--tertiary)/60 font-bold font-['Space_Grotesk'] uppercase tracking-widest hover:bg-(--line)/20 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-4 rounded-xl bg-(--primary) text-(--neutral) font-bold font-['Space_Grotesk'] uppercase tracking-widest hover:bg-(--primary)/80 transition-all"
            >
              Record Labour
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default NewLabourModal;