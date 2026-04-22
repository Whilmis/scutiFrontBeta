
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseService, CourseFormat } from '../services/course.service';
import { CategoryService, SkillService, Category, Skill } from '../services/skill.service';
import { useTranslation } from 'react-i18next';

const CourseInfoPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);

    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');
    const { t } = useTranslation();

    // Form State
    const [title, setTitle] = useState('');

    // Dynamic Data State
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const [selectedSkillId, setSelectedSkillId] = useState<string>('');

    // Derived state for skills based on selected category
    const availableSkills = categories.find(c => c.id === selectedCategoryId)?.skills || [];

    const [level, setLevel] = useState('PROFESSIONAL');
    const [courseType, setCourseType] = useState<CourseFormat>(CourseFormat.HYBRID);
    const [duration, setDuration] = useState('');
    const [description, setDescription] = useState('');
    const [learningOutcomes, setLearningOutcomes] = useState('');

    // Cover Image State
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setCoverImage(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    // Fetch Categories on Mount
    React.useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await CategoryService.getAll();
                setCategories(data);
                if (data.length > 0) {
                    // Optional: pre-select first category? No, let user choose.
                }
            } catch (error) {
                console.error("Failed to load categories", error);
            } finally {
                setFetchingData(false);
            }
        };
        loadCategories();
    }, []);

    // Fetch Course Draft on Mount if courseId exists
    React.useEffect(() => {
        const loadDraft = async () => {
            if (courseId) {
                try {
                    const draft = await CourseService.getCourse(courseId);
                    if (draft) {
                        setTitle(draft.title || '');
                        if (draft.category?.id) setSelectedCategoryId(draft.category.id);
                        if (draft.skill?.id) setSelectedSkillId(draft.skill.id);
                        setLevel(draft.level || 'PROFESSIONAL');
                        setCourseType(draft.type || CourseFormat.HYBRID);
                        setDescription(draft.description || '');

                        if (draft.learningOutcomes && Array.isArray(draft.learningOutcomes)) {
                            setLearningOutcomes(draft.learningOutcomes.join('\n'));
                        }

                        if (draft.coverImage) {
                            setCoverPreview(draft.coverImage);
                        }
                    }
                } catch (error) {
                    console.error("Failed to load draft", error);
                }
            }
        };
        loadDraft();
    }, [courseId]);

    const handleNext = async () => {
        if (!title || title.length < 5) {
            alert(t('courseInfo.titleMinLength'));
            return;
        }
        if (!selectedCategoryId || !selectedSkillId) {
            alert(t('courseInfo.selectCategorySkill'));
            return;
        }

        try {
            setLoading(true);
            // Construct payload
            const outcomesArray = learningOutcomes.split('\n').filter(line => line.trim().length > 0);
            const payload = {
                title,
                categoryId: selectedCategoryId, // UUID
                skillId: selectedSkillId,       // UUID
                level: level.toUpperCase(),
                type: courseType,
                description: description || `Duration: ${duration}`,
                learningOutcomes: outcomesArray
            };

            let currentCourseId = courseId;

            if (courseId) {
                // Update existing course
                await CourseService.updateCourse(courseId, payload);
                console.log('Course updated:', courseId);
            } else {
                // Create new draft
                const newCourse = await CourseService.createDraft(payload);
                console.log('Draft created:', newCourse);
                currentCourseId = newCourse.id;
            }

            // Upload cover if changed/selected (and ID is available)
            if (coverImage && currentCourseId) {
                try {
                    await CourseService.uploadCover(currentCourseId, coverImage);
                } catch (uploadError) {
                    console.error("Failed to upload cover", uploadError);
                }
            }

            // Navigate with ID
            navigate(`/create-course/curriculum?courseId=${currentCourseId}`);
        } catch (error: any) {
            console.error("Failed to save course", error);
            if (error.response?.data?.message) {
                alert(t('courseInfo.failedSaveError', { error: error.response.data.message }));
            } else {
                alert(t('courseInfo.failedSaveGeneric'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col relative overflow-y-auto no-scrollbar pb-20">
            <div className="flex-1 p-6 lg:px-10 max-w-6xl mx-auto w-full animate-fade-in-up">
                {/* Stepper */}
                <div className="mb-12 mt-4 flex items-center justify-between relative px-4 lg:px-12">
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-[1px] bg-white/10 -z-10 mx-12"></div>
                    <div className="flex flex-col items-center gap-3 relative z-10">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(19,236,200,0.4)] border-2 border-primary">
                            <span className="text-[#080E21] font-bold text-base">1</span>
                        </div>
                        <span className="text-sm font-bold text-primary tracking-wide">{t('courseInfo.stepCourseInfo')}</span>
                    </div>
                    {/* ... (Other steps remain visual) ... */}
                    <div className="flex flex-col items-center gap-3 opacity-60">
                        <div className="w-10 h-10 rounded-full bg-[#0B1120] border border-white/20 flex items-center justify-center">
                            <span className="text-gray-400 font-semibold text-base">2</span>
                        </div>
                        <span className="text-sm font-medium text-gray-500">{t('courseInfo.stepCurriculum')}</span>
                    </div>
                    <div className="flex flex-col items-center gap-3 opacity-60">
                        <div className="w-10 h-10 rounded-full bg-[#0B1120] border border-white/20 flex items-center justify-center">
                            <span className="text-gray-400 font-semibold text-base">3</span>
                        </div>
                        <span className="text-sm font-medium text-gray-500">{t('courseInfo.stepLogistics')}</span>
                    </div>
                    <div className="flex flex-col items-center gap-3 opacity-60">
                        <div className="w-10 h-10 rounded-full bg-[#0B1120] border border-white/20 flex items-center justify-center">
                            <span className="text-gray-400 font-semibold text-base">4</span>
                        </div>
                        <span className="text-sm font-medium text-gray-500">{t('courseInfo.stepReview')}</span>
                    </div>
                </div>

                <div className="glass-panel rounded-3xl p-8 lg:p-12 relative overflow-hidden">
                    <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
                    <div className="flex flex-col gap-8 relative z-10">
                        <div className="flex justify-between items-end border-b border-white/10 pb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">{t('courseInfo.basicInformation')}</h2>
                                <p className="text-gray-400 text-sm">{t('courseInfo.basicInformationDesc')}</p>
                            </div>
                            <div className="hidden sm:flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2">
                                <span className="material-icons-round text-primary text-lg">auto_awesome</span>
                                <span className="text-primary font-bold text-xs uppercase tracking-wider">{t('courseInfo.aiSuggestionsOn')}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            <div className="lg:col-span-8 space-y-8">
                                {/* Course Format Selector (New) */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.courseFormat')}</label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/10">
                                        {[
                                            {
                                                id: CourseFormat.SELF_PACED,
                                                label: t('courseInfo.formatSelfPaced'),
                                                icon: 'play_circle',
                                                desc: t('courseInfo.formatSelfPacedDesc')
                                            },
                                            {
                                                id: CourseFormat.LIVE,
                                                label: t('courseInfo.formatLive'),
                                                icon: 'videocam',
                                                desc: t('courseInfo.formatLiveDesc')
                                            },
                                            {
                                                id: CourseFormat.IN_PERSON,
                                                label: t('courseInfo.formatInPerson'),
                                                icon: 'groups',
                                                desc: t('courseInfo.formatInPersonDesc')
                                            },
                                            {
                                                id: CourseFormat.HYBRID,
                                                label: t('courseInfo.formatHybrid'),
                                                icon: 'hub',
                                                desc: t('courseInfo.formatHybridDesc')
                                            },
                                        ].map((type) => (
                                            <div key={type.id} className="relative group">
                                                <button
                                                    onClick={() => setCourseType(type.id)}
                                                    className={`w-full flex flex-col items-center justify-center gap-1 py-4 rounded-xl transition-all ${courseType === type.id ? 'bg-primary text-slate-900 font-bold shadow-lg' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
                                                >
                                                    <span className="material-symbols-outlined text-2xl">{type.icon}</span>
                                                    <span className="text-[10px] uppercase font-bold tracking-wide">{type.label}</span>
                                                </button>

                                                {/* Hover Tooltip */}
                                                <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 p-3 bg-black/90 border border-white/10 rounded-xl text-center pointer-events-none z-20 backdrop-blur-md">
                                                    <p className="text-[10px] text-gray-300 leading-relaxed font-medium">{type.desc}</p>
                                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black/90 border-r border-b border-white/10 rotate-45"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Cover Image Upload */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.courseCover')}</label>
                                    <div className="flex items-center gap-6">
                                        <div className={`w-32 h-32 rounded-xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center relative group`}>
                                            {coverPreview ? (
                                                <img src={coverPreview} alt="Cover Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="material-symbols-outlined text-gray-600 text-4xl">image</span>
                                            )}
                                            <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                                <span className="material-symbols-outlined text-white mb-1">upload</span>
                                                <span className="text-[10px] text-white font-bold uppercase">{t('courseInfo.change')}</span>
                                                <input type="file" className="hidden" accept="image/*" onChange={handleCoverChange} />
                                            </label>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-400 mb-3">{t('courseInfo.uploadCoverHelp')}</p>
                                            {!coverPreview && (
                                                <label className="inline-block bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg text-sm font-bold text-gray-300 cursor-pointer transition-colors">
                                                    {t('courseInfo.selectImage')}
                                                    <input type="file" className="hidden" accept="image/*" onChange={handleCoverChange} />
                                                </label>
                                            )}
                                            {coverPreview && (
                                                <button onClick={() => { setCoverImage(null); setCoverPreview(null); }} className="text-xs text-red-500 font-bold hover:underline">{t('courseInfo.removeImage')}</button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.courseTitle')}</label>
                                    <input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-all"
                                        placeholder={t('courseInfo.courseTitlePlaceholder')}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.category')}</label>
                                        <select
                                            value={selectedCategoryId}
                                            onChange={(e) => {
                                                setSelectedCategoryId(e.target.value);
                                                setSelectedSkillId(''); // Reset skill on category change
                                            }}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-primary transition-all [&>option]:bg-slate-900"
                                            disabled={fetchingData}
                                        >
                                            <option value="">{t('courseInfo.selectCategory')}</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.title}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.primarySkillTag')}</label>
                                        <select
                                            value={selectedSkillId}
                                            onChange={(e) => setSelectedSkillId(e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-primary transition-all [&>option]:bg-slate-900"
                                            disabled={!selectedCategoryId}
                                        >
                                            <option value="">{selectedCategoryId ? t('courseInfo.selectSkill') : t('courseInfo.chooseCategoryFirst')}</option>
                                            {availableSkills.map(skill => (
                                                <option key={skill.id} value={skill.id}>{skill.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {/* Moved Duration here to keep layout balanced if you want, or keep it separate */}
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.estimatedDuration')}</label>
                                    <input
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-all"
                                        placeholder={t('courseInfo.estimatedDurationPlaceholder')}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.description')}</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-all"
                                        rows={3}
                                        placeholder={t('courseInfo.descriptionPlaceholder')}
                                    ></textarea>
                                </div>
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">{t('courseInfo.learningOutcomes')}</label>
                                    <textarea
                                        value={learningOutcomes}
                                        onChange={(e) => setLearningOutcomes(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-all"
                                        rows={5}
                                        placeholder={t('courseInfo.learningOutcomesPlaceholder')}
                                    ></textarea>
                                </div>
                            </div>
                            <div className="lg:col-span-4 space-y-6">
                                <div className="p-6 rounded-2xl border border-white/10 bg-white/5">
                                    <label className="block text-sm font-semibold text-gray-300 mb-5">{t('courseInfo.targetAudience')}</label>
                                    <div className="space-y-3">
                                        {['BEGINNER', 'PROFESSIONAL', 'EXPERT'].map(lvl => (
                                            <label key={lvl} className={`flex items-center p-3 rounded-xl border border-white/10 hover:border-primary/50 cursor-pointer transition-colors ${level === lvl ? 'bg-primary/10 border-primary/50' : 'bg-[#080E21]/50'}`}>
                                                <input
                                                    type="radio"
                                                    name="audience"
                                                    checked={level === lvl}
                                                    onChange={() => setLevel(lvl)}
                                                    className="text-primary bg-transparent focus:ring-primary h-4 w-4 border-white/20"
                                                />
                                                <div className="ml-3">
                                                    <span className="block text-sm font-medium text-white capitalize">{lvl === 'BEGINNER' ? t('courseInfo.audienceBeginner') : lvl === 'PROFESSIONAL' ? t('courseInfo.audienceProfessional') : t('courseInfo.audienceExpert')}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end gap-4">
                    <button
                        className={`px-8 py-3 rounded-xl bg-primary text-[#080E21] font-bold shadow-[0_0_20px_rgba(19,236,200,0.3)] hover:scale-[1.02] transition-all flex items-center gap-2 ${loading ? 'opacity-70 cursor-wait' : ''}`}
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? t('courseInfo.creating') : <>{t('courseInfo.nextCurriculum')} <span className="material-symbols-outlined">arrow_forward</span></>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseInfoPage;
