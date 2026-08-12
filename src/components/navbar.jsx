import React from 'react';
import { Icon } from './ui';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/':            'Scriptorium',
  '/scriptorium': 'Scriptorium',
  '/studies':     'Studies',
  '/clauses':     'Clauses',
  '/labours':     'Labours',
  '/review':      'Review',
  '/assistant':   'Assistant',
};

function Header() {
  const { pathname } = useLocation();
  const title = Object.entries(PAGE_TITLES).find(([k]) => pathname.startsWith(k) && k !== '/')?.[1]
    ?? PAGE_TITLES[pathname]
    ?? 'Archive';

  return (
    <header className="flex items-center justify-between px-10 py-5 bg-(--neutral) border-b border-(--line)/40">
      <div className="relative flex-1 max-w-sm group">
        <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-(--tertiary)/30" />
        <input
          placeholder="Search archives..."
          className="w-full bg-(--line)/20 border border-(--line)/60 rounded-2xl py-2.5 pl-11 pr-5 text-sm font-['Space_Grotesk'] focus:outline-none focus:border-(--primary)/50 placeholder:text-(--tertiary)/30 transition-colors"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-(--line)/30 text-(--tertiary)/60 hover:bg-(--line) hover:text-(--tertiary) transition-colors relative">
          <Icon name="notifications" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-(--primary) rounded-full" />
        </button>
        <div className="w-10 h-10 rounded-xl border-2 border-(--line) overflow-hidden bg-[#3c4142] cursor-pointer hover:border-(--primary) transition-colors">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Archivist" alt="Profile" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
}

export default Header;