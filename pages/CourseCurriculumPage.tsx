
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import { useTranslation } from 'react-i18next';

const CourseCurriculumPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');
    const [sections, setSections] = useState<{ id: string, title: string, lessons: any[] }[]>([]);
    const [loading, setLoading] = useState(false);
    const { t } = useTranslation();

    // Simple state for creating a section (could be a modal)
    const [isCreatingSection, setIsCreatingSection] = useState(false);
    const [newSectionTitle, setNewSectionTitle] = useState('');

    useEffect(() => {
        const fetchSections = async () => {
            if (!courseId) return;
            try {
                setLoading(true);
                const course = await CourseService.getCourse(courseId);
                if (course && course.sections) {
                    // Sort sections by order if needed, assuming backend sends them
                    setSections(course.sections);
                }
            } catch (error) {
                console.error("Failed to load sections", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSections();
    }, [courseId]);

    const handleCreateSection = async () => {
        if (!courseId || !newSectionTitle) return;

        try {
            setLoading(true);
            const newSection = await CourseService.addSection(courseId, newSectionTitle, sections.length + 1);
            setSections([...sections, { ...newSection, lessons: [] }]);
            setNewSectionTitle('');
            setIsCreatingSection(false);
        } catch (error) {
            console.error("Failed to add section", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSection = async (sectionId: string) => {
        if (!window.confirm(t('courseCurriculum.confirmDeleteSection'))) return;
        try {
            await CourseService.deleteSection(sectionId);
            setSections(sections.filter(s => s.id !== sectionId));
        } catch (error) {
            console.error("Failed to delete section", error);
            alert(t('courseCurriculum.failedDeleteSectionAlert'));
        }
    };

    const handleDeleteLesson = async (sectionId: string, lessonId: string) => {
        if (!window.confirm(t('courseCurriculum.confirmDeleteLesson'))) return;
        try {
            await CourseService.deleteLesson(lessonId);
            setSections(sections.map(s => {
                if (s.id === sectionId) {
                    return { ...s, lessons: s.lessons.filter((l: any) => l.id !== lessonId) };
                }
                return s;
            }));
        } catch (error) {
            console.error("Failed to delete lesson", error);
            alert(t('courseCurriculum.failedDeleteLessonAlert'));
        }
    };

    if (!courseId) {
        return <div className="p-10 text-white">{t('courseCurriculum.courseIdMissing')}</div>;
    }

    return (
        <div className="flex flex-col relative overflow-y-auto no-scrollbar pb-20">
            <div className="flex-1 p-6 lg:p-10 max-w-5xl mx-auto w-full animate-fade-in-up">
                {/* Stepper Display - Same abstraction */}
                <div className="mb-12">
                    <div className="relative px-8 lg:px-16 flex justify-between">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-white/10 rounded-full -z-10 -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 w-[38%] h-1 bg-primary rounded-full -z-10 -translate-y-1/2"></div>

                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center bg-primary/20 text-primary">
                                <span className="material-symbols-outlined text-xs">check</span>
                            </div>
                            <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{t('courseCurriculum.stepInfo')}</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-slate-900 font-bold text-sm shadow-[0_0_15px_rgba(19,236,200,0.4)]">2</div>
                            <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{t('courseCurriculum.stepCurriculum')}</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 opacity-40">
                            <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-white/10 flex items-center justify-center text-gray-500 font-bold text-sm">3</div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t('courseCurriculum.stepLogistics')}</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 opacity-40">
                            <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-white/10 flex items-center justify-center text-gray-500 font-bold text-sm">4</div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t('courseCurriculum.stepReview')}</span>
                        </div>
                    </div>
                </div>

                <div className="glass-panel rounded-3xl p-8 shadow-2xl space-y-6">
                    <div className="flex justify-between items-center border-b border-white/10 pb-6">
                        <h2 className="text-2xl font-bold text-white">{t('courseCurriculum.courseContent')}</h2>
                        <button
                            onClick={() => setIsCreatingSection(!isCreatingSection)}
                            className="bg-primary text-slate-900 px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
                        >
                            <span className="material-symbols-outlined">add</span> {t('courseCurriculum.createSection')}
                        </button>
                    </div>

                    {isCreatingSection && (
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10 animate-fade-in-up">
                            <input
                                autoFocus
                                value={newSectionTitle}
                                onChange={(e) => setNewSectionTitle(e.target.value)}
                                placeholder={t('courseCurriculum.enterSectionTitle')}
                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white mb-2"
                            />
                            <div className="flex gap-2 justify-end">
                                <button onClick={() => setIsCreatingSection(false)} className="text-gray-400 text-sm px-3 py-1">{t('courseCurriculum.cancel')}</button>
                                <button onClick={handleCreateSection} className="bg-primary text-slate-900 px-4 py-1 rounded-lg text-sm font-bold">{t('courseCurriculum.save')}</button>
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        {sections.map((section, idx) => (
                            <div key={section.id || idx} className="glass-card-style rounded-2xl overflow-hidden border border-white/10">
                                <div className="p-5 flex items-center justify-between bg-white/5">
                                    <div className="flex items-center gap-4">
                                        <span className="material-symbols-outlined text-gray-500 cursor-move">drag_indicator</span>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">{t('courseCurriculum.section')} {idx + 1}: {section.title}</h3>
                                            <p className="text-xs text-gray-400">{section.lessons?.length || 0} {t('courseCurriculum.lessons')}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => navigate(`/create-course/editor?courseId=${courseId}&sectionId=${section.id}`)}
                                            className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-xs font-bold text-primary flex items-center gap-1"
                                        >
                                            <span className="material-symbols-outlined text-sm">add</span> {t('courseCurriculum.addLesson')}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSection(section.id)}
                                            className="p-2 hover:bg-red-500/10 rounded-lg group transition-colors"
                                            title={t('courseCurriculum.deleteSection')}
                                        >
                                            <span className="material-symbols-outlined text-gray-500 group-hover:text-red-500 text-lg">delete</span>
                                        </button>
                                    </div>
                                </div>
                                {/* Lessons List */}
                                <div className="bg-[#0B1120]/30 divide-y divide-white/5">
                                    {section.lessons && section.lessons.map((lesson: any, lIdx: number) => (
                                        <div key={lesson.id || lIdx} className="p-4 pl-12 flex items-center justify-between hover:bg-white/5 transition-colors group">
                                            <div className="flex items-center gap-3">
                                                <span className="material-symbols-outlined text-gray-600 text-sm">play_circle</span>
                                                <span className="text-gray-300 text-sm">{lesson.title}</span>
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-500 uppercase">{lesson.type}</span>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => navigate(`/create-course/editor?courseId=${courseId}&sectionId=${section.id}&lessonId=${lesson.id}`)}
                                                    className="p-1.5 hover:bg-white/10 rounded-md"
                                                >
                                                    <span className="material-symbols-outlined text-gray-400 text-sm">edit</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteLesson(section.id, lesson.id)}
                                                    className="p-1.5 hover:bg-red-500/10 rounded-md"
                                                >
                                                    <span className="material-symbols-outlined text-gray-400 hover:text-red-500 text-sm">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {(!section.lessons || section.lessons.length === 0) && (
                                        <div className="p-4 pl-12 text-sm text-gray-600 italic">{t('courseCurriculum.noLessonsYet')}</div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {sections.length === 0 && !isCreatingSection && (
                            <div className="text-center py-10 text-gray-500">
                                {t('courseCurriculum.noSectionsYet')}
                            </div>
                        )}

                        {/* Static Example for Demo Visualization if empty and not creating */}
                        {sections.length === 0 && !isCreatingSection && (
                            <div className="opacity-50 pointer-events-none">
                                <div className="glass-card-style rounded-2xl overflow-hidden border border-white/10">
                                    <div className="p-5 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <span className="material-symbols-outlined text-gray-500">drag_indicator</span>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-300">{t('courseCurriculum.exampleSection')}</h3>
                                                <p className="text-xs text-gray-500">0 {t('courseCurriculum.lessons')}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-between items-center mt-8">
                    <button className="text-gray-400 hover:text-white flex items-center gap-2 font-medium" onClick={() => navigate(`/create-course/info?courseId=${courseId}`)}>
                        <span className="material-symbols-outlined">arrow_back</span> {t('courseCurriculum.previous')}
                    </button>
                    <button
                        className="bg-primary text-slate-900 px-8 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(19,236,200,0.3)] flex items-center gap-2 hover:scale-[1.02] transition-transform"
                        onClick={() => navigate(`/create-course/logistics?courseId=${courseId}`)}
                    >
                        {t('courseCurriculum.nextLogistics')} <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseCurriculumPage;
