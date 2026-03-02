
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AIService } from '../services/ai.service';
import { ChatService } from '../services/chat.service';
import { CourseService } from '../services/course.service';
import { FeedService } from '../services/feed.service';
import { CategoryService, Category } from '../services/skill.service';
import { useAuth } from '../context/AuthContext';
import { CalendarEvent, Post } from '../types';

const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Dynamic Week Calendar State
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const today = new Date();

  // Calculate current week (Sun-Sat)
  const currentWeekDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - d.getDay() + i);
    return d;
  });

  const weekDaysLabels = currentWeekDays.map(d => {
    const formatter = new Intl.DateTimeFormat(i18n.language === 'es' ? 'es-ES' : 'en-US', { weekday: 'short' });
    let dayStr = formatter.format(d);
    // Capitalize first letter strictly
    return dayStr.charAt(0).toUpperCase() + dayStr.slice(1).replace('.', '');
  });

  const upcomingEvent = events
    .filter(e => new Date(e.startDate).getTime() > today.getTime())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

  const [aiGreeting, setAiGreeting] = useState<string>('');
  const [loadingGreeting, setLoadingGreeting] = useState(true);
  const [trendingPost, setTrendingPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const loadGreeting = async () => {
      try {
        // Only generate the greeting once per session to avoid annoying the user on every visit to /
        const cachedGreeting = sessionStorage.getItem('scuti_ai_home_greeting');
        if (cachedGreeting) {
          setAiGreeting(cachedGreeting);
          setLoadingGreeting(false);
          return;
        }

        const res = await AIService.getGreeting();
        setAiGreeting(res.reply);
        sessionStorage.setItem('scuti_ai_home_greeting', res.reply);

        // Save greeting as first message in AI conversation if it doesn't exist
        try {
          const convs = await ChatService.getConversations();
          const aiConv = convs.find(c => c.users?.some(u => u.email === 'ai@scuti.com' || u.name === 'Scuti AI'));

          if (aiConv && aiConv.messages && aiConv.messages.length === 0) {
            // First message doesn't exist, save the greeting
            await ChatService.sendMessage(aiConv.id, res.reply);
          } else if (!aiConv) {
            // No AI conversation yet, will be created on first message
          }
        } catch (err) {
          console.error('Failed to save greeting to chat:', err);
        }
      } catch (err) {
        console.error('Failed to load AI greeting', err);
        setAiGreeting(t('ai.greetingFallback'));
      } finally {
        setLoadingGreeting(false);
      }
    };

    loadGreeting();

    CourseService.getCalendarEvents()
      .then(setEvents)
      .catch(err => console.error("Error fetching homepage events:", err));

    FeedService.getFeed('global')
      .then(posts => {
        if (posts && posts.length > 0) {
          // Sort by likes as a basic trending metric
          const sorted = posts.sort((a, b) => (b._count?.likes || 0) - (a._count?.likes || 0));
          setTrendingPost(sorted[0]);
        }
      })
      .catch(err => console.error("Error fetching trending post:", err));

    CategoryService.getAll()
      .then(cats => setCategories(cats.slice(0, 3))) // Show top 3 categories
      .catch(err => console.error("Error fetching categories:", err));
  }, [t]);

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      {/* AI Hero Banner */}
      {!loadingGreeting && (
        <div
          onClick={() => navigate('/messages', { state: { userId: 'scuti-ai-conversation' } })}
          className="glass-panel p-6 lg:p-8 rounded-3xl relative overflow-hidden group border border-primary/30 shadow-2xl shadow-primary/5 bg-gradient-to-r from-primary/5 to-transparent cursor-pointer hover:bg-white/5 transition-all"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>
          <div className="flex items-start md:items-center gap-5 relative z-10">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/40 border border-primary/30 flex items-center justify-center shrink-0 shadow-inner">
              <span className="material-symbols-outlined text-3xl text-primary animate-pulse">auto_awesome</span>
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-white mb-1 flex items-center gap-2 tracking-tight">
                {t('ai.scutiAiName')}
              </h2>
              <p className="text-gray-300 md:text-lg leading-relaxed">{aiGreeting}</p>
            </div>
          </div>
        </div>
      )}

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
              {currentWeekDays.map((dateObj, idx) => {
                const dayLabel = weekDaysLabels[idx];
                const dayNumber = dateObj.getDate();
                const isTodayStr = dateObj.toDateString() === today.toDateString();

                // Check if there are sessions on this specfic date
                const dayEvents = events.filter(s => {
                  const sDate = new Date(s.startDate);
                  return sDate.getFullYear() === dateObj.getFullYear() &&
                    sDate.getMonth() === dateObj.getMonth() &&
                    sDate.getDate() === dateObj.getDate();
                });

                const hasTeachSession = dayEvents.some(s => s.role === 'TEACHING');
                const hasLearnSession = dayEvents.some(s => s.role === 'TAKING');

                return (
                  <div
                    key={idx}
                    onClick={() => navigate('/calendar')}
                    className={`flex flex-col gap-2 p-2 rounded-2xl transition-all cursor-pointer group min-w-[50px] ${isTodayStr ? 'bg-primary/10 border border-primary/30' : 'hover:bg-white/5'}`}
                  >
                    <span className={`text-[10px] font-black uppercase tracking-widest ${isTodayStr ? 'text-primary' : 'text-gray-500 group-hover:text-gray-300'}`}>
                      {dayLabel}
                    </span>
                    <div className="relative mx-auto">
                      {isTodayStr ? (
                        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-scuti-dark font-black text-sm shadow-lg shadow-primary/20">
                          {dayNumber}
                        </div>
                      ) : (
                        <div className={`w-9 h-9 flex items-center justify-center text-sm font-bold ${dayEvents.length > 0 ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`}>
                          {dayNumber}
                        </div>
                      )}

                      {/* Dots Container */}
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                        {hasTeachSession && <span className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_5px_rgba(19,236,200,0.5)]"></span>}
                        {hasLearnSession && <span className="w-1.5 h-1.5 bg-secondary rounded-full shadow-[0_0_5px_rgba(255,191,0,0.5)]"></span>}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Highlight Session */}
          {upcomingEvent && (
            <div className="glass-panel rounded-[2.5rem] p-6 relative overflow-hidden group border border-white/5">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
              <div className="flex flex-col md:flex-row gap-6 relative z-10">
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group-hover:scale-105 transition-transform duration-500">
                    <img
                      alt={upcomingEvent.course.title}
                      className="w-full h-full object-cover"
                      src={upcomingEvent.course.coverImage || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800"}
                    />
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border shadow-sm ${upcomingEvent.role === 'TEACHING'
                      ? 'bg-primary/20 text-primary border-primary/20 shadow-primary/10'
                      : 'bg-secondary/20 text-secondary border-secondary/20 shadow-secondary/10'
                      }`}>
                      {t('home.upcoming')}
                    </span>
                    <span className="text-gray-400 text-[10px] font-bold uppercase tracking-tighter opacity-80">
                      {upcomingEvent.role === 'TEACHING' ? t('calendar.teachingSession') : t('calendar.learningSession')}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-3 leading-tight font-display tracking-tight break-words line-clamp-2">
                    {upcomingEvent.title}
                  </h3>
                  <div className="flex items-center gap-5 text-xs text-gray-300 font-medium">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-lg">calendar_today</span>
                      <span>
                        {new Intl.DateTimeFormat(i18n.language === 'es' ? 'es-ES' : 'en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        }).format(new Date(upcomingEvent.startDate))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-lg">schedule</span>
                      <span>
                        {new Date(upcomingEvent.startDate).toLocaleTimeString(i18n.language === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })} -
                        {new Date(upcomingEvent.endDate).toLocaleTimeString(i18n.language === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center md:items-end">
                  <button onClick={() => navigate('/calendar')} className={`w-full md:w-auto px-10 py-4 font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-widest ${upcomingEvent.role === 'TEACHING' ? 'bg-primary text-scuti-dark shadow-primary/20' : 'bg-secondary text-scuti-dark shadow-secondary/20'}`}>
                    {t('home.joinRoom')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Trending Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white tracking-tight">{t('community.trending')}</h2>
            {trendingPost && (
              <div onClick={() => navigate('/community')} className="glass-panel rounded-3xl p-4 hover:bg-white/[0.05] transition-all cursor-pointer group border border-white/5">
                <div className="flex gap-4">
                  {(trendingPost.mediaUrl || trendingPost.type === 'IMAGE' || trendingPost.courseId) ? (
                    <div className="w-32 h-20 rounded-2xl overflow-hidden flex-shrink-0 relative border border-white/10">
                      <img
                        alt="Trending Post"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 bg-black/40"
                        src={trendingPost.mediaUrl || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800"}
                      />
                    </div>
                  ) : (
                    <div className="w-32 h-20 rounded-2xl overflow-hidden flex-shrink-0 relative border border-white/10 bg-primary/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-4xl text-primary/50 group-hover:scale-110 transition-transform duration-700">forum</span>
                    </div>
                  )}
                  <div className="flex-1 py-1 flex flex-col justify-between">
                    <h3 className="text-white font-bold mb-1 leading-snug group-hover:text-primary transition-colors text-sm line-clamp-2">
                      {trendingPost.content || "Contenido de la comunidad"}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden border border-white/10 bg-black/50">
                          <img alt="Author" src={trendingPost.author.avatarUrl || "https://picsum.photos/seed/dr1/50/50"} />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate max-w-[100px]">{trendingPost.author.fullName}</span>
                      </div>
                      <div className="flex items-center gap-4 text-gray-500 text-[10px] font-bold">
                        <div className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">visibility</span> {trendingPost._count?.comments || 0}</div>
                        <div className="flex items-center gap-1"><span className="material-symbols-outlined text-sm text-red-500">favorite</span> {trendingPost._count?.likes || 0}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column Widgets */}
        <div className="space-y-8">
          {/* Discover Widget */}
          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white tracking-tight">{t('home.discover')}</h2>
              <button
                onClick={() => navigate('/discovery?view=grid')}
                className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline"
              >
                {t('home.viewAll')}
              </button>
            </div>
            <div className="space-y-3">
              {categories.map((category) => (
                <div
                  key={category.id}
                  onClick={() => navigate(`/discovery?view=grid&categoryId=${category.id}`)}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-full ${category.bgClass} ${category.colorClass} flex items-center justify-center border ${category.borderClass} shadow-inner`}>
                      <span className="material-symbols-outlined">{category.icon}</span>
                    </div>
                    <span className="text-gray-200 font-bold text-sm tracking-tight">{category.title}</span>
                  </div>
                  <span className="material-symbols-outlined text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all">chevron_right</span>
                </div>
              ))}
              {categories.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-4">No categories</div>
              )}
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
