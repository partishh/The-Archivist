import React from 'react';
import { Icon } from './ui';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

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
  const { user, logout } = useAuth();
  const title = Object.entries(PAGE_TITLES).find(([k]) => pathname.startsWith(k) && k !== '/')?.[1]
    ?? PAGE_TITLES[pathname]
    ?? 'Archive';

  return (
    <header className="flex items-center justify-between px-10 py-5 bg-(--neutral) border-b border-(--line)/40">
      <div className="flex-1 max-w-sm">
        <p className="text-[10px] uppercase tracking-[0.2em] text-(--primary) font-black font-['Space_Grotesk'] mb-2">
          {title}
        </p>
        <div className="relative group">
        <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-(--tertiary)/30" />
        <input
          placeholder="Search archives..."
          className="w-full bg-(--line)/20 border border-(--line)/60 rounded-2xl py-2.5 pl-11 pr-5 text-sm font-['Space_Grotesk'] focus:outline-none focus:border-(--primary)/50 placeholder:text-(--tertiary)/30 transition-colors"
        />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:block text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] font-black font-['Space_Grotesk'] text-(--tertiary)/40">
            Signed in
          </p>
          <p className="text-xs text-(--tertiary)/70 truncate max-w-[180px]">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="h-10 px-4 rounded-xl border border-(--line) text-[10px] uppercase tracking-[0.2em] font-black font-['Space_Grotesk'] text-(--tertiary)/60 hover:text-(--tertiary) hover:border-(--primary) transition-colors"
        >
          Logout
        </button>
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