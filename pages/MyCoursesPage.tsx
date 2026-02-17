import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourseService } from '../services/course.service';
// import { useAuth } from '../context/AuthContext'; // If needed for user ID, but service handles generic logic

const MyCoursesPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'taking' | 'teaching'>('taking');
    const [courses, setCourses] = useState<any[]>([]); // Use check for type mismatch
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCourses = async () => {
            setLoading(true);
            try {
                let data = [];
                if (activeTab === 'taking') {
                    data = await CourseService.getEnrolledCourses();
                    console.log("Enrolled Courses Data:", data);
                    // Spec says it returns flat array of courses.
                    // Previous fix for nested course was likely wrong if backend follows spec.
                    // If data has 'course' property, we map it, else properly use it as is.
                    if (data.length > 0 && data[0].course) {
                        data = data.map((item: any) => ({ ...item.course, progress: item.progress }));
                    }
                    // If it matches EnrolledCourse spec directly, we can use it.
                } else {
                    data = await CourseService.getTeachingCourses();
                    console.log("Teaching Courses Data:", data);
                }
                setCourses(data);
            } catch (error) {
                console.error("Failed to fetch courses", error);
                setCourses([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, [activeTab]);

    return (
        <div className="p-4 md:p-8 lg:p-10 animate-fade-in-up">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight font-display">My Courses</h1>
                    <p className="text-gray-400 mt-1 font-light">Manage your professional learning and teaching tracks</p>
                </div>
                <div className="glass-panel p-1 rounded-xl flex gap-1">
                    <button
                        onClick={() => setActiveTab('taking')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'taking' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Taking
                    </button>
                    <button
                        onClick={() => setActiveTab('teaching')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'teaching' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Teaching
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            ) : (
                <>
                    {courses.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="material-icons text-4xl text-gray-600">school</span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">No courses found</h3>
                            <p className="text-gray-400 mb-6">
                                {activeTab === 'taking'
                                    ? "You haven't enrolled in any courses yet."
                                    : "You haven't created any courses yet."}
                            </p>
                            {activeTab === 'teaching' && (
                                <button
                                    onClick={() => navigate('/create-course/info')}
                                    className="px-6 py-3 bg-primary text-scuti-dark rounded-xl font-bold uppercase tracking-wider hover:brightness-110 transition-all"
                                >
                                    Create Course
                                </button>
                            )}
                            {activeTab === 'taking' && (
                                <button
                                    onClick={() => navigate('/discovery')}
                                    className="px-6 py-3 bg-primary text-scuti-dark rounded-xl font-bold uppercase tracking-wider hover:brightness-110 transition-all"
                                >
                                    Explore Courses
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {courses.map(course => (
                                <div key={course.id} className="glass-panel rounded-3xl p-5 flex flex-col group hover:border-primary/30 transition-all">
                                    <div className="relative h-40 rounded-2xl overflow-hidden mb-4">
                                        <img
                                            src={course.coverImage || 'https://picsum.photos/seed/default/600/400'}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                            alt="Course Thumbnail"
                                        />
                                        {/* <div className="absolute top-3 right-3 bg-secondary text-scuti-dark text-[10px] font-bold px-2 py-1 rounded-md shadow-lg">PRO</div> */}
                                    </div>
                                    <h3 className="text-lg font-bold mb-2 text-white group-hover:text-primary transition-colors truncate">
                                        {course.title}
                                    </h3>
                                    {course.creator && <p className="text-xs text-gray-400 mb-2">By {course.creator.fullName}</p>}

                                    {activeTab === 'taking' && (
                                        <div className="mt-auto">
                                            <div className="flex justify-between items-center text-xs mb-2">
                                                <span className="text-gray-500">Progress</span>
                                                <span className="text-primary font-bold">{course.progress || 0}%</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div className="h-full bg-primary" style={{ width: `${course.progress || 0}%` }}></div>
                                            </div>
                                            <button
                                                onClick={() => navigate(`/course-dashboard/${course.id}`)}
                                                className="w-full mt-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-primary hover:text-scuti-dark font-bold transition-all"
                                            >
                                                Resume Learning
                                            </button>
                                        </div>
                                    )}

                                    {activeTab === 'teaching' && (
                                        <div className="mt-auto">
                                            <div className="flex gap-2 mt-4">
                                                <button
                                                    onClick={() => navigate(`/course-manage/${course.id}`)}
                                                    className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 font-bold transition-all"
                                                >
                                                    Manage
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/create-course/info?edit=${course.id}`)} /* Mock edit link */
                                                    className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                                                >
                                                    <span className="material-icons text-sm">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Add New Card only for Teaching tab */}
                            {activeTab === 'teaching' && (
                                <div
                                    onClick={() => navigate('/create-course/info')}
                                    className="border-2 border-dashed border-white/10 rounded-3xl p-5 flex flex-col items-center justify-center text-center group hover:border-primary transition-all cursor-pointer bg-white/[0.01] min-h-[300px]"
                                >
                                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-scuti-dark transition-all">
                                        <span className="material-icons text-3xl">add</span>
                                    </div>
                                    <h3 className="text-lg font-bold mb-1">Create New Course</h3>
                                    <p className="text-sm text-gray-500 max-w-[180px]">Design your curriculum and start teaching.</p>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default MyCoursesPage;
