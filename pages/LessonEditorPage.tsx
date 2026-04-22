
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import LocationPicker from '../components/LocationPicker';
import { useTranslation } from 'react-i18next';

const LessonEditorPage: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');
    const sectionId = searchParams.get('sectionId');
    const lessonId = searchParams.get('lessonId');

    // Loading State
    const [loadingLesson, setLoadingLesson] = useState(false);

    // State
    const [title, setTitle] = useState('');
    const [lessonType, setLessonType] = useState<'VIDEO' | 'LIVE' | 'WORKSHOP' | 'TEXT'>('VIDEO');

    // Video State
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [existingVideoUrl, setExistingVideoUrl] = useState<string | null>(null);

    // Logistics State
    const [startDate, setStartDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [duration, setDuration] = useState('');
    const [meetingUrl, setMeetingUrl] = useState('');
    const [address, setAddress] = useState('');
    const [latitude, setLatitude] = useState<number | undefined>(undefined);
    const [longitude, setLongitude] = useState<number | undefined>(undefined);
    const [summary, setSummary] = useState('');

    const [materialFile, setMaterialFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'video' | 'material') => {
        if (e.target.files && e.target.files[0]) {
            if (type === 'video') setVideoFile(e.target.files[0]);
            else setMaterialFile(e.target.files[0]);
        }
    };

    // Fetch Lesson Data if Editing
    React.useEffect(() => {
        const fetchLesson = async () => {
            if (!lessonId) return;
            try {
                setLoadingLesson(true);
                const lesson = await CourseService.getLesson(lessonId);

                // Populate State
                setTitle(lesson.title);
                setLessonType(lesson.type);
                setSummary(lesson.summary || '');
                if (lesson.duration) setDuration(lesson.duration.toString());

                if (lesson.startDate) {
                    const dateObj = new Date(lesson.startDate);
                    setStartDate(dateObj.toISOString().split('T')[0]);
                    setStartTime(dateObj.toTimeString().slice(0, 5));
                }

                if (lesson.type === 'LIVE') {
                    setMeetingUrl(lesson.meetingUrl || '');
                }

                if (lesson.type === 'WORKSHOP') {
                    setAddress(lesson.address || '');
                    setLatitude(lesson.latitude);
                    setLongitude(lesson.longitude);
                }

            } catch (error) {
                console.error("Failed to load lesson", error);
                alert("Failed to load lesson data.");
            } finally {
                setLoadingLesson(false);
            }
        };

        fetchLesson();
    }, [lessonId]);

    const handleSave = async () => {
        if (!sectionId || !title) {
            alert("Please provide a title.");
            return;
        }

        try {
            setUploading(true);

            // Combine Date and Time
            let finalStartDate: string | undefined = undefined;
            if (startDate && startTime) {
                finalStartDate = new Date(`${startDate}T${startTime}`).toISOString();
            }

            // 1. Create OR Update Lesson
            let currentLessonId = lessonId;

            if (lessonId) {
                // UPDATE
                await CourseService.updateLesson(lessonId, {
                    title,
                    type: lessonType,
                    duration: duration ? parseInt(duration) : undefined,
                    summary,
                    startDate: finalStartDate,
                    meetingUrl: lessonType === 'LIVE' ? meetingUrl : undefined,
                    address: lessonType === 'WORKSHOP' ? address : undefined,
                    latitude: lessonType === 'WORKSHOP' ? latitude : undefined,
                    longitude: lessonType === 'WORKSHOP' ? longitude : undefined,
                });
            } else {
                // CREATE
                const newLesson = await CourseService.addLesson(sectionId, {
                    title,
                    type: lessonType,
                    order: 1, // ToDo: dynamic order
                    duration: duration ? parseInt(duration) : undefined,
                    summary,
                    startDate: finalStartDate,
                    meetingUrl: lessonType === 'LIVE' ? meetingUrl : undefined,
                    address: lessonType === 'WORKSHOP' ? address : undefined,
                    latitude: lessonType === 'WORKSHOP' ? latitude : undefined,
                    longitude: lessonType === 'WORKSHOP' ? longitude : undefined,
                });
                currentLessonId = newLesson.id;
            }

            // 2. Upload Video (Only for VIDEO type)
            if (lessonType === 'VIDEO' && videoFile && currentLessonId) {
                await CourseService.uploadVideo(currentLessonId, videoFile);
            }

            // 3. Upload Material
            if (materialFile && currentLessonId) {
                await CourseService.uploadMaterial(currentLessonId, materialFile);
            }

            // Done
            navigate(`/create-course/curriculum?courseId=${courseId}`);

        } catch (error) {
            console.error("Failed to save lesson", error);
            alert("Failed to save lesson. Check console.");
        } finally {
            setUploading(false);
        }
    };

    if (!sectionId) return <div className="p-10 text-white">{t('lessonEditorPage.missingId')}</div>;
    if (loadingLesson) return <div className="p-20 text-center text-primary font-bold animate-pulse">{t('lessonEditorPage.loadingLesson')}</div>;

    return (
        <div className="flex flex-col relative overflow-y-auto no-scrollbar pb-20">
            <main className="flex-1 w-full max-w-[1200px] mx-auto p-6 md:p-12 animate-fade-in-up">
                <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
                    <div className="p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center bg-primary/5 gap-4">
                        <div className="space-y-2 w-full md:w-auto">
                            <div className="flex flex-col gap-3">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('lessonEditorPage.lessonTitle')}</label>
                                <input
                                    className="bg-transparent border-b border-white/10 text-2xl font-bold font-display text-white focus:outline-none focus:border-primary transition-colors w-full md:min-w-[400px]"
                                    placeholder={t('lessonEditorPage.titlePlaceholder')}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => navigate(-1)} className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 font-medium">{t('lessonEditorPage.cancel')}</button>
                            <button
                                onClick={handleSave}
                                disabled={uploading}
                                className={`px-8 py-2.5 rounded-xl bg-primary text-slate-900 font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(19,236,200,0.3)] hover:scale-[1.02] transition-transform ${uploading ? 'opacity-70 cursor-wait' : ''}`}
                            >
                                <span className="material-symbols-outlined">save</span> {uploading ? t('lessonEditorPage.saving') : t('lessonEditorPage.saveLesson')}
                            </button>
                        </div>
                    </div>

                    <div className="p-8 space-y-10">
                        {/* Type Selection */}
                        <div className="space-y-4">
                            <label className="text-gray-400 text-xs font-bold uppercase tracking-widest">{t('lessonEditorPage.lessonType')}</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-1 bg-white/5 rounded-2xl border border-white/10">
                                {[
                                    { id: 'VIDEO', icon: 'movie', label: t('lessonEditorPage.typeVideo') },
                                    { id: 'LIVE', icon: 'videocam', label: t('lessonEditorPage.typeLive') },
                                    { id: 'WORKSHOP', icon: 'groups', label: t('lessonEditorPage.typeInPerson') },
                                    { id: 'TEXT', icon: 'article', label: t('lessonEditorPage.typeArticle') },
                                ].map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => setLessonType(type.id as any)}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${lessonType === type.id ? 'bg-primary text-slate-900 font-bold shadow-lg' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
                                    >
                                        <span className="material-symbols-outlined text-sm">{type.icon}</span>
                                        <span className="text-sm">{type.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Left Column: Content Specifics */}
                            <div className="space-y-6">
                                {lessonType === 'VIDEO' && (
                                    <div className="space-y-4 animate-fade-in-up">
                                        <h3 className="font-semibold flex items-center gap-2 text-white">
                                            <span className="material-symbols-outlined text-primary">movie</span> {t('lessonEditorPage.lessonVideoHeading')}
                                        </h3>
                                        <div className="border-2 border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 bg-white/5 text-center group hover:border-primary/30 transition-all cursor-pointer relative">
                                            <input
                                                type="file"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={(e) => handleFileChange(e, 'video')}
                                                accept="video/*"
                                            />
                                            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-gray-500 group-hover:text-primary transition-colors">
                                                <span className="material-symbols-outlined text-3xl">
                                                    {videoFile ? 'check' : existingVideoUrl ? 'play_circle' : 'cloud_upload'}
                                                </span>
                                            </div>
                                            <div className="text-center">
                                                <p className="font-medium text-gray-300">
                                                    {videoFile
                                                        ? t('lessonEditorPage.selectedVideo', { name: videoFile.name })
                                                        : existingVideoUrl
                                                            ? t('lessonEditorPage.currentVideo')
                                                            : t('lessonEditorPage.dragDropVideo')}
                                                </p>
                                                {existingVideoUrl && !videoFile && (
                                                    <p className="text-xs text-primary mt-1">{t('lessonEditorPage.uploadReplace')}</p>
                                                )}
                                            </div>
                                            <span className="px-4 py-2 bg-white/10 rounded-lg text-primary text-xs font-bold uppercase border border-white/10 hover:bg-primary/20 pointer-events-none">
                                                {videoFile || existingVideoUrl ? t('lessonEditorPage.changeVideo') : t('lessonEditorPage.browseFiles')}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {(lessonType === 'LIVE' || lessonType === 'WORKSHOP') && (
                                    <div className="space-y-6 animate-fade-in-up">
                                        <h3 className="font-semibold flex items-center gap-2 text-white">
                                            <span className="material-symbols-outlined text-primary">event</span> {t('lessonEditorPage.scheduleLocation')}
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.date')}</label>
                                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.startTime')}</label>
                                                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.duration')}</label>
                                            <input type="number" placeholder={t('lessonEditorPage.durationExample')} value={duration} onChange={e => setDuration(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none" />
                                        </div>

                                        {lessonType === 'LIVE' && (
                                            <div className="space-y-2">
                                                <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.meetingUrl')}</label>
                                                <input placeholder={t('lessonEditorPage.meetingUrlExample')} value={meetingUrl} onChange={e => setMeetingUrl(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none" />
                                            </div>
                                        )}

                                        {lessonType === 'WORKSHOP' && (
                                            <div className="space-y-2">
                                                <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.locationAddress')}</label>
                                                <LocationPicker
                                                    value={address}
                                                    onChange={(addr, lat, lng) => {
                                                        setAddress(addr);
                                                        setLatitude(lat);
                                                        setLongitude(lng);
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-gray-400 text-xs font-bold uppercase">{t('lessonEditorPage.summaryLabel')}</label>
                                    <textarea
                                        rows={4}
                                        value={summary}
                                        onChange={e => setSummary(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary outline-none resize-none"
                                        placeholder={t('lessonEditorPage.summaryPlaceholder')}
                                    ></textarea>
                                </div>
                            </div>

                            {/* Right Column: Resources (Always visible) */}
                            <div className="space-y-4">
                                <h3 className="font-semibold flex items-center gap-2 text-white">
                                    <span className="material-symbols-outlined text-primary">folder_open</span> {t('lessonEditorPage.resources')}
                                </h3>
                                <div className="glass-panel rounded-2xl p-6 space-y-3 min-h-[220px] bg-black/20">
                                    {materialFile && (
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center gap-4 group hover:bg-white/10 transition-colors">
                                            <div className="w-10 h-10 bg-red-500/10 text-red-400 rounded-lg flex items-center justify-center">
                                                <span className="material-symbols-outlined">description</span>
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">{materialFile.name}</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{t('lessonEditorPage.readyUpload')}</p>
                                            </div>
                                            <button onClick={() => setMaterialFile(null)} className="material-symbols-outlined text-gray-500 cursor-pointer hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all">delete</button>
                                        </div>
                                    )}
                                    <div className="relative">
                                        <input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            onChange={(e) => handleFileChange(e, 'material')}
                                        />
                                        <button className="w-full py-4 border border-dashed border-white/10 rounded-xl text-xs text-gray-500 font-bold uppercase tracking-widest hover:text-white hover:border-white/30 transition-all flex items-center justify-center gap-2">
                                            <span className="material-symbols-outlined">add_circle</span> {t('lessonEditorPage.addMaterial')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LessonEditorPage;
