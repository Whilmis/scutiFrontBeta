
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import { useTranslation } from 'react-i18next';

const CourseDashboardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch full course details (sections, lessons)
      const courseData = await CourseService.getCourse(id!);
      setCourse(courseData);

      // Fetch enrollment to get progress
      const myCourses = await CourseService.getEnrolledCourses();
      // user might have many, find this one
      // Backend might return flat course list. check id.
      // If endpoint returns "EnrolledCourse" objects, they have 'id' matching course id.
      const myEnrollment = myCourses.find((c: any) => c.id === id || c.course?.id === id);

      // If structure is { course: {...}, progress: 50 }
      if (myEnrollment) {
        if (myEnrollment.course) {
          setEnrollment({ ...myEnrollment.course, progress: myEnrollment.progress });
        } else {
          setEnrollment(myEnrollment);
        }
      }

    } catch (error) {
      console.error("Failed to load dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>;
  if (!course) return <div className="p-10 text-white">{t('courseDashboard.courseNotFound')}</div>;

  const progress = enrollment?.progress || 0;
  // Calculate completed modules based on progress roughly or logic if backend sends it
  const completedModules = Math.floor((progress / 100) * (course.sections?.length || 1));

  // Find first unfinished lesson for "Up Next"
  // This is a naive client-side check. Ideally backend sends "nextLessonId"
  let nextLesson = null;
  let nextSection = null;
  if (course.sections && course.sections.length > 0) {
    // Just take the first lesson of the first section for now as default
    // Or if we had detailed progress per lesson, we'd find the first !completed
    nextSection = course.sections[0];
    nextLesson = nextSection.lessons?.[0];
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto no-scrollbar animate-fade-in-up">
      <header className="px-8 pt-8 pb-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
          <Link to="/my-courses" className="hover:text-primary transition-colors">{t('courseDashboard.myCourses')}</Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-white">{course.title}</span>
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight font-display">{t('courseDashboard.title')}</h2>
      </header>

      <div className="flex flex-col lg:flex-row p-8 gap-8 pt-4">
        <div className="flex-1 flex flex-col gap-6 max-w-5xl">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel glass-edge rounded-2xl p-6 relative overflow-hidden group border-white/10">
              <div className="absolute -right-4 -top-4 size-20 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all"></div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-4">{t('courseDashboard.totalProgress')}</p>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-white">{progress}<span className="text-primary text-lg">%</span></span>
                <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">insights</span>
                </div>
              </div>
              <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary shadow-[0_0_8px_rgba(19,236,200,0.8)]" style={{ width: `${progress}%` }}></div>
              </div>
            </div>

            {/* Conditional "Next Live Session" only if course is LIVE or HYBRID */}
            {['LIVE', 'HYBRID'].includes(course.format) && (
              <div className="glass-panel glass-edge rounded-2xl p-6 relative overflow-hidden group border-white/10">
                <div className="absolute -right-4 -top-4 size-20 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all"></div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-4">{t('courseDashboard.nextLiveSession')}</p>
                <div className="flex items-end justify-between">
                  <span className="text-xl font-black text-white leading-tight">{t('courseDashboard.checkCalendar')} <span className="block text-[10px] text-slate-500 font-medium">{t('courseDashboard.comingSoon')}</span></span>
                  <div className="size-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-purple-400">event</span>
                  </div>
                </div>
              </div>
            )}

            <div className="glass-panel glass-edge rounded-2xl p-6 relative overflow-hidden group border-white/10">
              <div className="absolute -right-4 -top-4 size-20 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all"></div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-4">{t('courseDashboard.modulesCompleted')}</p>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-white">{completedModules}<span className="text-slate-500 text-lg">/{course.sections?.length || 0}</span></span>
                <div className="size-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-400">check_circle</span>
                </div>
              </div>
            </div>

            <div className="glass-panel glass-edge rounded-2xl p-6 relative overflow-hidden group border-white/10">
              <div className="absolute -right-4 -top-4 size-20 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all"></div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-4">{t('courseDashboard.certificatesEarned')}</p>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-white">{progress >= 100 ? 1 : 0}</span>
                <div className="size-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-amber-400">workspace_premium</span>
                </div>
              </div>
            </div>
          </div>

          {/* Continue Learning Banner */}
          <div className="glass-panel glass-edge rounded-3xl p-8 relative overflow-hidden border-l-4 border-l-primary border-white/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">{t('courseDashboard.upNext')}</span>
                  <h3 className="text-2xl font-black text-white mt-3 tracking-tight font-display">
                    {nextSection ? nextSection.title : t('courseDashboard.startLearning')}
                  </h3>
                  <p className="text-slate-400 mt-1">
                    {nextLesson ? nextLesson.title : t('courseDashboard.introduction')}
                  </p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <button
                  onClick={() => navigate(`/classroom/${id}`)}
                  className="w-full md:w-auto px-10 py-4 rounded-xl bg-primary text-scuti-dark font-black shadow-neon hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 uppercase tracking-tight text-lg"
                >
                  {t('courseDashboard.continueLearning')}
                  <span className="material-symbols-outlined font-black">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          {/* Curriculum */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel glass-edge rounded-3xl p-6 border-white/5">
              <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">list_alt</span>
                {t('courseDashboard.currentCurriculum')}
              </h4>
              <div className="space-y-3">
                {course.sections && course.sections.map((section: any, idx: number) => (
                  <div key={section.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="material-symbols-outlined text-slate-500 fill-current">
                      {idx < completedModules ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-300">{section.title}</p>
                      <p className="text-xs text-gray-500">{section.lessons?.length || 0} {t('courseDashboard.lessons')}</p>
                    </div>
                  </div>
                ))}
                {(!course.sections || course.sections.length === 0) && (
                  <p className="text-gray-500 italic">{t('courseDashboard.noCurriculum')}</p>
                )}
              </div>
            </div>

            {/* Learning Path Insights (Static for now, could be dynamic later) */}
            <div className="glass-panel glass-edge rounded-3xl p-6 border-white/5">
              <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">psychology</span>
                {t('courseDashboard.learningInsights')}
              </h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">{t('courseDashboard.techProficiency')}</span>
                    <span className="text-xs font-black text-primary">{Math.min(progress + 15, 100)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${Math.min(progress + 15, 100)}%` }}></div>
                  </div>
                </div>
                <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-xs text-slate-400 italic leading-relaxed">
                    {t('courseDashboard.keepUpTheGoodWork')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Activity & Milestones */}
        <aside className="w-full lg:w-96 flex flex-col gap-6">
          {/* Recent Activity (Mock for now) */}
          <div className="glass-panel glass-edge rounded-3xl p-6 border-white/5">
            <h4 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-6">{t('courseDashboard.recentActivity')}</h4>
            <div className="space-y-6">
              <p className="text-gray-500 text-sm">{t('courseDashboard.noRecentActivity')}</p>
            </div>
          </div>

          <div className="mt-auto flex flex-col items-center gap-4 text-center pb-4">
            <button className="flex items-center gap-2 text-primary text-sm font-bold hover:underline transition-all">
              <span className="material-symbols-outlined text-sm">headset_mic</span>
              {t('courseDashboard.contactMentorSupport')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDashboardPage;
