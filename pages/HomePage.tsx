
import React from 'react';
import { useTranslation } from 'react-i18next';

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dates = [7, 8, 9, 10, 11, 12, 13];

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2 font-display">
            {t('home.greeting', { name: 'Abdullah' })}
          </h1>
          <p className="text-gray-400 text-sm lg:text-base max-w-md">
            {t('home.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-secondary/10 border border-secondary/20 rounded-full text-secondary">
            <span className="material-symbols-outlined text-lg">military_tech</span>
            <span className="text-xs font-bold uppercase tracking-wider">{t('home.achiever')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-8">

          {/* Schedule Card */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-white">{t('home.schedule')}</h2>
              <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(19,236,200,0.5)]"></div>
                  <span>{t('home.teach')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(255,191,0,0.5)]"></div>
                  <span>{t('home.learn')}</span>
                </div>
                <button className="hover:text-white transition-colors ml-2">{t('home.seeAll')}</button>
              </div>
            </div>

            <div className="flex justify-between items-center text-center">
              {days.map((day, idx) => {
                const isToday = idx === 1; // Monday
                const hasLearnSession = idx === 3; // Wednesday
                const hasTeachSession = idx === 4; // Thursday

                return (
                  <div
                    key={day}
                    className={`flex flex-col gap-2 p-2 rounded-2xl transition-all cursor-pointer group min-w-[50px] ${isToday ? 'bg-primary/10 border border-primary/30' : 'hover:bg-white/5'
                      }`}
                  >
                    <span className={`text-[10px] font-black uppercase tracking-widest ${isToday ? 'text-primary' : 'text-gray-500 group-hover:text-gray-300'}`}>
                      {day}
                    </span>
                    <div className="relative mx-auto">
                      {isToday ? (
                        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-scuti-dark font-black text-sm shadow-lg shadow-primary/20">
                          {dates[idx]}
                        </div>
                      ) : (
                        <div className={`w-9 h-9 flex items-center justify-center text-sm font-bold ${hasTeachSession ? 'border border-secondary/50 bg-secondary/10 rounded-full text-secondary' : 'text-white'
                          }`}>
                          {dates[idx]}
                        </div>
                      )}
                      {hasLearnSession && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-secondary rounded-full"></div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Highlight Session */}
          <div className="glass-panel rounded-[2.5rem] p-6 relative overflow-hidden group border border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
            <div className="flex flex-col md:flex-row gap-6 relative z-10">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group-hover:scale-105 transition-transform duration-500">
                  <img
                    alt="Dr. Marcus"
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwSqHE3l5xAbEur_7yzOfkd5M8FkjThj0XNRSbuDzE5TYxl2xxHqoMXGW-dzrkVZP7tW3iV7kYG4Rss4-BiuANXtwRV_6kjP24SNzQtPqNvCwc3ZMrW7XOghJVYPCfsFhQj-HLC8Nnr89VJI0XitDYkzi6qvdJ9JuVsdcug2AoAceXq6FrTOefqshKzr6YZQUujpbhrZhaPnbZKyJYztd1gtrTOUKQAwdk-_0k5wPTLcOK8y7-5KEnr0eU2eKRXVY2FtytbgcYi_pW"
                  />
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 rounded bg-secondary/20 text-secondary text-[9px] font-black uppercase tracking-widest border border-secondary/20 shadow-sm shadow-secondary/10">{t('home.upcoming')}</span>
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-tighter opacity-80">{t('home.learningSession')}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white mb-3 leading-tight font-display tracking-tight">AI for Business Leaders: Strategy & Ethics</h3>
                <div className="flex items-center gap-5 text-xs text-gray-300 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">calendar_today</span>
                    <span>Tue, July 11</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">schedule</span>
                    <span>18:30 - 20:00</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center md:items-end">
                <button className="w-full md:w-auto px-10 py-4 bg-primary text-scuti-dark font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-widest">
                  {t('home.joinRoom')}
                </button>
              </div>
            </div>
          </div>

          {/* Trending Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white tracking-tight">{t('home.trendingTitle')}</h2>
            <div className="glass-panel rounded-3xl p-4 hover:bg-white/[0.05] transition-all cursor-pointer group border border-white/5">
              <div className="flex gap-4">
                <div className="w-32 h-20 rounded-2xl overflow-hidden flex-shrink-0 relative border border-white/10">
                  <img
                    alt="Generative AI"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBHTRMxIniBKX_WeCic5Jx78VnqrhLxcNJ4QPNGEzvAH0gXg0sWdEyc2zuYUgP2xdbKGqOF7KM4LjmOKW33st8_IU8H8GxtlhDL8ve_nBg4DOJoUb-45kIe7Y4FxMX9Qf9zlDf5yFY2TzVAO48yUe63Q4E1TE7lot-NSG_UgLsXRhwmbXfXDKxH74eA0B1wBfON_uXej0Oy4J0eLXjWJTCHA3LBEpPS3Maqb8OAPpnqaReMGTmv7XGPTHstNv9LdSiw5HhlxVYXdH1f"
                  />
                </div>
                <div className="flex-1 py-1 flex flex-col justify-between">
                  <h3 className="text-white font-bold mb-1 leading-snug group-hover:text-primary transition-colors text-sm">The #1 mistake you make when training generative AIs 🚨</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full overflow-hidden border border-white/10">
                        <img alt="Author" src="https://picsum.photos/seed/dr1/50/50" />
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dr. Alifa</span>
                    </div>
                    <div className="flex items-center gap-4 text-gray-500 text-[10px] font-bold">
                      <div className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">visibility</span> 1.2k</div>
                      <div className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">favorite</span> 84</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Column Widgets */}
        <div className="space-y-8">
          {/* Discover Widget */}
          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white tracking-tight">{t('home.discover')}</h2>
              <button className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline">{t('home.viewAll')}</button>
            </div>
            <div className="space-y-3">
              {[
                { label: t('home.publicSpeaking'), icon: 'mic', color: 'purple' },
                { label: t('home.fintech101'), icon: 'payments', color: 'blue' }
              ].map((topic) => (
                <div
                  key={topic.label}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-full bg-${topic.color}-500/10 text-${topic.color}-400 flex items-center justify-center border border-${topic.color}-500/20 shadow-inner`}>
                      <span className="material-symbols-outlined">{topic.icon}</span>
                    </div>
                    <span className="text-gray-200 font-bold text-sm tracking-tight">{topic.label}</span>
                  </div>
                  <span className="material-symbols-outlined text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all">chevron_right</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tradable Skills Widget */}
          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <h2 className="text-lg font-bold text-white mb-1 tracking-tight">{t('home.tradable')}</h2>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">{t('home.exchangeSkills')}</p>
            <div className="space-y-5">
              {[
                { label: t('home.germanC1'), status: t('home.highDemand'), color: 'text-primary', icon: 'translate' },
                { label: t('home.reactHooks'), status: t('home.trending'), color: 'text-secondary', icon: 'code' }
              ].map(skill => (
                <div key={skill.label} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 shadow-inner">
                    <span className="material-symbols-outlined text-white text-xl">{skill.icon}</span>
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold tracking-tight">{skill.label}</h4>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${skill.color}`}>{skill.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Wallet Balance Widget - HIDDEN for Real Money transition */}
          {/* 
          <div className="glass-panel rounded-[2.5rem] p-7 bg-primary/5 relative overflow-hidden border border-primary/10 shadow-2xl shadow-primary/5">
             ... (Hidden Code) ...
          </div> 
          */}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
