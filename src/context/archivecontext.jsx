import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './authcontext';
import { supabase } from '../supabase';

const ArchiveContext = createContext();

const REVISION_AFTER_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const DEFAULT_SUBJECTS = [
  { id: '1', title: 'Philosophy 101', icon: 'auto_stories', category: 'Humanities', difficulty: 'Advanced', topics: [], progress: 0 },
  { id: '2', title: 'Data Structures', icon: 'terminal', category: 'STEM', difficulty: 'Expert', topics: [], progress: 0 },
];

function readLocalArchive(userId) {
  try {
    const stored = JSON.parse(localStorage.getItem(`archivist_archive_${userId}`) || 'null');
    if (!stored) return null;
    return {
      subjects: Array.isArray(stored.subjects) ? stored.subjects : DEFAULT_SUBJECTS,
      labours: Array.isArray(stored.labours) ? stored.labours : [],
    };
  } catch {
    return null;
  }
}

// eslint-disable-next-line react-refresh/only-export-components
const ArchiveProvider = ({ children }) => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [labours, setLabours] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadArchive = async () => {
      if (!user?.id || !supabase) {
        setSubjects(DEFAULT_SUBJECTS);
        setLabours([]);
        setIsHydrated(true);
        return;
      }

      setIsHydrated(false);
      const local = readLocalArchive(user.id);
      const { data, error, status } = await supabase
        .from('user_archives')
        .select('subjects, labours')
        .eq('user_id', user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error && status !== 406) {
        console.error('Failed to load archive from Supabase:', error.message);
      }

      if (data) {
        const nextSubjects = Array.isArray(data.subjects) && data.subjects.length > 0
          ? data.subjects
          : DEFAULT_SUBJECTS;
        const nextLabours = Array.isArray(data.labours) ? data.labours : [];
        setSubjects(nextSubjects);
        setLabours(nextLabours);
        localStorage.setItem(`archivist_archive_${user.id}`, JSON.stringify({
          subjects: nextSubjects,
          labours: nextLabours,
        }));
      } else if (local) {
        setSubjects(local.subjects);
        setLabours(local.labours);
      } else {
        setSubjects(DEFAULT_SUBJECTS);
        setLabours([]);
      }

      setIsHydrated(true);
    };

    loadArchive();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || !supabase || !isHydrated) return undefined;

    const archiveData = { subjects, labours };
    localStorage.setItem(`archivist_archive_${user.id}`, JSON.stringify(archiveData));

    const timer = setTimeout(async () => {
      const { error } = await supabase.from('user_archives').upsert({
        user_id: user.id,
        subjects,
        labours,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Failed to sync archive to Supabase:', error.message);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [isHydrated, labours, subjects, user?.id]);

  // ─── AUTO-WATCHER ───────────────────────────────────────────────────────────
  // Recalculates topic progress/status from labours.
  // Also auto-flags topics as 'Needs Revision' if they were completed >14 days ago.
  useEffect(() => {
    const now = Date.now();

    setSubjects(prevSubjects =>
      prevSubjects.map(subject => {
        let totalClauseProgress = 0;

        const updatedTopics = (subject.topics || []).map((topic, topicIdx) => {
          const relatedLabours = labours.filter(l =>
            String(l.subjectId) === String(subject.id) && l.topicIndex === topicIdx
          );

          // No labours → Initiated
          if (relatedLabours.length === 0) {
            return { ...topic, status: 'Initiated', progress: 0, completedAt: null };
          }

          const completedCount = relatedLabours.filter(l => l.status === 'Completed').length;
          const progress = Math.round((completedCount / relatedLabours.length) * 100);

          let status = 'In Progress';
          let completedAt = topic.completedAt ?? null;

          if (relatedLabours.some(l => l.status === 'Needs Revision')) {
            status = 'Needs Revision';
            completedAt = null;
          } else if (progress === 100) {
            // Stamp completedAt the first time it hits 100%
            if (!completedAt) completedAt = now;
            // If it's been completed for >14 days, auto-flag for revision
            if (now - completedAt > REVISION_AFTER_MS) {
              status = 'Needs Revision';
            } else {
              status = 'Completed';
            }
          }

          totalClauseProgress += progress;
          return { ...topic, progress, status, completedAt };
        });

        const subjectProgress = updatedTopics.length > 0
          ? Math.round(totalClauseProgress / updatedTopics.length)
          : 0;

        return { ...subject, topics: updatedTopics, progress: subjectProgress };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labours]);

  // ─── PERIODIC REVISION CHECK ─────────────────────────────────────────────────
  // Runs once on mount and every hour to catch topics that aged out while the app was open
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      setSubjects(prev =>
        prev.map(subject => ({
          ...subject,
          topics: (subject.topics || []).map(topic => {
            if (
              topic.status === 'Completed' &&
              topic.completedAt &&
              now - topic.completedAt > REVISION_AFTER_MS
            ) {
              return { ...topic, status: 'Needs Revision' };
            }
            return topic;
          }),
        }))
      );
    };
    check();
    const interval = setInterval(check, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // ─── ACTIONS ─────────────────────────────────────────────────────────────────

  const addSubject = (data) => setSubjects(prev => [...prev, {
    id: String(Date.now()), title: data.title, icon: data.icon,
    category: data.category, difficulty: data.difficulty || 'Medium',
    topics: [], progress: 0,
  }]);

  const addTopic = (subjectId, name) =>
    setSubjects(prev => prev.map(s =>
      String(s.id) === String(subjectId)
        ? { ...s, topics: [...(s.topics || []), { name, status: 'Initiated', progress: 0, completedAt: null }] }
        : s
    ));

  const addLabour = (subjectId, topicIndex, data) =>
    setLabours(prev => [...prev, {
      id: Date.now(), subjectId, topicIndex,
      title: data.title, studyName: data.studyName,
      priority: data.priority || 'Medium',
      deadline: data.deadline || new Date().toLocaleDateString('ja-JP').replace(/\//g, '.'),
      status: 'In Progress',
      autoRevision: data.autoRevision ?? true,
      completedAt: null,
    }]);

  const deleteSubject = (subjectId) => {
    setSubjects(prev => prev.filter(s => String(s.id) !== String(subjectId)));
    setLabours(prev => prev.filter(l => String(l.subjectId) !== String(subjectId)));
  };

  const deleteTopic = (subjectId, topicIndex) => {
    setSubjects(prev => prev.map(s =>
      String(s.id) === String(subjectId)
        ? { ...s, topics: (s.topics || []).filter((_, i) => i !== topicIndex) }
        : s
    ));
    setLabours(prev => prev.filter(l =>
      !(String(l.subjectId) === String(subjectId) && l.topicIndex === topicIndex)
    ));
  };

  const deleteLabour = (labourId) =>
    setLabours(prev => prev.filter(l => l.id !== labourId));

  const toggleLabourStatus = (labourId) => {
    const states = ['In Progress', 'Completed', 'Needs Revision'];
    setLabours(prev => prev.map(l => {
      if (l.id !== labourId) return l;
      const nextIdx = (states.indexOf(l.status) + 1) % states.length;
      return {
        ...l,
        status: states[nextIdx],
        completedAt: states[nextIdx] === 'Completed' ? Date.now() : null,
      };
    }));
  };

  const toggleTopicStatus = (subjectId, topicIndex) => {
    const states = ['Initiated', 'In Progress', 'Completed', 'Needs Revision'];
    setSubjects(prev => prev.map(s => {
      if (String(s.id) !== String(subjectId)) return s;
      return {
        ...s,
        topics: (s.topics || []).map((topic, idx) => {
          if (idx !== topicIndex) return topic;
          const nextIdx = (states.indexOf(topic.status) + 1) % states.length;
          const nextStatus = states[nextIdx];
          return {
            ...topic,
            status: nextStatus,
            completedAt: nextStatus === 'Completed' ? Date.now() : null,
          };
        }),
      };
    }));
  };

  // Dismiss revision — resets completedAt so it won't immediately re-flag
  const dismissRevision = (subjectId, topicIndex) => {
    setSubjects(prev => prev.map(s => {
      if (String(s.id) !== String(subjectId)) return s;
      return {
        ...s,
        topics: (s.topics || []).map((topic, idx) => {
          if (idx !== topicIndex) return topic;
          return { ...topic, status: 'Completed', completedAt: Date.now() };
        }),
      };
    }));
  };

  return (
    <ArchiveContext.Provider value={{
      subjects, labours,
      addSubject, addTopic, addLabour,
      toggleLabourStatus, toggleTopicStatus, dismissRevision,
      deleteSubject, deleteTopic, deleteLabour,
    }}>
      {children}
    </ArchiveContext.Provider>
  );
};

export const useArchive = () => useContext(ArchiveContext);
export { ArchiveProvider };