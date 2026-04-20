import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

// ─── Icon ────────────────────────────────────────────────────────────────────
export const Icon = ({ name, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

// ─── Section Label ────────────────────────────────────────────────────────────
export const Label = ({ children, className = '' }) => (
  <span className={`text-[9px] uppercase tracking-[0.2em] text-(--tertiary)/40 font-bold font-['Space_Grotesk'] ${className}`}>
    {children}
  </span>
);

// ─── Animated Pill (shared layoutId background) ───────────────────────────────
export const AnimatedPill = ({ layoutId, className = '' }) => (
  <motion.div
    layoutId={layoutId}
    className={`absolute inset-0 rounded-xl -z-10 ${className}`}
    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
  />
);

// ─── Panel Card ───────────────────────────────────────────────────────────────
export const Panel = ({ children, className = '' }) => (
  <div className={`bg-(--line)/10 border border-(--line)/30 rounded-[2.5rem] p-8 ${className}`}>
    {children}
  </div>
);

// ─── Difficulty Dot ───────────────────────────────────────────────────────────
const DIFF_COLOR = { Hard: 'bg-red-400', Medium: 'bg-orange-400', Easy: 'bg-green-400' };
export const DifficultyDot = ({ difficulty }) => (
  <div className={`w-1.5 h-1.5 rounded-full ${DIFF_COLOR[difficulty] ?? 'bg-(--line)'}`} />
);

// ─── Breadcrumb ───────────────────────────────────────────────────────────────
export const Breadcrumb = ({ crumbs }) => (
  <nav className="flex items-center gap-2 text-[10px] tracking-[0.3em] font-bold font-['Space_Grotesk'] mb-10">
    {crumbs.map((crumb, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span className="text-(--tertiary)/20">›</span>}
        {crumb.onClick ? (
          <button onClick={crumb.onClick} className="text-(--tertiary)/40 hover:text-(--primary) transition-colors">
            {crumb.label}
          </button>
        ) : (
          <span className="text-(--primary)">{crumb.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);