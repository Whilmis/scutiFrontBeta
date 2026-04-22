
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateModal: React.FC<CreateModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (!isOpen) return null;

  const handleCreatePost = () => {
    onClose();
    navigate('/community/create-post');
  };

  const handleCreateCourse = () => {
    onClose();
    navigate('/create-course/info');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-scuti-dark/80 backdrop-blur-md"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-3xl glass-panel rounded-3xl p-8 lg:p-12 shadow-2xl flex flex-col items-center animate-fade-in-up">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight font-display">{t('createModal.title')}</h2>
        <p className="text-gray-400 text-center mb-10 max-w-md text-sm">{t('createModal.subtitle')}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <button
            onClick={handleCreateCourse}
            className="group flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary hover:bg-white/10 transition-all"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
              <span className="material-symbols-outlined text-4xl text-gray-300 group-hover:text-primary">school</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{t('createModal.createCourse')}</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{t('createModal.createCourseDesc')}</p>
          </button>
          <button
            onClick={handleCreatePost}
            className="group flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary hover:bg-white/10 transition-all"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
              <span className="material-symbols-outlined text-4xl text-gray-300 group-hover:text-primary">post_add</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{t('createModal.createPost')}</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{t('createModal.createPostDesc')}</p>
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-10 text-gray-500 hover:text-white text-sm font-medium flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">close</span> {t('createModal.cancel')}
        </button>
      </div>
    </div>
  );
};

export default CreateModal;
