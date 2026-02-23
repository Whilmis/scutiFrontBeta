import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { CourseService } from '../services/course.service';
import { Course, Lesson, Material } from '../types';
import { useTranslation } from 'react-i18next';

const ClassroomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeLessonTab, setActiveLessonTab] = useState<'resources' | 'notes' | 'discussion'>('resources');
  const { t } = useTranslation();

  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return;
      try {
        const data = await CourseService.getCourse(id);
        setCourse(data);

        // Auto-select first lesson if available
        if (data.sections && data.sections.length > 0) {
          const firstSection = data.sections[0];
          if (firstSection.lessons && firstSection.lessons.length > 0) {
            setActiveLesson(firstSection.lessons[0]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch course details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-white"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div></div>;
  }

  if (!course) {
    return <div className="text-center text-white py-20">{t('classroom.courseNotFound')}</div>;
  }

  // Helper to parse materials from JSON if it was stored as string, or array
  const renderMaterials = () => {
    if (!activeLesson?.materials) return null;
    let materialsArr: Material[] = [];
    try {
      if (typeof activeLesson.materials === 'string') {
        materialsArr = JSON.parse(activeLesson.materials);
      } else {
        materialsArr = activeLesson.materials as Material[];
      }
    } catch {
      materialsArr = [];
    }

    if (materialsArr.length === 0) {
      return <p className="text-slate-500 italic text-sm">{t('classroom.noMaterials')}</p>;
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {materialsArr.map((res: Material, i) => {
          const getIcon = (type: string) => {
            const t = type?.toUpperCase() || '';
            if (t.includes('PDF')) return 'picture_as_pdf';
            if (t.includes('ZIP')) return 'folder_zip';
            if (t.includes('LINK')) return 'link';
            return 'description';
          }
          return (
            <a key={i} href={res.url} target="_blank" rel="noreferrer" className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all cursor-pointer group block">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">{getIcon(res.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{res.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-black">{res.type}</p>
                </div>
                <span className="material-symbols-outlined text-slate-500 group-hover:text-primary transition-colors">download</span>
              </div>
            </a>
          )
        })}
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden animate-fade-in-up">
      {/* Lesson List Sidebar */}
      <aside className="w-80 glass-panel border-r border-white/10 flex flex-col overflow-hidden flex-shrink-0 bg-[#0F0F16]/80 backdrop-blur-3xl">
        <div className="p-6 border-b border-white/5">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">{t('classroom.courseProgress')}</h2>
              <p className="text-3xl font-black text-white mt-1">0%</p> {/* Future dynamic progress */}
            </div>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[0%] shadow-[0_0_10px_rgba(19,236,200,0.5)]"></div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {course.sections && course.sections.length > 0 ? (
            course.sections.map((section, sIdx) => (
              <div key={section.id} className="p-4 border-b border-white/5 last:border-0">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4 mb-2">{t('classroom.section', { num: sIdx + 1, title: section.title })}</h3>
                <div className="space-y-1">
                  {section.lessons && section.lessons.map(lesson => {
                    const isActive = activeLesson?.id === lesson.id;
                    const getLessonIcon = () => {
                      if (lesson.type === 'VIDEO') return 'play_circle';
                      if (lesson.type === 'LIVE' || lesson.type === 'WORKSHOP') return 'videocam';
                      if (lesson.type === 'TEXT') return 'article';
                      return 'check_circle';
                    };
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left group ${isActive ? 'bg-primary/10 border border-primary/20' : 'hover:bg-white/5 border border-transparent'}`}
                      >
                        {isActive ? (
                          <div className="size-5 rounded-full border border-primary flex items-center justify-center shrink-0">
                            <div className="size-2 bg-primary rounded-full animate-pulse"></div>
                          </div>
                        ) : (
                          <span className="material-symbols-outlined text-slate-600 text-lg group-hover:text-white transition-colors">{getLessonIcon()}</span>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold truncate ${isActive ? 'text-white' : 'text-slate-300'}`}>{lesson.title}</p>
                          <div className="flex items-center gap-2">
                            {isActive && <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{t('classroom.active')}</span>}
                            <span className="text-[10px] text-slate-500 uppercase tracking-widest">{lesson.type}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-500 text-sm">{t('classroom.noCurriculum')}</div>
          )}
        </div>
      </aside>

      {/* Main Classroom Area */}
      <main className="flex-1 flex flex-col overflow-y-auto custom-scrollbar p-4 lg:p-8 bg-gradient-to-br from-[#12121A] to-[#1A1A24]">
        {activeLesson ? (
          <>
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <nav className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                    <Link to={`/courses/${id}`} className="hover:text-primary transition-colors">{course.title}</Link>
                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                    <span className="text-primary">{activeLesson.type}</span>
                  </nav>
                  <h2 className="text-3xl font-black text-white font-display tracking-tight">{activeLesson.title}</h2>
                </div>
              </div>
            </div>

            {/* Global Course Location Banner */}
            {course.address && (course.deliveryMode === 'IN_PERSON' || course.deliveryMode === 'HYBRID' || course.type === 'IN_PERSON' || course.type === 'HYBRID') && (
              <div className="mb-6 bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl animate-fade-in-up">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <span className="material-icons-round">location_on</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{t('classroom.courseLocation')}</p>
                    <p className="text-sm text-gray-200 font-mono break-all">{course.address}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 self-end sm:self-auto">
                  <button onClick={() => navigator.clipboard.writeText(course.address || '')} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition-colors" title={t('classroom.copyAddress')}>
                    <span className="material-icons-round text-[18px]">content_copy</span>
                  </button>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(course.address)}`} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all flex items-center gap-2 active:scale-95 border border-white/5">
                    <span className="material-icons-round text-[18px]">map</span>
                    <span className="text-xs uppercase tracking-widest hidden sm:inline">{t('classroom.directions')}</span>
                  </a>
                </div>
              </div>
            )}

            {/* Content Player / Viewer */}
            <div className="aspect-video w-full rounded-3xl overflow-hidden relative group mb-8 border border-white/5 bg-black/50 flex items-center justify-center shadow-2xl">
              {activeLesson.type === 'VIDEO' ? (
                activeLesson.videoUrl ? (
                  <ReactPlayer
                    url={activeLesson.videoUrl}
                    width="100%"
                    height="100%"
                    controls={true}
                    playing={false}
                    config={{ file: { forceHLS: activeLesson.videoUrl.endsWith('.m3u8') } }}
                  />
                ) : (
                  <div className="text-center text-slate-500 flex flex-col items-center">
                    <span className="material-symbols-outlined text-6xl mb-4 opacity-50">videocam_off</span>
                    <p>{t('classroom.videoNotAvailable')}</p>
                  </div>
                )
              ) : activeLesson.type === 'LIVE' || activeLesson.type === 'WORKSHOP' ? (
                <div className="flex flex-col items-center justify-center text-center p-8 w-full max-w-2xl mx-auto">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl ${activeLesson.type === 'WORKSHOP' ? 'bg-secondary/20 shadow-secondary/10 text-secondary' : 'bg-primary/20 shadow-primary/10 text-primary'}`}>
                    <span className="material-symbols-outlined text-4xl">{activeLesson.type === 'WORKSHOP' ? 'location_on' : 'group_add'}</span>
                  </div>
                  <h3 className="text-3xl font-black text-white mb-2 font-display">{activeLesson.type === 'WORKSHOP' ? t('classroom.inPersonWorkshop') : t('classroom.liveOnlineSession')}</h3>

                  {activeLesson.startDate && (
                    <div className="flex items-center gap-4 text-sm font-medium text-gray-300 mt-4 mb-8 bg-white/5 p-4 rounded-xl border border-white/5 w-full max-w-sm">
                      <div className="flex-1">
                        <span className="flex items-center gap-1.5 justify-center">
                          <span className="material-icons-round text-lg text-gray-500">calendar_today</span>
                          {new Date(activeLesson.startDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div className="w-[1px] h-8 bg-white/10"></div>
                      <div className="flex-1">
                        <span className="flex items-center gap-1.5 justify-center">
                          <span className="material-icons-round text-lg text-gray-500">schedule</span>
                          {new Date(activeLesson.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  )}

                  {(() => {
                    const meetingUrl = activeLesson.meetingUrl || course.meetingUrl;
                    const address = activeLesson.address || course.address;

                    if (activeLesson.type === 'LIVE') {
                      return meetingUrl ? (
                        <>
                          <p className="text-sm text-gray-400 mb-4">{t('classroom.onlineSessionText')}</p>
                          <a href={meetingUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-primary hover:brightness-110 text-black px-8 py-4 rounded-xl font-bold uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(19,236,200,0.3)] w-full max-w-xs">
                            <span className="material-symbols-outlined text-xl">videocam</span>
                            {t('classroom.joinMeeting')}
                          </a>
                        </>
                      ) : (
                        <p className="text-yellow-500 text-sm bg-yellow-500/10 px-6 py-3 border border-yellow-500/20 rounded-xl">{t('classroom.waitForLink')}</p>
                      );
                    }

                    if (activeLesson.type === 'WORKSHOP') {
                      return address ? (
                        <div className="w-full max-w-sm">
                          <div className="flex items-center justify-center gap-2 mb-4 bg-white/5 p-4 rounded-xl border border-white/10">
                            <p className="text-sm text-gray-300 font-mono break-all text-left flex-1">{address}</p>
                            <button
                              onClick={() => navigator.clipboard.writeText(address)}
                              className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                              title={t('classroom.copyAddress')}
                            >
                              <span className="material-icons-round text-[18px]">content_copy</span>
                            </button>
                          </div>

                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-4 rounded-xl border-2 border-secondary/50 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-secondary/10 active:scale-95 transition-all text-secondary"
                          >
                            <span className="material-icons-round text-lg">map</span> {t('classroom.viewInMaps')}
                          </a>
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">{t('classroom.noAccessLink')}</p>
                      );
                    }
                    return null;
                  })()}
                </div>
              ) : (
                <div className="w-full h-full bg-white/5 p-12 overflow-y-auto">
                  <span className="material-symbols-outlined text-4xl text-primary mb-4 block">article</span>
                  <div className="prose prose-invert max-w-none text-slate-300">
                    {activeLesson.summary || t('classroom.noContent')}
                  </div>
                </div>
              )}
            </div>

            {/* Content Tabs Area */}
            <div className="flex-1 flex flex-col min-h-[400px]">
              <div className="glass-panel glass-edge rounded-t-3xl border-b-0 px-8 flex items-center gap-10 h-16 border-white/10 bg-white/[0.02]">
                <button
                  onClick={() => setActiveLessonTab('resources')}
                  className={`h-full flex items-center text-sm font-bold tracking-wide transition-all ${activeLessonTab === 'resources'
                    ? 'border-b-2 border-primary text-white shadow-[0_4px_10px_-4px_rgba(19,236,200,0.6)]'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {t('classroom.resourcesDetails')}
                </button>
              </div>
              <div className="glass-panel glass-edge rounded-b-3xl p-8 flex-1 border-white/10 border-t-0 bg-white/[0.01]">
                {activeLessonTab === 'resources' && (
                  <div className="space-y-8">
                    {/* Materials Section */}
                    <div>
                      <h4 className="flex items-center gap-2 text-white font-bold mb-4 font-display">
                        <span className="material-symbols-outlined text-primary">folder</span>
                        {t('classroom.downloadableMaterials')}
                      </h4>
                      {renderMaterials()}
                    </div>

                    {/* Summary / Details */}
                    <div>
                      <h4 className="flex items-center gap-2 text-white font-bold mb-4 font-display">
                        <span className="material-symbols-outlined text-primary">menu_book</span>
                        {t('classroom.lessonSummary')}
                      </h4>
                      <p className="text-slate-400 text-sm leading-relaxed max-w-3xl font-medium">
                        {activeLesson.summary || t('classroom.noSummary')}
                      </p>
                    </div>

                    {/* Key Points */}
                    {activeLesson.keyPoints && activeLesson.keyPoints.length > 0 && (
                      <div>
                        <h4 className="flex items-center gap-2 text-white font-bold mb-4 font-display">
                          <span className="material-symbols-outlined text-primary">lightbulb</span>
                          {t('classroom.keyLearnings')}
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                          {activeLesson.keyPoints.map((kp, idx) => (
                            <li key={idx} className="marker:text-primary pl-2">{kp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            <div className="text-center">
              <span className="material-symbols-outlined text-6xl mb-4 opacity-30">school</span>
              <p>{t('classroom.selectLesson')}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassroomPage;
