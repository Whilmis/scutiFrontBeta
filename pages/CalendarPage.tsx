
import React, { useState } from 'react';
import ScheduleLessonModal from '../components/ScheduleLessonModal';

const CalendarPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentDay = 11;
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="p-4 md:p-8 lg:p-12 animate-fade-in-up">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">My Schedule</h1>
          <p className="text-gray-400 mt-1 font-light">Manage your hybrid learning journey</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-scuti-dark px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/10 transition-all hover:scale-105 active:scale-95"
        >
          <span className="material-icons-round">add</span> New Session
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel rounded-3xl p-8 border border-white/5">
            <div className="flex justify-between items-center mb-8">
              <button className="p-2 text-gray-400 hover:text-white transition-colors"><span className="material-icons-round">chevron_left</span></button>
              <h2 className="text-xl font-semibold text-white">July 2025</h2>
              <button className="p-2 text-gray-400 hover:text-white transition-colors"><span className="material-icons-round">chevron_right</span></button>
            </div>
            <div className="grid grid-cols-7 gap-y-6 text-center text-sm">
              {weekDays.map(d => <div key={d} className="text-gray-500 font-bold uppercase text-[10px]">{d}</div>)}
              {daysInMonth.map((day) => (
                <div 
                  key={day} 
                  className={`py-2 flex flex-col items-center group cursor-pointer relative ${
                    day === currentDay ? 'bg-primary/20 rounded-full' : ''
                  }`}
                >
                  <span className={`font-semibold transition-colors ${
                    day === currentDay ? 'text-primary' : 'text-gray-300 group-hover:text-primary'
                  }`}>
                    {day}
                  </span>
                  {day === currentDay && <span className="absolute bottom-1 w-1 h-1 bg-primary rounded-full"></span>}
                  {day === 15 || day === 22 ? <span className="absolute bottom-1 w-1 h-1 bg-secondary rounded-full"></span> : null}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5">
              <h3 className="text-white font-bold mb-4">Session Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-xs text-gray-500 mb-1 font-bold uppercase tracking-widest">Teaching</p>
                      <p className="text-xl font-black text-primary">12h</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-xs text-gray-500 mb-1 font-bold uppercase tracking-widest">Learning</p>
                      <p className="text-xl font-black text-secondary">8h</p>
                  </div>
              </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between mb-2 px-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Upcoming Sessions</h2>
              <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">3 scheduled</span>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5 border-l-4 border-l-secondary relative overflow-hidden group hover:bg-white/[0.02] transition-colors">
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg group-hover:scale-105 transition-transform">
                <img src="https://picsum.photos/seed/cal_event1/200/200" alt="Course" className="w-full h-full object-cover"/>
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="bg-secondary/10 text-secondary border border-secondary/30 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Student</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 font-display">AI for Business Leaders: Strategy & Ethics</h3>
                <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-medium text-gray-400">
                  <span className="flex items-center gap-1.5"><span className="material-icons-round text-base text-secondary">calendar_today</span> Tue, July 11</span>
                  <span className="flex items-center gap-1.5"><span className="material-icons-round text-base text-secondary">schedule</span> 18:30 - 20:00</span>
                </div>
              </div>
              <button className="w-full md:w-auto px-6 py-2.5 rounded-xl border border-secondary/50 text-secondary hover:bg-secondary hover:text-scuti-dark font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-secondary/5">
                Join Session
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5 border-l-4 border-l-primary relative overflow-hidden group hover:bg-white/[0.02] transition-colors">
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg group-hover:scale-105 transition-transform">
                <img src="https://picsum.photos/seed/cal_event2/200/200" alt="Course" className="w-full h-full object-cover"/>
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="bg-primary/10 text-primary border border-primary/30 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Mentor</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 font-display">Design Systems Architecture</h3>
                <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-medium text-gray-400">
                  <span className="flex items-center gap-1.5"><span className="material-icons-round text-base text-primary">calendar_today</span> Wed, July 12</span>
                  <span className="flex items-center gap-1.5"><span className="material-icons-round text-base text-primary">schedule</span> 10:00 - 11:30</span>
                </div>
              </div>
              <button className="w-full md:w-auto px-6 py-2.5 rounded-xl border border-primary/50 text-primary hover:bg-primary hover:text-scuti-dark font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-primary/5">
                Prep Module
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* New Session Modal */}
      <ScheduleLessonModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default CalendarPage;
