import React from 'react';
import { useTranslation } from 'react-i18next';

interface ScheduleLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ScheduleLessonModal: React.FC<ScheduleLessonModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-scuti-dark/80 backdrop-blur-md"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-[800px] max-h-[95vh] glass-panel rounded-2xl flex flex-col animate-fade-in-up overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center shrink-0 bg-white/[0.02]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3 font-display">
              <span className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                <span className="material-symbols-outlined text-primary">event_note</span>
              </span>
              {t('scheduleLessonModal.title')}
            </h2>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{t('scheduleLessonModal.subtitle')}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-white/10 transition-all p-2 rounded-lg group"
          >
            <span className="material-symbols-outlined group-hover:rotate-90 transition-transform duration-300">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-8 py-8 space-y-8 flex-1 no-scrollbar">
          {/* Step 1: Select Course */}
          <div className="space-y-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary/80 pl-1">{t('scheduleLessonModal.step1')}</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">school</span>
              </div>
              <select className="input-glass block w-full rounded-xl text-white py-4 pl-12 pr-10 focus:ring-0 appearance-none transition-all shadow-sm cursor-pointer hover:border-white/20">
                <option className="bg-scuti-dark" value="uiux">Advanced UI/UX Design Systems</option>
                <option className="bg-scuti-dark" value="react">React Performance Patterns</option>
                <option className="bg-scuti-dark" value="product">Product Management Fundamentals</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-500">expand_more</span>
              </div>
            </div>

            <div className="flex items-center p-4 rounded-xl border border-white/10 bg-white/[0.03] gap-4 backdrop-blur-sm">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/20 to-blue-600/20 flex items-center justify-center border border-primary/30 text-primary shadow-neon shadow-primary/10">
                <span className="material-symbols-outlined">layers</span>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-white">Advanced UI/UX Design Systems</h4>
                <p className="text-xs text-gray-400 mt-0.5">Cohort 4 • <span className="text-primary font-bold">24 Students Active</span></p>
              </div>
              <span className="material-symbols-outlined text-primary text-xl drop-shadow-[0_0_8px_rgba(19,236,200,0.5)]">check_circle</span>
            </div>
          </div>

          {/* Step 2: Select Lesson */}
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="block text-xs font-semibold uppercase tracking-wider text-primary/80 pl-1">{t('scheduleLessonModal.step2')}</label>
              <button className="text-xs font-medium text-primary hover:text-white transition-colors flex items-center gap-1.5 hover:underline decoration-primary/50 underline-offset-4">
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                {t('scheduleLessonModal.createNewLesson')}
              </button>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">topic</span>
              </div>
              <select className="input-glass block w-full rounded-xl text-white py-4 pl-12 pr-10 focus:ring-0 appearance-none transition-all shadow-sm cursor-pointer hover:border-white/20 font-medium">
                <option className="bg-scuti-dark" value="l1">Lesson 1: Introduction to Design Systems</option>
                <option className="bg-scuti-dark" value="l2">Lesson 2: Atomic Design Principles</option>
                <option className="bg-scuti-dark" value="l3">Lesson 3: Tokenization Strategy</option>
                <option className="bg-scuti-dark" selected value="l4">Lesson 4: Component Architecture Deep Dive</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-500">expand_more</span>
              </div>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full"></div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.lessonTitle')}</label>
                <span className="text-[10px] uppercase tracking-wider text-primary/70 bg-primary/10 px-2 py-0.5 rounded border border-primary/20 font-bold">{t('scheduleLessonModal.preFilled')}</span>
              </div>
              <input
                className="input-glass block w-full rounded-xl text-white py-3.5 px-4 shadow-sm transition-all hover:border-white/20"
                type="text"
                defaultValue="Week 4: Component Architecture Deep Dive"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.agendaNotes')}</label>
              <textarea
                className="input-glass block w-full rounded-xl text-white py-3 px-4 shadow-sm resize-none transition-all hover:border-white/20 text-sm leading-relaxed"
                rows={3}
                defaultValue={`1. Reviewing Atomic Design structure from last week.\n2. Deep dive into React compound components.\n3. State management within complex organisms.`}
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.date')}</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">calendar_today</span>
                </div>
                <input className="input-glass block w-full rounded-xl text-white py-3.5 pl-12 pr-4 shadow-sm transition-all hover:border-white/20" type="date" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.time')}</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">schedule</span>
                </div>
                <input className="input-glass block w-full rounded-xl text-white py-3.5 pl-12 pr-4 shadow-sm transition-all hover:border-white/20" type="time" />
              </div>
            </div>

            <div className="space-y-4 md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.sessionMode')}</label>
              <div className="flex p-1.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md">
                <label className="flex-1 relative cursor-pointer group">
                  <input defaultChecked className="peer sr-only" name="session_mode" type="radio" value="online" />
                  <div className="flex items-center justify-center gap-2 py-3 rounded-lg transition-all duration-300 peer-checked:bg-primary peer-checked:text-scuti-dark peer-checked:shadow-neon text-gray-400 group-hover:text-gray-200">
                    <span className="material-symbols-outlined text-[20px] fill-current">videocam</span>
                    <span className="text-sm font-bold">{t('scheduleLessonModal.liveOnline')}</span>
                  </div>
                </label>
                <label className="flex-1 relative cursor-pointer group">
                  <input className="peer sr-only" name="session_mode" type="radio" value="in-person" />
                  <div className="flex items-center justify-center gap-2 py-3 rounded-lg transition-all duration-300 peer-checked:bg-primary peer-checked:text-scuti-dark peer-checked:shadow-neon text-gray-400 group-hover:text-gray-200">
                    <span className="material-symbols-outlined text-[20px] fill-current">location_on</span>
                    <span className="text-sm font-bold">{t('scheduleLessonModal.inPerson')}</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="md:col-span-2 pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-primary/80 mb-4 pl-1">{t('scheduleLessonModal.step3')}</label>
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 pl-1">{t('scheduleLessonModal.meetingLink')}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">link</span>
                  </div>
                  <input
                    className="input-glass block w-full rounded-xl text-white py-3.5 pl-12 pr-12 shadow-sm transition-all hover:border-white/20"
                    placeholder="https://scuti.zoom.us/j/..."
                    type="text"
                  />
                  <button className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-white/10 bg-black/20 flex justify-end items-center gap-4 shrink-0 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
          >
            {t('scheduleLessonModal.cancel')}
          </button>
          <button
            onClick={onClose}
            className="px-8 py-3 rounded-xl text-sm font-bold bg-primary text-scuti-dark shadow-neon hover:shadow-[0_0_30px_rgba(19,236,200,0.6)] hover:bg-[#33f7dd] transition-all flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="material-symbols-outlined text-[20px] font-bold">check</span>
            {t('scheduleLessonModal.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleLessonModal;
