
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ScheduleLessonModal from '../components/ScheduleLessonModal';
import { CourseService } from '../services/course.service';
import { useAuth } from '../context/AuthContext';
import { CalendarEvent } from '../types';
import { useTranslation } from 'react-i18next';

const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const { t } = useTranslation();

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (!user) return;

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const data: CalendarEvent[] = await CourseService.getCalendarEvents();
        // Backend returns ISO Strings, parsing those into pure JS Dates is easier for UI rendering
        // It's already sorted from backend, but ensuring consistency wouldn't hurt
        setEvents(data);
      } catch (error) {
        console.error("Failed to map calendar events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [user]);

  // Derived Calendar Variables
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const fullYear = currentDate.getFullYear();
  const daysInMonth = new Date(fullYear, currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(fullYear, currentDate.getMonth(), 1).getDay();
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const prevMonth = () => setCurrentDate(new Date(fullYear, currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(fullYear, currentDate.getMonth() + 1, 1));

  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && today.getFullYear() === fullYear;
  const currentDay = isCurrentMonth ? today.getDate() : -1;

  // Upcoming Time Calculation
  const upcomingTimes = useMemo(() => {
    const now = new Date().getTime();

    // Find next teaching event
    const nextTeaching = events
      .filter(e => e.role === 'TEACHING' && new Date(e.startDate).getTime() > now)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

    // Find next learning event
    const nextLearning = events
      .filter(e => e.role === 'TAKING' && new Date(e.startDate).getTime() > now)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

    const getTimeString = (event?: CalendarEvent) => {
      if (!event) return t('calendar.noUpcoming');

      const diff = new Date(event.startDate).getTime() - now;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

      if (days > 0) return t('calendar.inDaysHours', { days, hours });
      if (hours > 0) return t('calendar.inHours', { hours });

      const mins = Math.floor((diff / 1000 / 60) % 60);
      return t('calendar.inMins', { mins });
    };

    return {
      teaching: getTimeString(nextTeaching),
      learning: getTimeString(nextLearning)
    };
  }, [events]);

  // Upcoming
  const upcomingEvents = events.filter(s => new Date(s.startDate) >= new Date()).slice(0, 5);

  return (
    <div className="p-4 md:p-8 lg:p-12 animate-fade-in-up">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">{t('calendar.title')}</h1>
          <p className="text-gray-400 mt-1 font-light">{t('calendar.subtitle')}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-scuti-dark px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/10 transition-all hover:scale-105 active:scale-95"
        >
          <span className="material-icons-round">add</span> {t('calendar.newSession')}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel rounded-3xl p-8 border border-white/5">
            <div className="flex justify-between items-center mb-8">
              <button onClick={prevMonth} className="p-2 text-gray-400 hover:text-white transition-colors"><span className="material-icons-round">chevron_left</span></button>
              <h2 className="text-xl font-semibold text-white">{monthName} {fullYear}</h2>
              <button onClick={nextMonth} className="p-2 text-gray-400 hover:text-white transition-colors"><span className="material-icons-round">chevron_right</span></button>
            </div>
            <div className="grid grid-cols-7 gap-y-6 text-center text-sm">
              {weekDays.map(d => <div key={d} className="text-gray-500 font-bold uppercase text-[10px]">{d}</div>)}

              {/* Empty leading days */}
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="py-2"></div>
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const isToday = day === currentDay;

                // Check if there are sessions on this day
                const dayEvents = events.filter(s => {
                  const sDate = new Date(s.startDate);
                  return sDate.getFullYear() === fullYear &&
                    sDate.getMonth() === currentDate.getMonth() &&
                    sDate.getDate() === day;
                });

                const hasMentor = dayEvents.some(s => s.role === 'TEACHING');
                const hasStudent = dayEvents.some(s => s.role === 'TAKING');

                return (
                  <div
                    key={day}
                    className={`py-2 flex flex-col items-center group cursor-pointer relative ${isToday ? 'bg-primary/20 rounded-full' : ''
                      }`}
                  >
                    <span className={`font-semibold transition-colors ${isToday ? 'text-primary' : (dayEvents.length > 0 ? 'text-white' : 'text-gray-500 group-hover:text-primary')
                      }`}>
                      {day}
                    </span>

                    <div className="absolute bottom-1 flex gap-0.5 pointer-events-none">
                      {hasMentor && <span className="w-1 h-1 bg-primary rounded-full"></span>}
                      {hasStudent && <span className="w-1 h-1 bg-secondary rounded-full"></span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <h3 className="text-white font-bold mb-4">{t('calendar.nextSession')}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-gray-500 mb-1 font-bold uppercase tracking-wide">{t('calendar.teachingIn')}</p>
                <p className="text-lg font-black text-primary">{upcomingTimes.teaching}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-gray-500 mb-1 font-bold uppercase tracking-wide">{t('calendar.takingIn')}</p>
                <p className="text-lg font-black text-secondary">{upcomingTimes.learning}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between mb-2 px-2">
            <h2 className="text-lg font-bold text-white tracking-tight">{t('calendar.upcomingSessions')}</h2>
            <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">{upcomingEvents.length} {t('calendar.scheduled')}</span>
          </div>

          {loading ? (
            <div className="text-center py-20 text-gray-500">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              {t('calendar.loading')}
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl border border-white/5 text-gray-500">
              <span className="material-icons-round text-5xl mb-4 opacity-50">event_busy</span>
              <p>{t('calendar.noSessions')}</p>
              <p className="text-sm mt-2 opacity-80">{t('calendar.noSessionsDesc')}</p>
            </div>
          ) : (
            upcomingEvents.map((evt) => {
              const start = new Date(evt.startDate);
              const end = new Date(start.getTime() + (evt.duration || 60) * 60000);

              return (
                <div
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  className={`glass-panel rounded-3xl p-6 border border-white/5 border-l-4 relative overflow-hidden group hover:bg-white/[0.04] cursor-pointer transition-colors ${evt.role === 'TEACHING' ? 'border-l-primary' : 'border-l-secondary'}`}
                >
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg group-hover:scale-105 transition-transform">
                      <img src={evt.course.coverImage || `https://picsum.photos/seed/${evt.course.id}/200`} alt="Course" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest border ${evt.role === 'TEACHING'
                          ? 'bg-primary/10 text-primary border-primary/30'
                          : 'bg-secondary/10 text-secondary border-secondary/30'
                          }`}>
                          {evt.role === 'TEACHING' ? t('calendar.mentor') : t('calendar.student')}
                        </span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase border border-gray-700 px-2 py-0.5 rounded">{evt.lessonType}</span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase">{evt.sectionTitle}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1 font-display leading-tight">{evt.title}</h3>
                      <p className="text-sm text-gray-400 mb-3 truncate max-w-sm">{evt.course.title}</p>
                      <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-medium text-gray-400">
                        <span className={`flex items-center gap-1.5 ${evt.role === 'TEACHING' ? 'text-primary' : 'text-secondary'}`}>
                          <span className="material-icons-round text-base">calendar_today</span>
                          {start.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <span className={`flex items-center gap-1.5 ${evt.role === 'TEACHING' ? 'text-primary' : 'text-secondary'}`}>
                          <span className="material-icons-round text-base">schedule</span>
                          {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/classroom/${evt.course.id}`); }}
                      className={`w-full md:w-auto px-6 py-2.5 rounded-xl border font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg ${evt.role === 'TEACHING'
                        ? 'border-primary/50 text-primary hover:bg-primary hover:text-scuti-dark shadow-primary/5'
                        : 'border-secondary/50 text-secondary hover:bg-secondary hover:text-scuti-dark shadow-secondary/5'
                        }`}
                    >
                      {t('calendar.goClassroom')}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Popover / Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
          <div className={`bg-[#12121A] border-2 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col ${selectedEvent.role === 'TEACHING' ? 'border-primary/20 shadow-primary/10' : 'border-secondary/20 shadow-secondary/10'}`}>
            <div className="p-6 border-b border-white/10 bg-white/[0.02]">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest border inline-block mb-2 mr-2 ${selectedEvent.role === 'TEACHING'
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-secondary/10 text-secondary border-secondary/30'
                    }`}>
                    {selectedEvent.role === 'TEACHING' ? t('calendar.youAreTeaching') : t('calendar.youAreAttending')}
                  </span>
                  <span className="text-[10px] text-gray-500 font-bold uppercase border border-gray-700 px-2 py-0.5 rounded mb-2 inline-block">
                    {selectedEvent.lessonType}
                  </span>
                  <h3 className="text-2xl font-bold text-white font-display leading-tight">{selectedEvent.title}</h3>
                  <p className="text-gray-400 text-sm mt-1">{selectedEvent.course.title} • {selectedEvent.sectionTitle}</p>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="flex items-center gap-4 text-sm font-medium text-gray-300 mt-6 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex-1">
                  <span className="flex items-center gap-1.5 justify-center">
                    <span className="material-icons-round text-lg text-gray-400">calendar_today</span>
                    {new Date(selectedEvent.startDate).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <div className="w-[1px] h-8 bg-white/10"></div>
                <div className="flex-1">
                  <span className="flex items-center gap-1.5 justify-center">
                    <span className="material-icons-round text-lg text-gray-400">schedule</span>
                    {new Date(selectedEvent.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white/[0.01]">
              {selectedEvent.lessonType === 'LIVE' && selectedEvent.meetingUrl ? (
                <>
                  <p className="text-sm text-gray-400 mb-4 text-center">{t('calendar.onlineSessionText')}</p>
                  <a
                    href={selectedEvent.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full py-3 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all
                                   ${selectedEvent.role === 'TEACHING' ? 'bg-primary text-black' : 'bg-secondary text-black'}`}
                  >
                    <span className="material-symbols-outlined text-lg">videocam</span> {t('calendar.joinCall')}
                  </a>
                </>
              ) : selectedEvent.lessonType === 'WORKSHOP' && selectedEvent.address ? (
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3">
                    <span className="material-symbols-outlined text-2xl text-gray-300">location_on</span>
                  </div>
                  <p className="text-sm font-bold text-white mb-1">{t('calendar.physicalLocation')}</p>
                  <div className="flex items-center justify-center gap-2 mb-4 bg-white/5 p-3 rounded-xl border border-white/10">
                    <p className="text-sm text-gray-300 font-mono break-all text-left">{selectedEvent.address}</p>
                    <button
                      onClick={() => navigator.clipboard.writeText(selectedEvent.address || '')}
                      className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                      title={t('calendar.copyAddress')}
                    >
                      <span className="material-icons-round text-[18px]">content_copy</span>
                    </button>
                  </div>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedEvent.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 rounded-xl border border-white/20 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/5 active:scale-95 transition-all text-white"
                  >
                    <span className="material-icons-round text-lg">map</span> {t('calendar.viewInMaps')}
                  </a>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-gray-500 italic">{t('calendar.noAccessLink')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Session Modal */}
      <ScheduleLessonModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default CalendarPage;
