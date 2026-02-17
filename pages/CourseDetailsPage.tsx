
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import { useAuth } from '../context/AuthContext';
import { OrderService } from '../services/order.service';
import PaymentModal from '../components/PaymentModal';
import { Order, OrderStatus } from '../types';

type TabType = 'description' | 'curriculum' | 'instructors' | 'reviews';

const CourseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('description');
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user: currentUser, isAuthenticated } = useAuth();

  // Payment & Enrollment State
  const [enrollmentStatus, setEnrollmentStatus] = useState<OrderStatus | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const fetchCourseData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [courseData, ordersData] = await Promise.all([
        CourseService.getCourse(id),
        isAuthenticated ? OrderService.getMyOrders().catch(() => []) : Promise.resolve([])
      ]);

      setCourse(courseData);

      if (ordersData && ordersData.length > 0) {
        const myOrder = ordersData.find((o: Order) => o.courseId === id);
        if (myOrder) {
          setEnrollmentStatus(myOrder.status);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const handleEnrollClick = () => {
    if (!currentUser) {
      // Redirect to login or show login modal (assuming logic exists, otherwise alert)
      alert("Please log in to enroll.");
      return;
    }

    if (course.creator?.id === currentUser.id) {
      alert("You are the creator of this course.");
      return;
    }

    setShowPaymentModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-scuti-dark text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="font-bold tracking-widest uppercase text-xs">Loading Spectrum Data...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex items-center justify-center h-full bg-scuti-dark text-white">
        <div className="text-center">
          <h1 className="text-4xl font-black mb-4">404</h1>
          <p className="text-gray-400 mb-6">{error || 'Course not found'}</p>
          <Link to="/discovery" className="px-6 py-3 bg-primary text-black font-bold rounded-xl uppercase tracking-widest text-xs">Return to Discovery</Link>
        </div>
      </div>
    );
  }

  const tabs: { id: TabType; label: string }[] = [
    { id: 'description', label: 'Description' },
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'instructors', label: 'Instructors' },
    { id: 'reviews', label: 'Reviews' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto no-scrollbar bg-space-gradient">
      {/* Sub-Navigation Tabs */}
      <div className="sticky top-0 z-30 px-6 lg:px-10 py-4 backdrop-blur-md">
        <div className="glass-panel rounded-2xl flex items-center px-6 gap-8 h-16 border-white/10 shadow-xl">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`h-full flex items-center text-sm font-bold tracking-wide transition-all border-b-2 ${activeTab === tab.id
                ? 'text-white border-primary shadow-[0_4px_10px_-4px_rgba(19,236,200,0.6)]'
                : 'text-gray-400 hover:text-white border-transparent'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero / Header Section overlaying the content slightly or separate? For now keeping structure */}

      <div className="flex flex-1 px-6 lg:px-10 gap-10 pb-20 max-w-[1600px] mx-auto w-full mt-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-10 animate-fade-in-up">
          {activeTab === 'description' && <CourseDescriptionTab course={course} />}
          {activeTab === 'curriculum' && <CourseCurriculumTab course={course} />}
          {activeTab === 'instructors' && <CourseInstructorTab course={course} />}
          {activeTab === 'reviews' && <CourseReviewsTab course={course} />}
        </div>

        {/* Right Sticky Enrollment Panel */}
        <aside className="w-[380px] hidden xl:flex flex-col gap-6 shrink-0 relative">
          <div className="sticky top-28 glass-panel rounded-[2rem] p-8 shadow-2xl border-white/10 overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors"></div>

            <div className="aspect-video w-full rounded-2xl bg-scuti-midnight relative overflow-hidden group/video border border-white/10 mb-8">
              <img
                src={course.coverImage || "https://picsum.photos/seed/course-preview/800/450"}
                className="w-full h-full object-cover transition-transform duration-700 group-hover/video:scale-110"
                alt="Course Preview"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover/video:bg-black/20 transition-all cursor-pointer">
                <div className="size-16 rounded-full bg-primary/20 backdrop-blur-md border border-primary/50 flex items-center justify-center shadow-[0_0_30px_rgba(19,236,200,0.3)]">
                  <span className="material-icons-round text-primary text-4xl">play_arrow</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-white text-5xl font-black font-display tracking-tighter italic tracking-tight">{course.price || 0}</span>
                <span className="text-primary font-black text-xl tracking-widest">{course.currency || 'SCT'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-4 mb-8">
              {enrollmentStatus === OrderStatus.COMPLETED ? (
                <button className="w-full bg-green-500 text-[#080E21] py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:brightness-110 transition-all shadow-lg">
                  Go to Course
                </button>
              ) : enrollmentStatus === OrderStatus.PENDING ? (
                <button disabled className="w-full bg-yellow-500/20 text-yellow-500 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border border-yellow-500/50 cursor-not-allowed">
                  Enrollment Pending
                </button>
              ) : (
                <button
                  onClick={handleEnrollClick}
                  className="w-full bg-primary py-5 rounded-2xl text-scuti-dark font-black text-xs uppercase tracking-[0.2em] hover:brightness-110 transition-all shadow-[0_20px_40px_-10px_rgba(19,236,200,0.4)]"
                >
                  Enroll Now
                </button>
              )}
              <button className="w-full border border-white/10 bg-white/5 py-5 rounded-2xl text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-white/10 transition-all">Propose Swap</button>
            </div>

            <div className="pt-8 border-t border-white/10 space-y-4">
              <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Course Assets included</h4>
              <ul className="space-y-4">
                {[
                  { icon: 'video_library', text: `${course.sections?.reduce((acc: number, s: any) => acc + (s.lessons?.length || 0), 0) || 0} Lessons` },
                  { icon: 'description', text: 'Course Resources' },
                  { icon: 'workspace_premium', text: 'Scuti Verified Certificate' }
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-sm text-gray-300">
                    <span className="material-symbols-outlined text-primary text-xl">{item.icon}</span>
                    <span className="font-medium">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
      {showPaymentModal && currentUser && (
        <PaymentModal
          course={course}
          userBalance={currentUser.coinsBalance || 0}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            // Refresh data to show enrollment
            fetchCourseData();
          }}
        />
      )}
    </div>
  );
};

const CourseDescriptionTab = ({ course }: { course: any }) => (
  <div className="space-y-10">
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {course.category && (
          <span className="text-[10px] bg-white/10 text-white px-4 py-1.5 rounded-full border border-white/20 uppercase tracking-[0.2em] font-black">{course.category.title}</span>
        )}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          <span className="text-[10px] text-primary font-black uppercase tracking-[0.2em]">{course.level || 'All Levels'}</span>
        </div>
      </div>
      <h2 className="text-white text-5xl lg:text-7xl font-black leading-tight tracking-tight font-display">{course.title}</h2>
    </div>

    <section className="glass-panel rounded-3xl p-10 border-white/5 bg-white/[0.02]">
      <h3 className="text-white text-2xl font-black mb-8 flex items-center gap-4 uppercase tracking-tight">
        <span className="w-2 h-8 bg-primary rounded-full shadow-[0_0_15px_rgba(19,236,200,0.6)]"></span>
        Course Description
      </h3>
      <div className="p-8 rounded-2xl border border-white/5 bg-white/[0.01]">
        <p className="text-gray-300 text-lg leading-relaxed font-medium whitespace-pre-wrap">
          {course.description || "No description provided."}
        </p>
      </div>
    </section>

    {/* Dynamic Skills/Learning Outcomes could go here if in DB, for now placeholder matches UI but using static list as generic filler if missing */}
    <section className="glass-panel rounded-3xl p-10 border-white/5 bg-white/[0.02]">
      <h3 className="text-white text-2xl font-black mb-8 flex items-center gap-4 uppercase tracking-tight">
        <span className="w-2 h-8 bg-primary rounded-full shadow-[0_0_15px_rgba(19,236,200,0.6)]"></span>
        What You'll Learn
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(course.outcomes || [
          "Master key concepts in this field.",
          "Build practical projects to showcase your skills.",
          "Understand industry best practices.",
          "Collaborate effectively with peers."
        ]).map((item: string, idx: number) => (
          <div key={idx} className="flex gap-4 p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/20 transition-all group">
            <span className="material-symbols-outlined text-primary font-black group-hover:scale-110 transition-transform">check_circle</span>
            <p className="text-sm text-gray-200 font-semibold leading-relaxed">{item}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const CourseCurriculumTab = ({ course }: { course: any }) => (
  <div className="space-y-10">
    <header className="flex flex-col gap-4">
      <h1 className="text-5xl font-black tracking-tighter text-white font-display">Curriculum Structure</h1>
      <p className="text-lg text-gray-400 font-medium leading-relaxed max-w-2xl">A curated roadmap designed to take you from foundational concepts to complex system architectures.</p>
    </header>

    <section className="flex flex-col gap-8">
      {(!course.sections || course.sections.length === 0) && (
        <div className="text-gray-500 text-center py-10">No sections defined yet.</div>
      )}
      {course.sections?.map((section: any, idx: number) => (
        <div key={section.id || idx} className="glass-panel rounded-[2rem] p-8 lg:p-10 flex flex-col gap-8 border-white/5 bg-white/[0.01]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="size-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black text-xl">0{idx + 1}</div>
              <div>
                <h3 className="text-2xl font-black tracking-tight text-white">{section.title}</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mt-1">{section.lessons?.length || 0} LESSONS</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-600">expand_more</span>
          </div>

          <div className="flex flex-col gap-4">
            {section.lessons?.map((lesson: any, lessonIdx: number) => (
              <div key={lesson.id || lessonIdx} className="bg-white/5 hover:bg-white/[0.08] border border-white/5 rounded-2xl p-6 flex items-center justify-between group cursor-pointer transition-all">
                <div className="flex items-center gap-6">
                  <div className={`size-14 rounded-xl flex items-center justify-center transition-all bg-white/5 border border-white/10 text-gray-600`}>
                    <span className="material-symbols-outlined text-3xl">lock</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-white group-hover:text-primary transition-colors">{lesson.title}</h4>
                    <p className="text-sm text-gray-500 font-medium">{lesson.contentType || 'Lesson'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-gray-500 uppercase tracking-widest">{lesson.duration || '15:00'}</span>
                </div>
              </div>
            ))}
            {(!section.lessons || section.lessons.length === 0) && (
              <div className="text-gray-500 text-xs pl-20">No lessons in this section.</div>
            )}
          </div>
        </div>
      ))}
    </section>
  </div>
);

const CourseInstructorTab = ({ course }: { course: any }) => (
  <div className="space-y-8 max-w-4xl">
    <div className="glass-panel rounded-[2.5rem] p-10 relative overflow-hidden border-white/5 bg-white/[0.02]">
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 blur-[120px] rounded-full -mr-32 -mt-32"></div>
      <div className="flex flex-col md:flex-row gap-10 items-start relative z-10">
        <div className="relative shrink-0">
          <div className="size-48 rounded-[2rem] glass-panel p-2 border-primary/20">
            <img
              className="w-full h-full rounded-[1.5rem] object-cover"
              src={course.creator?.avatar || "https://picsum.photos/seed/instructor/200/200"}
              alt="Instructor"
            />
          </div>
          <div className="absolute -bottom-4 -right-4 bg-primary text-scuti-dark size-12 rounded-2xl flex items-center justify-center border-4 border-scuti-dark shadow-xl">
            <span className="material-symbols-outlined font-black text-2xl">verified</span>
          </div>
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tight font-display italic">{course.creator?.fullName || 'Unknown Instructor'}</h2>
              <p className="text-primary font-bold mt-1 text-lg">Creator</p>
            </div>
            <button className="px-8 py-2.5 rounded-xl border border-primary/30 text-primary text-sm font-black uppercase tracking-widest hover:bg-primary hover:text-scuti-dark transition-all active:scale-95">Follow</button>
          </div>
          <div className="flex gap-8 pt-4">
            <span className="flex items-center gap-2 text-gray-400 text-sm font-medium">
              <span className="material-symbols-outlined text-primary">location_on</span>
              Global
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const CourseReviewsTab = ({ course }: { course: any }) => (
  <div className="space-y-10 max-w-4xl">
    <header>
      <h1 className="text-white tracking-tighter text-5xl font-black uppercase italic font-display">Reviews & Feedback</h1>
    </header>
    <div className="glass-panel rounded-[2.5rem] p-12 border-white/5 bg-white/[0.02]">
      <div className="text-center text-gray-400">
        No reviews yet. Be the first to review!
      </div>
    </div>
  </div>
);

export default CourseDetailsPage;
