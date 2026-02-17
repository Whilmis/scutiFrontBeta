
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';

const ClassroomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeLessonTab, setActiveLessonTab] = useState<'resources' | 'notes' | 'discussion'>('resources');

  return (
    <div className="flex h-full overflow-hidden animate-fade-in-up">
      {/* Lesson List Sidebar */}
      <aside className="w-80 glass-panel border-r border-white/10 flex flex-col overflow-hidden flex-shrink-0">
        <div className="p-6 border-b border-white/5">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Course Progress</h2>
              <p className="text-3xl font-black text-white mt-1">68%</p>
            </div>
            <div className="size-12 rounded-full border-2 border-primary/20 flex items-center justify-center relative">
              <svg className="w-full h-full -rotate-90">
                <circle className="text-white/5" cx="24" cy="24" fill="transparent" r="20" stroke="currentColor" strokeWidth="3"></circle>
                <circle className="text-primary" cx="24" cy="24" fill="transparent" r="20" stroke="currentColor" strokeDasharray="125.6" strokeDashoffset="40.2" strokeWidth="3"></circle>
              </svg>
              <span className="absolute text-[10px] font-bold text-white">12/18</span>
            </div>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[68%] shadow-[0_0_10px_rgba(19,236,200,0.5)]"></div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="p-4">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4 mb-2">Section 1: Foundations</h3>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <span className="material-symbols-outlined text-primary text-lg fill-current">check_circle</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-300">Welcome & Course Overview</p>
                  <p className="text-[10px] text-slate-500">12:45</p>
                </div>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <span className="material-symbols-outlined text-primary text-lg fill-current">check_circle</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-300">Design Systems Thinking</p>
                  <p className="text-[10px] text-slate-500">24:20</p>
                </div>
              </button>
            </div>
          </div>
          <div className="p-4 pt-0">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4 mb-2">Section 2: Architecture</h3>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl lesson-active transition-all text-left">
                <div className="size-5 rounded-full border border-primary flex items-center justify-center">
                  <div className="size-2 bg-primary rounded-full pulse-teal"></div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">Atomic Components 101</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Now Playing</span>
                    <span className="text-[10px] text-slate-500">• 18:30</span>
                  </div>
                </div>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <span className="material-symbols-outlined text-slate-600 text-lg">radio_button_unchecked</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-400">Layout Patterns</p>
                  <p className="text-[10px] text-slate-500">15:10</p>
                </div>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-left opacity-60 cursor-not-allowed">
                <span className="material-symbols-outlined text-slate-600 text-lg">lock</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-500">Advanced Grid Systems</p>
                  <p className="text-[10px] text-slate-500">Locked</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Classroom Area */}
      <main className="flex-1 flex flex-col overflow-y-auto no-scrollbar p-4 lg:p-8">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <nav className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                <Link to={`/course-dashboard/${id}`} className="hover:text-primary transition-colors">Mastering Design Systems</Link>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
                <span className="text-primary">Module 2</span>
              </nav>
              <h2 className="text-3xl font-black text-white font-display tracking-tight">Atomic Components 101</h2>
            </div>
            <div className="flex gap-3">
              <button className="p-3 rounded-xl glass-panel text-slate-400 hover:text-white transition-all border-white/10 glass-edge">
                <span className="material-symbols-outlined">share</span>
              </button>
              <button className="p-3 rounded-xl glass-panel text-slate-400 hover:text-white transition-all border-white/10 glass-edge">
                <span className="material-symbols-outlined">bookmark</span>
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-primary w-1/3 shadow-[0_0_8px_rgba(19,236,200,0.6)]"></div>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">06:42 / 18:30</span>
          </div>
        </div>

        {/* Video Player */}
        <div className="aspect-video w-full rounded-3xl glass-panel overflow-hidden relative group mb-8 border-primary/10 glass-edge">
          <img 
            src="https://picsum.photos/seed/classroom/1280/720" 
            className="w-full h-full object-cover" 
            alt="Video Lesson" 
          />
          <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-8 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-6">
              <button className="text-white hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-4xl fill-current">pause</span>
              </button>
              <div className="flex-1 h-1.5 bg-white/20 rounded-full relative cursor-pointer">
                <div className="absolute left-0 top-0 h-full bg-primary w-1/3 rounded-full"></div>
              </div>
              <span className="text-sm font-bold text-white">06:42</span>
              <button className="text-white hover:text-primary transition-colors hidden sm:block">
                <span className="material-symbols-outlined text-3xl">volume_up</span>
              </button>
              <button className="text-white hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-3xl">settings</span>
              </button>
              <button className="text-white hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-3xl">fullscreen</span>
              </button>
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="size-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-5xl text-white fill-current">play_arrow</span>
            </div>
          </div>
        </div>

        {/* Content Tabs Area */}
        <div className="flex-1 flex flex-col min-h-[400px]">
          <div className="glass-panel glass-edge rounded-t-3xl border-b-0 px-8 flex items-center gap-10 h-16 border-white/10 bg-white/[0.02]">
            <button 
              onClick={() => setActiveLessonTab('resources')}
              className={`h-full flex items-center text-sm font-bold tracking-wide transition-all ${
                activeLessonTab === 'resources' 
                  ? 'border-b-2 border-primary text-white shadow-[0_4px_10px_-4px_rgba(19,236,200,0.6)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Resources
            </button>
            <button 
              onClick={() => setActiveLessonTab('notes')}
              className={`h-full flex items-center text-sm font-bold tracking-wide transition-all ${
                activeLessonTab === 'notes' 
                  ? 'border-b-2 border-primary text-white shadow-[0_4px_10px_-4px_rgba(19,236,200,0.6)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Notes <span className="ml-2 px-1.5 py-0.5 bg-white/5 rounded text-[10px] font-black">12</span>
            </button>
            <button 
              onClick={() => setActiveLessonTab('discussion')}
              className={`h-full flex items-center text-sm font-bold tracking-wide transition-all ${
                activeLessonTab === 'discussion' 
                  ? 'border-b-2 border-primary text-white shadow-[0_4px_10px_-4px_rgba(19,236,200,0.6)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Discussion <span className="ml-2 px-1.5 py-0.5 bg-primary/20 text-primary rounded text-[10px] font-black">3 New</span>
            </button>
          </div>
          <div className="glass-panel glass-edge rounded-b-3xl p-8 flex-1 border-white/10 border-t-0 bg-white/[0.01]">
            {activeLessonTab === 'resources' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { title: "Atomic System Checklist", type: "PDF • 2.4 MB", icon: "description" },
                    { title: "Figma Component Library", type: "Link • Community File", icon: "token" },
                    { title: "Sample React Props", type: "JS • code-snippet", icon: "code" }
                  ].map((res, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <span className="material-symbols-outlined">{res.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{res.title}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-black">{res.type}</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-500 hover:text-primary transition-colors">download</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Lesson Summary</h4>
                  <p className="text-slate-400 text-sm leading-relaxed max-w-3xl font-medium">
                    In this lesson, we explore the fundamental building blocks of design systems. You'll learn how to break down complex UI elements into atoms, molecules, and organisms, ensuring a consistent and scalable architecture for your digital products. We'll also cover the naming conventions used by top-tier engineering teams.
                  </p>
                </div>
              </div>
            )}
            {activeLessonTab === 'notes' && (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <span className="material-symbols-outlined text-4xl mb-2">edit_note</span>
                <p>Personal notes for this lesson will appear here.</p>
              </div>
            )}
            {activeLessonTab === 'discussion' && (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <span className="material-symbols-outlined text-4xl mb-2">forum</span>
                <p>Join the conversation with other students in this module.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ClassroomPage;
