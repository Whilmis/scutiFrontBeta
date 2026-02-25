import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher: React.FC = () => {
    const { i18n } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <div className="flex bg-white/5 rounded-xl border border-white/10 p-1 overflow-hidden relative isolate w-32">
            <div
                className="absolute inset-y-1 w-1/2 bg-white/10 rounded-lg shadow-inner transition-all duration-300 ease-in-out -z-10"
                style={{ left: i18n.language?.startsWith('es') ? "calc(50% - 4px)" : "4px" }}
            />
            <button
                type="button"
                onClick={() => changeLanguage('en')}
                className={`flex-1 py-1 text-xs font-bold transition-colors ${i18n.language?.startsWith('en') ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
                EN
            </button>
            <button
                type="button"
                onClick={() => changeLanguage('es')}
                className={`flex-1 py-1 text-xs font-bold transition-colors ${i18n.language?.startsWith('es') ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
                ES
            </button>
        </div>
    );
};

export default LanguageSwitcher;
