
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService, SkillPayload } from '../services/user.service';
import { CategoryService, SkillService, Category, Skill } from '../services/skill.service';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import logo from './assets/logo.png';

// Types for our data
type ProficiencyLevel = 0 | 1 | 2 | 3 | 4; // Used for casting below
// Intention is now string or null in service, but we use strict types here for logic


// Interfaces are now imported from ../services/skill.service



const SkillBubble: React.FC<{
    skill: Skill;
    onUpdate: (id: string, updates: Partial<Skill>) => void;
    activeId: string | null;
    onActivate: (id: string | null) => void;
}> = ({
    skill,
    onUpdate,
    activeId,
    onActivate
}) => {
        const { t } = useTranslation();
        const isActive = activeId === skill.id;
        const menuRef = useRef<HTMLDivElement>(null);

        // Close menu when clicking outside
        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                    onActivate(null);
                }
            };

            if (isActive) {
                document.addEventListener('mousedown', handleClickOutside);
            }
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }, [isActive, onActivate]);

        // Determine visual style based on intent
        let containerClass = "skill-bubble";
        let icon = "add_circle";
        let iconClass = "text-slate-600";

        if (skill.intention === 'teach') {
            containerClass += " active-teach";
            icon = "school";
            iconClass = "text-primary";
        } else if (skill.intention === 'learn') {
            containerClass += " active-learn";
            icon = "menu_book";
            iconClass = "text-sky-400";
        }

        if (isActive) {
            containerClass += " border-primary/40 bg-slate-800/60 ring-1 ring-primary/20";
        }

        return (
            <div className="relative">
                <div
                    className={containerClass}
                    onClick={() => onActivate(skill.id)}
                >
                    <div className="flex justify-between w-full items-start">
                        <span className={`text-xs font-bold ${skill.intention ? 'text-white' : 'text-slate-400'}`}>
                            {skill.name}
                        </span>
                        <span className={`material-symbols-outlined text-[14px] ${iconClass}`}>
                            {icon}
                        </span>
                    </div>
                    <div className="dot-bar">
                        {[1, 2, 3, 4].map((dot) => (
                            <div
                                key={dot}
                                className={`dot ${skill.level >= dot && skill.intention ? 'active' : ''}`}
                            ></div>
                        ))}
                    </div>
                </div>

                {/* Context Menu */}
                {isActive && (
                    <div ref={menuRef} className="context-menu scale-100 opacity-100 p-1 border z-30">
                        <button
                            onClick={(e) => { e.stopPropagation(); onUpdate(skill.id, { intention: 'teach', level: Math.max(skill.level, 1) as ProficiencyLevel }); }}
                            className={`w-full text-left px-2 py-1.5 hover:bg-primary/10 rounded flex items-center gap-2 text-[10px] font-bold ${skill.intention === 'teach' ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-primary'}`}
                        >
                            <span className="material-symbols-outlined text-[14px]">school</span> {t('expertise.teach')}
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); onUpdate(skill.id, { intention: 'learn', level: Math.max(skill.level, 1) as ProficiencyLevel }); }}
                            className={`w-full text-left px-2 py-1.5 hover:bg-sky-500/10 rounded flex items-center gap-2 text-[10px] font-bold ${skill.intention === 'learn' ? 'bg-sky-500/10 text-sky-400' : 'text-slate-400 hover:text-sky-400'}`}
                        >
                            <span className="material-symbols-outlined text-[14px]">menu_book</span> {t('expertise.learn')}
                        </button>

                        <div className="h-[1px] bg-white/10 my-1"></div>

                        <div className="px-2 py-1 text-[9px] text-slate-500 uppercase font-black">{t('expertise.level')}</div>
                        <div className="flex gap-1 px-2 pb-1.5">
                            {[1, 2, 3, 4].map((lvl) => (
                                <div
                                    key={lvl}
                                    onClick={(e) => { e.stopPropagation(); onUpdate(skill.id, { level: lvl as ProficiencyLevel }); }}
                                    className={`w-3 h-3 rounded-sm cursor-pointer hover:scale-110 transition-transform ${skill.level >= lvl ? 'bg-primary shadow-[0_0_5px_rgba(6,239,208,0.4)]' : 'bg-slate-700'}`}
                                ></div>
                            ))}
                        </div>

                        <div className="h-[1px] bg-white/10 my-1"></div>
                        <button
                            onClick={(e) => { e.stopPropagation(); onUpdate(skill.id, { intention: null, level: 0 }); onActivate(null); }}
                            className="w-full text-left px-2 py-1.5 hover:bg-red-500/10 rounded flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-red-400"
                        >
                            <span className="material-symbols-outlined text-[14px]">delete</span> {t('expertise.remove')}
                        </button>
                    </div>
                )}
            </div>
        );
    };


