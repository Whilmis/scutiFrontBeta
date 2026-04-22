import React, { useEffect, useState } from 'react';
import { Course } from '../types';
import { CourseService } from '../services/course.service';
import { useTranslation } from 'react-i18next';

interface ShareCourseModalProps {
    onClose: () => void;
    onSelect: (course: Course) => void;
}

const ShareCourseModal: React.FC<ShareCourseModalProps> = ({ onClose, onSelect }) => {
    const { t } = useTranslation();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Assuming getting creating courses or all available active courses
        CourseService.getTeachingCourses()
            .then((data) => {
                setCourses(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
            <div className="bg-[#12121A] border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                    <div>
                        <h3 className="text-xl font-bold text-white font-display flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">school</span>
                            {t('shareCourseModal.title')}
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">{t('shareCourseModal.subtitle')}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {/* Course List */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-10 opacity-50">
                            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-sm">{t('shareCourseModal.loading')}</p>
                        </div>
                    ) : courses.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">
                            <span className="material-symbols-outlined text-4xl mb-3 opacity-50">inventory_2</span>
                            <p>{t('shareCourseModal.noCourses')}</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {courses.map((course) => (
                                <button
                                    key={course.id}
                                    onClick={() => onSelect(course)}
                                    className="w-full text-left bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4 hover:border-primary/50 hover:bg-white/10 transition-all group"
                                >
                                    <img
                                        src={course.coverImage || `https://picsum.photos/seed/${course.id}/200/200`}
                                        alt={course.title}
                                        className="w-16 h-16 rounded-xl object-cover"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-white truncate group-hover:text-primary transition-colors">{course.title}</h4>
                                        <p className="text-xs text-gray-400 truncate mt-1">{course.description || 'No description provided.'}</p>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-[10px] font-black tracking-widest uppercase text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                                {course.price > 0 ? `$${course.price}` : 'FREE'}
                                            </span>
                                            <span className="text-[10px] text-gray-500 flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[12px]">star</span>
                                                {course.averageRating || 'New'}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShareCourseModal;
