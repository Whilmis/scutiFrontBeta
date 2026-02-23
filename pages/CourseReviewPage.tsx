
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import { useTranslation } from 'react-i18next';

const CourseReviewPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');
    const [course, setCourse] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);
    const { t } = useTranslation();

    useEffect(() => {
        if (courseId) {
            loadCourse();
        }
    }, [courseId]);

    const loadCourse = async () => {
        try {
            const data = await CourseService.getCourse(courseId!);
            setCourse(data);
        } catch (error) {
            console.error("Failed to load course", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async () => {
        if (!courseId) return;
        try {
            setPublishing(true);
            await CourseService.publish(courseId);
            // Redirect to dashboard or success page
            navigate('/dashboard'); // Or '/courses'
            alert(t('courseReview.publishSuccess'));
        } catch (error) {
            console.error("Failed to publish", error);
            alert(t('courseReview.publishFailed'));
        } finally {
            setPublishing(false);
        }
    };

    if (!courseId) return <div className="p-10 text-white">{t('courseReview.courseIdMissing')}</div>;
    if (loading) return <div className="p-10 text-white">{t('courseReview.loadingCourseDetails')}</div>;

    return (
        <div className="flex flex-col relative overflow-y-auto no-scrollbar pb-20">
            <main className="flex-grow flex justify-center py-8 px-4">
                <div className="max-w-[1024px] w-full space-y-8 animate-fade-in-up">
                    <div className="space-y-3">
                        <div className="flex justify-between items-baseline">
                            <p className="text-primary text-[10px] font-bold tracking-widest uppercase">{t('courseReview.step4of4')}</p>
                            <p className="text-white text-sm font-bold uppercase tracking-widest">{t('courseReview.reviewAndPublish')}</p>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-full shadow-[0_0_10px_rgba(19,236,200,0.5)]"></div>
                        </div>
                    </div>

                    <h1 className="text-4xl font-black font-display text-white">{t('courseReview.reviewYourCourse')}</h1>

                    <div className="glass-panel rounded-3xl border-white/10 p-8 lg:p-10 space-y-8 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-80 aspect-video rounded-2xl bg-slate-800 relative overflow-hidden border border-white/10 shadow-2xl">
                                {course?.coverImage ? (
                                    <img
                                        src={course.coverImage}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                        <span className="material-symbols-outlined text-white/20 text-5xl">image</span>
                                    </div>
                                )}
                                <div className="absolute bottom-3 right-3 bg-black/80 px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest border border-white/10">{t('courseReview.preview')}</div>
                            </div>
                            <div className="flex-1 space-y-4">
                                <div className="flex gap-2">
                                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase border border-primary/20 tracking-wider">
                                        {course?.category || t('courseReview.category')}
                                    </span>
                                </div>
                                <h3 className="text-3xl font-bold text-white leading-tight">{course?.title || t('courseReview.untitledCourse')}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed font-light">
                                    {course?.description || t('courseReview.noDescriptionProvided')}
                                </p>

                                {/* Dynamic Tags row */}
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {course?.level && (
                                        <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-300 font-bold uppercase tracking-wider">
                                            {course.level}
                                        </span>
                                    )}
                                    {course?.type && (
                                        <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-300 font-bold uppercase tracking-wider">
                                            {course.type.replace('_', ' ')}
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5">
                                    <div>
                                        <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest mb-1">{t('courseReview.items')}</p>
                                        <p className="font-bold flex items-center gap-1.5 text-white">
                                            <span className="material-symbols-outlined text-primary text-lg">layers</span> {course?.sections?.length || 0} {t('courseReview.sections')}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest mb-1">{t('courseReview.enrollmentPrice')}</p>
                                        <p className="font-bold flex items-center gap-1.5 text-white">
                                            <span className="material-symbols-outlined text-primary text-lg">payments</span>
                                            {course?.price ? `$${course.price} ${course.currency || 'USD'}` : t('courseReview.free')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Learning Outcomes Preview */}
                        {course?.learningOutcomes && course.learningOutcomes.length > 0 && (
                            <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
                                <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">{t('courseReview.whatStudentsWillLearn')}</h4>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {course.learningOutcomes.map((outcome: string, idx: number) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-400">
                                            <span className="material-symbols-outlined text-primary text-sm mt-0.5">check_circle</span>
                                            {outcome}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Validation Display */}
                        {(!course?.title || !course?.categoryId || (!course?.price && course?.price !== 0) || !course.startDate) && (
                            <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-2xl space-y-4 relative overflow-hidden">
                                <div className="flex items-center gap-3 relative z-10">
                                    <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/20">
                                        <span className="material-symbols-outlined text-xl">warning</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-white">{t('courseReview.incompleteDetails')}</p>
                                        <div className="text-[10px] text-red-400 font-bold uppercase tracking-widest flex flex-col gap-1 mt-1">
                                            {!course?.title && <span>{t('courseReview.missingTitle')}</span>}
                                            {!course?.categoryId && <span>{t('courseReview.missingCategory')}</span>}
                                            {(!course?.price && course?.price !== 0) && <span>{t('courseReview.missingPrice')}</span>}
                                            {/* Add more checks as needed */}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center pt-6 pb-20 gap-6">
                        <button className="text-slate-400 hover:text-white flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest" onClick={() => navigate(`/create-course/logistics?courseId=${courseId}`)}>
                            <span className="material-symbols-outlined">arrow_back</span> {t('courseReview.backToLogistics')}
                        </button>
                        <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto">
                            <button
                                className={`w-full sm:w-auto bg-primary text-slate-900 px-12 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(19,236,200,0.3)] hover:scale-[1.02] transition-transform ${publishing ? 'opacity-70 cursor-wait' : ''}`}
                                onClick={handlePublish}
                                disabled={publishing}
                            >
                                {publishing ? t('courseReview.publishing') : t('courseReview.publishCourse')}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CourseReviewPage;
