
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateModal: React.FC<CreateModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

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
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight font-display">Create New</h2>
        <p className="text-gray-400 text-center mb-10 max-w-md text-sm">Select the type of content you would like to add to the community.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <button 
            onClick={handleCreateCourse}
            className="group flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary hover:bg-white/10 transition-all"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
              <span className="material-symbols-outlined text-4xl text-gray-300 group-hover:text-primary">school</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Create Course</h3>
            <p className="text-sm text-gray-400 leading-relaxed">Build a structured learning program with modules.</p>
          </button>
          <button 
            onClick={handleCreatePost}
            className="group flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-primary hover:bg-white/10 transition-all"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
              <span className="material-symbols-outlined text-4xl text-gray-300 group-hover:text-primary">post_add</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Create Post</h3>
            <p className="text-sm text-gray-400 leading-relaxed">Share community updates or skill swaps.</p>
          </button>
        </div>
        <button 
          onClick={onClose} 
          className="mt-10 text-gray-500 hover:text-white text-sm font-medium flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">close</span> Cancel
        </button>
      </div>
    </div>
  );
};

export default CreateModal;
