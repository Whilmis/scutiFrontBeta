
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { NavItem } from '../types';
import logo from './assets/logo.png'


interface SidebarProps {
  onCreateClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onCreateClick }) => {
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const navItems = [
    { path: '/', label: t('sidebar.home'), icon: 'home' },
    { path: '/discovery', label: t('sidebar.discovery'), icon: 'explore' },
    { path: '/my-courses', label: t('sidebar.myCourses'), icon: 'school' },
    { path: '/community', label: t('sidebar.community'), icon: 'diversity_3' },
    { path: '/messages', label: t('sidebar.messages'), icon: 'chat_bubble' },
    { path: '/calendar', label: t('sidebar.calendar'), icon: 'calendar_today' },
    { path: '/profile', label: t('sidebar.profile'), icon: 'person' },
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
          <span className="hidden lg:block">{t('sidebar.create')}</span>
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

      {/* Language Switcher Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="flex bg-white/5 rounded-xl border border-white/10 p-1 overflow-hidden relative isolate">
          <div
            className="absolute inset-y-1 w-1/2 bg-white/10 rounded-lg shadow-inner transition-all duration-300 ease-in-out -z-10"
            style={{ left: i18n.language.startsWith('es') ? "calc(50% - 4px)" : "4px" }}
          />
          <button
            onClick={() => changeLanguage('en')}
            className={`flex-1 py-2 text-xs font-bold transition-colors ${i18n.language.startsWith('en') ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            EN
          </button>
          <button
            onClick={() => changeLanguage('es')}
            className={`flex-1 py-2 text-xs font-bold transition-colors ${i18n.language.startsWith('es') ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            ES
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
