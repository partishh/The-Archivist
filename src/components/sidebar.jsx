import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icon } from './ui';

const NAV_ITEMS = [
  { name: 'Scriptorium', icon: 'library_books', path: '/scriptorium' },
  { name: 'Studies',     icon: 'menu_book',     path: '/studies'     },
  { name: 'Clauses',     icon: 'ballot',        path: '/clauses'     },
  { name: 'Labours',     icon: 'assignment',    path: '/labours'     },
  { name: 'Review',      icon: 'event_note',    path: '/review'      },
  { name: 'Assistant',   icon: 'smart_toy',     path: '/assistant'   },
];

function Sidebar() {
  return (
    <nav className="flex flex-col w-56 shrink-0 min-h-screen bg-(--neutral) border-r border-(--line) px-5 py-8 gap-10">
      {/* Logo */}
      <div className="px-2">
        <h1 className="text-2xl font-['Newsreader'] text-(--tertiary) font-medium leading-tight">The Scriptorium</h1>
        <p className="text-[8px] tracking-[0.3em] text-(--tertiary)/50 uppercase mt-1.5 font-['Space_Grotesk']">Study Archive</p>
      </div>

      {/* Nav items */}
      <ul className="flex flex-col gap-1 w-full text-[10px] uppercase tracking-[0.15em] font-['Space_Grotesk'] font-bold flex-1">
        {NAV_ITEMS.map(({ name, icon, path }) => (
          <li key={name} className="relative">
            <NavLink to={path} className={({ isActive }) =>
              `relative z-10 flex items-center gap-3 px-4 py-3.5 rounded-xl transition-colors duration-200 ${
                isActive ? 'text-(--primary)' : 'text-(--tertiary)/40 hover:text-(--tertiary)/70'
              }`
            }>
              {({ isActive }) => (<>
                {isActive && (
                  <motion.div layoutId="active-pill"
                    className="absolute inset-0 bg-(--line) rounded-xl -z-10"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                )}
                <Icon name={icon} />
                <span>{name}</span>
              </>)}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Bottom hint */}
      <div className="px-2 pb-2">
        <p className="text-[8px] text-(--tertiary)/25 uppercase tracking-[0.2em] font-['Space_Grotesk'] font-bold leading-relaxed">
          The Archivist<br />v1.0
        </p>
      </div>
    </nav>
  );
}

export default Sidebar;