
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NavItem } from '../types';
import logo from './assets/logo.png'


interface SidebarProps {
  onCreateClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onCreateClick }) => {
  const location = useLocation();

  const navItems: NavItem[] = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/discovery', label: 'Discovery', icon: 'explore' },
    { path: '/my-courses', label: 'My Courses', icon: 'school' },
    { path: '/community', label: 'Community', icon: 'diversity_3' },
    { path: '/messages', label: 'Messages', icon: 'chat_bubble' },
    { path: '/calendar', label: 'Calendar', icon: 'calendar_today' },
    { path: '/profile', label: 'Profile', icon: 'person' },
  ];

  return (
    <aside className="w-20 lg:w-64 flex flex-col glass-panel border-r border-white/5 z-50 transition-all duration-300">
      {/* Brand Section */}
      <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
        <div className="relative w-30 h-30 flex-shrink-0">

          <img
            alt="Scuti Logo"
            className="relative w-30 h-30  object-cover"
            src={logo}
          />
        </div>

      </div>

      {/* Action Section */}
      <div className="px-4 mb-6">
        <button
          onClick={onCreateClick}
          className="w-full flex items-center justify-center lg:justify-start gap-3 px-4 py-3 bg-primary text-scuti-dark rounded-xl shadow-[0_0_20px_rgba(12,233,203,0.3)] hover:shadow-[0_0_30px_rgba(12,233,203,0.5)] transition-all duration-300 font-bold"
        >
          <span className="material-symbols-outlined font-bold">add</span>
          <span className="hidden lg:block">Create</span>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${isActive
                  ? 'text-primary bg-white/5 sidebar-active'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="hidden lg:block font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile Mini-card */}
      <div className="p-4 border-t border-white/10">
        <Link to="/profile" className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-[10px] font-bold">AR</div>
          <div className="hidden lg:block overflow-hidden">
            <p className="text-xs font-semibold truncate text-white">Abdullah R.</p>
            <p className="text-[10px] text-gray-400 truncate">Premium Member</p>
          </div>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
