
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CoursesPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'taking' | 'teaching'>('taking');
  const navigate = useNavigate();

  return (
    <div className="p-4 md:p-8 lg:p-10 animate-fade-in-up">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">{t('coursesPage.title')}</h1>
          <p className="text-gray-400 mt-1 font-light">{t('coursesPage.subtitle')}</p>
        </div>
        <div className="glass-panel p-1 rounded-xl flex gap-1">
          <button
            onClick={() => setActiveTab('taking')}
            className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'taking' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'
              }`}
          >
            {t('coursesPage.tabTaking')}
          </button>
          <button
            onClick={() => setActiveTab('teaching')}
            className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'teaching' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'
              }`}
          >
            {t('coursesPage.tabTeaching')}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="glass-panel rounded-3xl p-5 flex flex-col group hover:border-primary/30 transition-all">
            <div className="relative h-40 rounded-2xl overflow-hidden mb-4">
              <img
                src={`https://picsum.photos/seed/my-course-${i}/600/400`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                alt="Course Thumbnail"
              />
              <div className="absolute top-3 right-3 bg-secondary text-scuti-dark text-[10px] font-bold px-2 py-1 rounded-md shadow-lg">PRO</div>
            </div>
            <h3 className="text-lg font-bold mb-2 text-white group-hover:text-primary transition-colors">
              {['UX Research Methods', 'Advanced WebGL', 'Fintech for Beginners'][i - 1]}
            </h3>
            <div className="mt-auto">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-gray-500">{t('coursesPage.progress')}</span>
                <span className="text-primary font-bold">{40 + i * 15}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${40 + i * 15}%` }}></div>
              </div>
              <button
                onClick={() => navigate(`/course-dashboard/${i}`)}
                className="w-full mt-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-primary hover:text-scuti-dark font-bold transition-all"
              >
                {t('coursesPage.resumeLearning')}
              </button>
            </div>
          </div>
        ))}

        {/* Create Card Placeholder */}
        <div className="border-2 border-dashed border-white/10 rounded-3xl p-5 flex flex-col items-center justify-center text-center group hover:border-primary transition-all cursor-pointer bg-white/[0.01]">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-scuti-dark transition-all">
            <span className="material-symbols-outlined text-3xl">add</span>
          </div>
          <h3 className="text-lg font-bold mb-1">{t('coursesPage.createNewCourse')}</h3>
          <p className="text-sm text-gray-500 max-w-[180px]">{t('coursesPage.designCurriculum')}</p>
        </div>
      </div>
    </div>
  );
};

export default CoursesPage;
