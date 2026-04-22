import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FeedService } from '../services/feed.service';
import { CourseService } from '../services/course.service';
import { Course } from '../types';
import { useTranslation } from 'react-i18next';

const CreatePostPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [postType, setPostType] = useState<'TEXT' | 'IMAGE' | 'VIDEO'>('TEXT');
  const [activeTab, setActiveTab] = useState<'general' | 'swap'>('general');

  const [content, setContent] = useState('');

  // Media handling
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [linkUrl, setLinkUrl] = useState('');
  const [swapLink, setSwapLink] = useState('');

  // Attachments
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [myCourses, setMyCourses] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // Fetch user's courses
  useEffect(() => {
    const fetchCourses = async () => {
      setLoadingCourses(true);
      try {
        const data = await CourseService.getTeachingCourses();
        setMyCourses(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);

      // Generate preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      // Auto-detect type
      if (file.type.startsWith('image/')) {
        setPostType('IMAGE');
      } else if (file.type.startsWith('video/')) {
        setPostType('VIDEO');
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPostType('TEXT');
  };

  const handlePublish = async () => {
    if (!content.trim() && !selectedFile) return;
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('content', content);

      // Auto-detect type if not explicitly set but file exists
      let finalType = postType;
      // If we have a file, the backend can also infer, but sending type helps
      if (selectedFile) {
        if (selectedFile.type.startsWith('video/')) finalType = 'VIDEO';
        else if (selectedFile.type.startsWith('image/')) finalType = 'IMAGE';
      }

      formData.append('type', finalType);

      if (selectedFile) {
        formData.append('media', selectedFile);
      }

      // Logic for Link URL:
      // 1. If Course is selected, the link IS the course link (overrides manual input).
      // 2. Otherwise use the manual linkUrl.
      if (selectedCourseId) {
        const courseLink = `${window.location.origin}/#/course/${selectedCourseId}`;
        formData.append('linkUrl', courseLink);
        formData.append('courseId', selectedCourseId);
      } else if (linkUrl) {
        formData.append('linkUrl', linkUrl);
      }

      if (activeTab === 'swap' && swapLink) formData.append('swapLink', swapLink);

      await FeedService.createPost(formData);
      navigate('/community');
    } catch (error) {
      console.error("Failed to create post", error);
      alert("Failed to publish post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 lg:px-10 lg:py-12 animate-fade-in-up space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
            <Link className="hover:text-primary transition-colors" to="/community">{t('createPostPage.communityNav')}</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <span className="text-gray-300">{t('createPostPage.createPostNav')}</span>
          </nav>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">{t('createPostPage.title')}</h1>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 lg:p-8 space-y-8">
        {/* Context Tab Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('createPostPage.whatKind')}</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${activeTab === 'general' ? 'bg-primary/10 border-primary shadow-[0_0_15px_rgba(6,239,208,0.1)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeTab === 'general' ? 'bg-primary/20' : 'bg-white/5'}`}>
                <span className={`material-symbols-outlined ${activeTab === 'general' ? 'text-primary' : 'text-gray-400'}`}>campaign</span>
              </div>
              <div className="text-left">
                <span className={`block font-bold text-sm ${activeTab === 'general' ? 'text-white' : 'text-slate-300'}`}>{t('createPostPage.generalUpdate')}</span>
                <span className="text-[10px] text-slate-400 opacity-80">{t('createPostPage.generalDesc')}</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('swap')}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${activeTab === 'swap' ? 'bg-primary/10 border-primary shadow-[0_0_15px_rgba(6,239,208,0.1)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeTab === 'swap' ? 'bg-primary/20' : 'bg-white/5'}`}>
                <span className={`material-symbols-outlined ${activeTab === 'swap' ? 'text-primary' : 'text-gray-400'}`}>swap_horiz</span>
              </div>
              <div className="text-left">
                <span className={`block font-bold text-sm ${activeTab === 'swap' ? 'text-white' : 'text-slate-300'}`}>{t('createPostPage.swapRequest')}</span>
                <span className="text-[10px] text-slate-400 opacity-80">{t('createPostPage.swapDesc')}</span>
              </div>
            </button>
          </div>
        </div>

        {/* Swap Specific Fields */}
        {activeTab === 'swap' && (
          <div className="space-y-3 animate-fade-in-up">
            <label className="text-xs font-semibold text-gray-400 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm">bolt</span>
              {t('createPostPage.describeSwap')}
            </label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-sm"
              placeholder={t('createPostPage.swapPlaceholder')}
              type="text"
              value={swapLink}
              onChange={(e) => setSwapLink(e.target.value)}
            />
          </div>
        )}

        {/* Content Area */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('createPostPage.contentLabel')}</label>
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden focus-within:border-primary/50 transition-all">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-transparent border-none p-5 text-white placeholder-gray-600 focus:ring-0 resize-none text-lg"
              placeholder={t('createPostPage.contentPlaceholder')}
              rows={6}
            ></textarea>
          </div>
        </div>

        {/* Media Upload & Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('createPostPage.mediaLabel')}</label>

            {!selectedFile ? (
              <div className="relative border border-dashed border-white/20 rounded-xl p-6 hover:bg-white/5 transition-colors text-center cursor-pointer group">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-3xl text-gray-500 group-hover:text-primary transition-colors">cloud_upload</span>
                  <p className="text-xs text-gray-400 font-medium">{t('createPostPage.uploadHint')}</p>
                </div>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-white/10 group">
                {postType === 'VIDEO' ? (
                  <div className="bg-black/50 p-4 flex items-center justify-center h-24">
                    <span className="text-xs text-gray-300 truncate max-w-full">{t('createPostPage.videoAttached', { name: selectedFile.name })}</span>
                  </div>
                ) : (
                  <div className="h-40 bg-black/50 relative">
                    {/* eslint-disable-next-line jsx-a11y/img-redundant-alt */}
                    <img src={previewUrl || ''} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <button
                  onClick={clearFile}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-red-500/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">

            {/* Condition: If course is selected, show that we are linking to it. Else show External Link input */}
            {selectedCourseId ? (
              <div className="space-y-3">
                <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">link</span>
                  {t('createPostPage.autoLinked')}
                </label>
                <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl text-sm text-primary-light flex items-center gap-3">
                  <span className="material-symbols-outlined">school</span>
                  <span>{t('createPostPage.postWillLink')}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('createPostPage.externalLink')}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-500">link</span>
                  <input
                    type="text"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                    placeholder={t('createPostPage.externalPlaceholder')}
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                  />
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Course Promotion */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
            <span>{t('createPostPage.promoteCourse')}</span>
            {loadingCourses && <span className="text-[10px] animate-pulse">{t('createPostPage.loadingCourses')}</span>}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-500">school</span>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-primary text-sm appearance-none cursor-pointer"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="" className="bg-slate-900 text-gray-500" style={{ backgroundColor: '#0f172a', color: '#94a3b8' }}>
                {activeTab === 'swap' ? t('createPostPage.selectSwap') : t('createPostPage.selectFeature')}
              </option>
              {myCourses
                .filter(course => activeTab !== 'swap' || course.isSwapOpen)
                .map(course => (
                  <option key={course.id} value={course.id} className="bg-slate-900 text-white" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                    {course.title} {course.cost ? `($${course.cost})` : '(Free)'}
                  </option>
                ))}
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-500 pointer-events-none">expand_more</span>
          </div>
          <p className="text-[10px] text-gray-500">{t('createPostPage.selectDesc')}</p>
        </div>

        {/* Actions Footer */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6 border-t border-white/5">
          <div className="flex items-center gap-4">
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/community')}
              className="px-6 py-3 text-sm font-bold text-gray-400 hover:text-white transition-all"
            >
              {t('createPostPage.cancel')}
            </button>
            <button
              onClick={handlePublish}
              disabled={loading || (!content && !selectedFile)}
              className={`px-8 py-3 bg-primary text-scuti-dark font-bold rounded-xl shadow-[0_0_20px_rgba(6,249,212,0.3)] hover:shadow-[0_0_30px_rgba(6,249,212,0.5)] hover:scale-[1.02] transition-all ${loading || (!content && !selectedFile) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? t('createPostPage.publishing') : t('createPostPage.publishPost')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPage;