const ExpertisePage: React.FC = () => {
    const { updateUser } = useAuth();
    const navigate = useNavigate();
    const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
    const [role, setRole] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { t } = useTranslation();

    // Dynamic Data State
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [showAddModal, setShowAddModal] = useState(false);
    const [newSkillName, setNewSkillName] = useState('');
    const [newCategoryName, setNewCategoryName] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const [isCreating, setIsCreating] = useState(false);

    // Initial Load
    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await CategoryService.getAll();
            console.log('Categories data:', data);
            setCategories(data);
        } catch (error) {
            console.error("Failed to load categories", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter Categories based on Search
    const displayedCategories = categories.map(cat => {
        // If search is empty, return cat as is
        if (!searchQuery || searchQuery.length < 2) return cat;

        // Check if category title matches
        if (cat.title.toLowerCase().includes(searchQuery.toLowerCase())) return cat;

        // Check if any skill matches
        const matchingSkills = cat.skills.filter(skill =>
            skill.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (matchingSkills.length > 0) {
            return { ...cat, skills: matchingSkills };
        }

        return null;
    }).filter(Boolean) as Category[];

    // Handle updating a skill's level/intention in the LOCAL state
    // We need to support updating skills that might not be in the initial categories list if we add "My Skills" section later, 
    // but for now we update them within their categories.
    const handleUpdateSkill = (catId: string, skillId: string, updates: Partial<Skill>) => {
        setCategories(prev => prev.map(cat => {
            if (cat.id !== catId) return cat;
            return {
                ...cat,
                skills: cat.skills.map(skill =>
                    skill.id === skillId ? { ...skill, ...updates } : skill
                )
            };
        }));
    };

    const handleCreateSkill = async () => {
        if (!newSkillName || (!selectedCategoryId && !newCategoryName)) return;
        setIsCreating(true);
        try {
            let catId = selectedCategoryId;

            // If creating new category
            if (!catId && newCategoryName) {
                const newCat = await CategoryService.create({
                    title: newCategoryName,
                    icon: 'lightbulb', // Default icon
                    colorClass: 'text-white', // Default style
                    bgClass: 'bg-white/10',
                    borderClass: 'border-white/20'
                });
                catId = newCat.id;
                // Add to local state
                setCategories(prev => [...prev, { ...newCat, skills: [] }]);
            }

            // Create Skill
            const newSkill = await SkillService.create({
                name: newSkillName,
                categoryId: catId
            });

            // Update local state
            setCategories(prev => prev.map(cat => {
                if (cat.id === catId) {
                    return { ...cat, skills: [...cat.skills, newSkill] };
                }
                return cat;
            }));

            // Reset and Close
            setShowAddModal(false);
            setNewSkillName('');
            setNewCategoryName('');
            setSelectedCategoryId('');

            // Activate the new skill
            setTimeout(() => {
                const el = document.getElementById(`category-${catId}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setActiveSkillId(newSkill.id);
            }, 500);

        } catch (error) {
            console.error("Failed to create", error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            // Flatten skills and map to payload
            const skillsToSubmit: SkillPayload[] = [];

            categories.forEach(cat => {
                cat.skills.forEach(skill => {
                    // Only include if valid: has intention AND level > 0
                    if (skill.level > 0 && skill.intention) {
                        skillsToSubmit.push({
                            skillId: skill.id, // Use ID from DB
                            level: skill.level,
                            intention: skill.intention === 'teach' ? 'TEACH' : 'LEARN',
                            name: skill.name // Optional, but useful for debugging
                        } as SkillPayload);
                    }
                });
            });

            if (skillsToSubmit.length > 0) {
                const updatedUser = await userService.addSkills(skillsToSubmit);
                updateUser(updatedUser);
            }

            if (role) {
                const updatedProfile = await userService.updateProfile({ headline: role });
                updateUser(updatedProfile);
            }

            navigate('/onboarding/manifesto');
        } catch (error) {
            console.error("Failed to save skills", error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="font-display text-white selection:bg-primary selection:text-background-dark overflow-x-hidden h-screen overflow-y-auto min-h-screen flex flex-col">
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[100px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-900/10 blur-[100px]"></div>
                <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[30%] h-[30%] rounded-full bg-primary/5 blur-[120px]"></div>
            </div>

            <header className="flex items-center justify-between px-6 py-5 md:px-10 glass-header sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <img
                        alt="Scuti Logo"
                        src={logo}
                        className="h-16 w-auto object-contain drop-shadow-[0_0_8px_rgba(6,239,208,0.5)]"
                    />
                </div>
                <div>
                    <button className="text-sm font-medium text-slate-400 hover:text-white transition-colors" onClick={handleSubmit}>{t('expertise.saveAndExit')}</button>
                </div>
            </header>

            <main className="relative z-10 flex-1 flex justify-center py-8 px-4 md:px-8">
                <div className="w-full max-w-[1024px] flex flex-col gap-8">
                    {/* Progress Section */}
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-3">
                            <div className="flex justify-between items-end">
                                <p className="text-primary text-sm font-bold uppercase tracking-wider drop-shadow-[0_0_8px_rgba(6,239,208,0.4)]">{t('expertise.step2')}</p>
                                <span className="text-xs text-slate-400 font-medium">{t('expertise.completed')}</span>
                            </div>
                            <div className="relative h-2 w-full rounded-full bg-slate-800/50 overflow-hidden backdrop-blur-sm border border-white/5">
                                <div className="absolute top-0 left-0 h-full bg-primary rounded-full shadow-[0_0_15px_#06efd0]" style={{ width: '50%' }}></div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                                {t('expertise.title1')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-teal-200 drop-shadow-[0_0_20px_rgba(6,239,208,0.2)]">{t('expertise.title2')}</span> {t('expertise.title3')}
                            </h1>
                            <p className="text-slate-400 text-lg font-light max-w-2xl">
                                {t('expertise.subtitle')}
                            </p>
                        </div>
                    </div>

                    {/* Role & Instruction Panel */}
                    <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row gap-8 items-center">
                        <div className="flex-1 w-full flex flex-col gap-2">
                            <label className="text-xs font-bold uppercase tracking-wide text-slate-400">{t('expertise.currentRole')}</label>
                            <input
                                className="w-full h-12 rounded-lg px-4 input-glass text-sm text-white"
                                placeholder={t('expertise.rolePlaceholder')}
                                type="text"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            />
                        </div>
                        <div className="flex-[1.5] w-full flex flex-col gap-2">
                            <label className="text-xs font-bold uppercase tracking-wide text-slate-400">{t('expertise.instruction')}</label>
                            <div className="flex items-center gap-4 py-3 px-4 rounded-lg bg-primary/5 border border-primary/20">
                                <span className="material-symbols-outlined text-primary text-xl">info</span>
                                <p className="text-sm text-slate-300">{t('expertise.instructionDesc1')} <span className="text-white font-bold">{t('expertise.instructionDescLevel')}</span> {t('expertise.instructionDescAnd')} <span className="text-white font-bold">{t('expertise.instructionDescIntention')}</span> {t('expertise.instructionDesc2')}</p>
                            </div>
                        </div>
                    </div>

                    {/* Search & Add Section */}
                    <div className="flex gap-4 items-center">
                        <div className="relative flex-1">
                            <label className="group relative flex items-center w-full h-12 rounded-xl bg-slate-900/40 border border-white/10 overflow-hidden focus-within:border-primary/50 focus-within:shadow-[0_0_15px_rgba(6,239,208,0.1)] transition-all">
                                <div className="flex items-center justify-center pl-4 pr-3 text-slate-400 group-focus-within:text-primary transition-colors">
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>search</span>
                                </div>
                                <input
                                    className="w-full bg-transparent border-none text-white placeholder-slate-500 focus:ring-0 h-full text-sm font-medium px-2"
                                    placeholder={t('expertise.searchPlaceholder')}
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </label>
                        </div>

                        <button
                            onClick={() => {
                                setSelectedCategoryId('');
                                setShowAddModal(true);
                            }}
                            className="h-12 w-12 flex items-center justify-center rounded-xl bg-slate-800 border border-white/10 hover:bg-white/5 hover:border-primary/50 text-slate-400 hover:text-white transition-all group"
                            title={t('expertise.addSkill')}
                        >
                            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">add</span>
                        </button>
                    </div>

                    {/* Skills Grid */}
                    <div className="flex flex-col gap-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                {t('expertise.skillsInterests')}
                                <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 uppercase tracking-widest font-black border border-white/5">{t('expertise.interactive')}</span>
                            </h3>
                            <button className="text-xs text-slate-500 hover:text-white transition-colors font-medium">{t('expertise.clearSelections')}</button>
                        </div>

                        {loading ? (
                            <div className="text-center py-20 text-slate-500 animate-pulse">
                                {t('expertise.loadingSkills')}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                                {displayedCategories.map((cat) => {
                                    // Z-Index fix: If this category contains the active skill, give it high z-index
                                    const containsActive = cat.skills.some(s => s.id === activeSkillId);

                                    return (
                                        <div
                                            key={cat.id}
                                            id={`category-${cat.id}`}
                                            className={`glass-card rounded-2xl p-6 flex flex-col gap-6 transition-all duration-300 ${containsActive ? 'z-40 scale-[1.01] ring-1 ring-primary/30 shadow-2xl relative' : 'z-0 hover:border-white/20'}`}
                                            style={{ zIndex: containsActive ? 40 : 1 }}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2.5 rounded-xl ${cat.bgClass} ${cat.colorClass} border ${cat.borderClass || 'border-white/10'}`}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>{cat.icon}</span>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-xl text-white">{cat.title}</h4>
                                                    <p className="text-xs text-slate-400">{t('expertise.skillsAvailable', { count: cat.skills.length })}</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                {cat.skills.map(skill => (
                                                    <SkillBubble
                                                        key={`${cat.id}-${skill.id}`}
                                                        skill={skill}
                                                        onUpdate={(id, updates) => handleUpdateSkill(cat.id, id, updates)}
                                                        activeId={activeSkillId}
                                                        onActivate={setActiveSkillId}
                                                    />
                                                ))}
                                                <button
                                                    onClick={() => {
                                                        setSelectedCategoryId(cat.id);
                                                        setShowAddModal(true);
                                                    }}
                                                    className="border border-dashed border-white/10 rounded-xl flex items-center justify-center p-2 hover:bg-white/5 hover:border-white/30 hover:text-white text-slate-500 transition-all min-h-[80px]"
                                                >
                                                    <span className="material-symbols-outlined">add</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Add Modal */}
                    {showAddModal && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                            <div className="relative w-full max-w-md bg-[#0f172a] border border-white/10 rounded-2xl p-6 shadow-2xl animate-fade-in-up">
                                <h3 className="text-xl font-bold text-white mb-4">{t('expertise.addSkill')}</h3>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-slate-400">{t('expertise.category')}</label>
                                        <select
                                            value={selectedCategoryId}
                                            onChange={(e) => setSelectedCategoryId(e.target.value)}
                                            className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-3 text-white focus:border-primary outline-none"
                                        >
                                            <option value="">{t('expertise.createNewCategory')}</option>
                                            {categories.map(c => (
                                                <option key={c.id} value={c.id}>{c.title}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {!selectedCategoryId && (
                                        <div className="space-y-2 animate-fade-in">
                                            <label className="text-xs font-bold uppercase text-primary">{t('expertise.newCategoryName')}</label>
                                            <input
                                                type="text"
                                                value={newCategoryName}
                                                onChange={(e) => setNewCategoryName(e.target.value)}
                                                className="w-full bg-black/30 border border-primary/30 rounded-lg px-3 py-3 text-white focus:border-primary outline-none"
                                                placeholder={t('expertise.categoryPlaceholder')}
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-slate-400">{t('expertise.skillName')}</label>
                                        <input
                                            type="text"
                                            value={newSkillName}
                                            onChange={(e) => setNewSkillName(e.target.value)}
                                            className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-3 text-white focus:border-primary outline-none"
                                            placeholder={t('expertise.skillPlaceholder')}
                                        />
                                    </div>

                                    <div className="pt-4 flex gap-3">
                                        <button
                                            onClick={() => setShowAddModal(false)}
                                            className="flex-1 py-3 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 font-bold"
                                        >
                                            {t('expertise.cancel')}
                                        </button>
                                        <button
                                            onClick={handleCreateSkill}
                                            disabled={!newSkillName || (!selectedCategoryId && !newCategoryName) || isCreating}
                                            className="flex-1 py-3 rounded-lg bg-primary hover:bg-primary-hover text-background-dark font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isCreating ? t('expertise.creating') : t('expertise.createSkill')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 mt-4 mb-12">
                        <button className="w-full sm:w-auto px-8 py-3 rounded-lg text-slate-400 font-bold hover:text-white hover:bg-white/5 transition-all">
                            {t('expertise.back')}
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full sm:w-auto px-10 py-3 bg-primary text-background-dark text-base font-bold rounded-lg btn-neon flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            <span>{submitting ? t('expertise.savingAction') : t('expertise.continue')}</span>
                            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_forward</span>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};


export default ExpertisePage;
