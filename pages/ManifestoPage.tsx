
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/user.service';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const ManifestoPage: React.FC = () => {
    const { updateUser } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { t } = useTranslation();

    const [headline, setHeadline] = useState('');
    const [bio, setBio] = useState('');
    const [yearsOfExp, setYearsOfExp] = useState<number | ''>('');
    const [portfolioUrl, setPortfolioUrl] = useState('');
    const [exchangeModes, setExchangeModes] = useState<string[]>([]);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>("https://picsum.photos/seed/profile/400/400");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // helper to validate URL
    const isValidUrl = (url: string) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    /**
     * Performs client-side validation and returns a string error or null.
     */
    const validateForm = (): string | null => {
        const errors: string[] = [];
        if (!headline.trim()) errors.push(t('manifesto.validationHeadline'));
        if (!bio.trim()) errors.push(t('manifesto.validationBio'));
        if (yearsOfExp === '' || yearsOfExp < 0) errors.push(t('manifesto.validationExperience'));
        if (portfolioUrl && portfolioUrl.trim() !== '' && !isValidUrl(portfolioUrl)) errors.push(t('manifesto.invalidUrl'));
        if (avatarFile) {
            const allowed = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowed.includes(avatarFile.type)) errors.push(t('manifesto.invalidAvatarType'));
            if (avatarFile.size > 20 * 1024 * 1024) errors.push(t('manifesto.avatarTooLarge'));
        }
        return errors.length > 0 ? errors.join(' ') : null;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            // validate before accepting
            const allowed = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowed.includes(file.type)) {
                setError(t('manifesto.invalidAvatarType'));
                return;
            }
            // backend accepts files up to 20MB now
            if (file.size > 20 * 1024 * 1024) {
                setError(t('manifesto.avatarTooLarge'));
                return;
            }

            setError(null);
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const toggleExchangeMode = (mode: string) => {
        setExchangeModes(prev =>
            prev.includes(mode) ? prev.filter(m => m !== mode) : [...prev, mode]
        );
    };

    const handleSubmit = async () => {
        // run client side validation first
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            // 1. Update Profile Text
            // Map modes to backend Enums if necessary? 
            // Backend expects: 'MENTORSHIP' | 'WORKSHOP' | 'COLLABORATION' | 'COFFEE_CHAT'
            // UI IDs: 'mentorship', 'workshops', 'projects'
            const modeMap: Record<string, string> = {
                'mentorship': 'MENTORSHIP',
                'workshops': 'WORKSHOP',
                'projects': 'COLLABORATION'
            };

            const mappedModes = exchangeModes.map(m => modeMap[m]).filter(Boolean);

            const payload: any = {
                headline,
                bio,
                yearsOfExp: typeof yearsOfExp === 'number' ? yearsOfExp : 0,
                exchangeModes: mappedModes
            };

            // Only add websiteUrl if it's not empty, to avoid validation errors
            if (portfolioUrl && portfolioUrl.trim() !== '') {
                payload.websiteUrl = portfolioUrl;
            }

            const updatedUser = await userService.updateProfile(payload);
            updateUser(updatedUser);

            // 2. Upload Avatar if selected
            if (avatarFile) {
                const userWithAvatar = await userService.updateAvatar(avatarFile);
                updateUser(userWithAvatar);
            }

            // 3. Navigate to Dashboard
            navigate('/');
        } catch (error: any) {
            console.error("Failed to update profile", error);
            // Extract error message from backend response if available
            const msg = error.response?.data?.message || t('manifesto.failedToSave');
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="h-screen w-full flex flex-col text-white font-display bg-background-dark overflow-y-auto overflow-x-hidden relative selection:bg-primary selection:text-background-dark text-slate-200">
            <div className="fixed inset-0 z-0 bg-deep-space pointer-events-none"></div>
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] mix-blend-screen"></div>
                <div className="absolute bottom-[-10%] right-[10%] w-[700px] h-[700px] bg-indigo-600/10 rounded-full blur-[140px] mix-blend-screen"></div>
                <div className="absolute top-[40%] left-[-10%] w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] mix-blend-screen"></div>
            </div>

            <header className="relative z-50 w-full border-b border-white/5 bg-[#020617]/50 backdrop-blur-md sticky top-0 shrink-0">
                <div className="max-w-[960px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative size-8">
                            <div className="absolute inset-0 bg-primary/20 rounded-full blur-md"></div>
                            <img
                                alt="Scuti Logo"
                                className="relative w-full h-full rounded-full border border-white/20 object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC4sfNa82wfYbF1Sa0EfQ_7UjOy8Wgc0KFmqEMB3kt_PZYKNdalkSnQk4SllRFS-UbWAziihAvHNckfJ5g4rIDugL8ekGHWbXcXg-S9oaLyagEzVxce4Xaakbto-LsKMscvDV1MNDSwrcPUCPKbByEEPTrHTQKbjBdyKOqJm6Uer00lXnLRCfjVllFnot-XSixoTIEVP5sFy5IHJjajw0_TivU6-MDXy4VmLLyFFddotUhfkscCQ5-76d_ZL3PJns99Mtu2DzpS3WPk"
                            />
                        </div>
                        <h1 className="text-white text-xl font-bold tracking-tight">Scuti</h1>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
                        <span>{t('manifesto.step3')}</span>
                        <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-full rounded-full shadow-[0_0_10px_rgba(0,245,212,0.5)]"></div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 flex-grow flex items-start justify-center p-6 sm:p-12">
                <div className="w-full max-w-[720px] flex flex-col gap-6 animate-fade-in-up">
                    <div className="bg-glass-card backdrop-blur-2xl border border-glass-border rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] overflow-hidden relative group ring-1 ring-white/5">
                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
                        <div className="p-8 sm:p-10 flex flex-col gap-8">
                            <div className="text-center space-y-2">
                                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">{t('manifesto.title')}</h2>
                                <p className="text-gray-400 text-lg font-light">{t('manifesto.subtitle')}</p>
                            </div>

                            <div className="flex flex-col items-center gap-4">
                                <div
                                    className="relative group/avatar cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="w-28 h-28 rounded-full border border-dashed border-gray-600 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center transition-all duration-300 group-hover/avatar:border-primary group-hover/avatar:bg-primary/5 group-hover/avatar:shadow-[0_0_20px_rgba(0,245,212,0.2)] overflow-hidden relative">
                                        <img alt="Profile Avatar" className="w-full h-full object-cover opacity-60 group-hover/avatar:opacity-40 transition-opacity" src={avatarPreview} />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 group-hover/avatar:text-primary transition-colors">
                                            <span className={`material-symbols-outlined text-3xl mb-1 ${avatarFile ? 'hidden' : 'block'}`}>add_a_photo</span>
                                        </div>
                                    </div>
                                    <div className="absolute bottom-0 right-0 bg-[#0f172a] border border-gray-600 p-1.5 rounded-full text-primary shadow-lg group-hover/avatar:border-primary transition-colors">
                                        <span className="material-symbols-outlined text-xs">edit</span>
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </div>
                            </div>

                            <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                                {error && (
                                <div role="alert" className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2 animate-pulse">
                                    <span className="material-symbols-outlined text-lg">error</span>
                                    {error}
                                </div>
                            )}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300" htmlFor="headline">{t('manifesto.headlineLabel')}</label>
                                    <input
                                        className="w-full bg-slate-900/40 backdrop-blur-md border border-glass-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 focus:bg-white/5 transition-all shadow-inner"
                                        id="headline"
                                        placeholder={t('manifesto.headlinePlaceholder')}
                                        type="text"
                                        value={headline}
                                        onChange={(e) => setHeadline(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                                    <div className="space-y-2 sm:col-span-8">
                                        <label className="block text-sm font-medium text-gray-300" htmlFor="portfolio">{t('manifesto.portfolioLabel')}</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 material-symbols-outlined text-lg">link</span>
                                            <input
                                                className="w-full bg-slate-900/40 backdrop-blur-md border border-glass-border rounded-xl pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 focus:bg-white/5 transition-all shadow-inner"
                                                id="portfolio"
                                                placeholder={t('manifesto.portfolioPlaceholder')}
                                                type="url"
                                                value={portfolioUrl}
                                                onChange={(e) => setPortfolioUrl(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2 sm:col-span-4">
                                        <label className="block text-sm font-medium text-gray-300" htmlFor="experience">{t('manifesto.experienceLabel')}</label>
                                        <div className="relative">
                                            <input
                                                className="w-full bg-slate-900/40 backdrop-blur-md border border-glass-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 focus:bg-white/5 transition-all shadow-inner text-center"
                                                id="experience"
                                                placeholder="0"
                                                type="number"
                                                value={yearsOfExp}
                                                onChange={(e) => setYearsOfExp(Number(e.target.value))}
                                            />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">{t('manifesto.years')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-300" htmlFor="bio">{t('manifesto.bioLabel')}</label>
                                    <div className="relative group/input">
                                        <textarea
                                            className="w-full bg-slate-900/40 backdrop-blur-md border border-glass-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 focus:bg-white/5 transition-all resize-none shadow-inner leading-relaxed"
                                            id="bio"
                                            placeholder={t('manifesto.bioPlaceholder')}
                                            rows={4}
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                        ></textarea>
                                        <div className="absolute bottom-3 right-3 text-xs text-gray-500">{bio.length}/500</div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-gray-300">{t('manifesto.preferredExchange')}</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {[
                                            { id: 'mentorship', icon: 'school', label: t('manifesto.mentorship'), sub: t('manifesto.mentorshipSub') },
                                            { id: 'workshops', icon: 'groups', label: t('manifesto.workshops'), sub: t('manifesto.workshopsSub') },
                                            { id: 'projects', icon: 'rocket_launch', label: t('manifesto.collaboration'), sub: t('manifesto.collaborationSub') }
                                        ].map(method => (
                                            <label key={method.id} className="relative flex items-center gap-3 p-3 rounded-xl border border-glass-border bg-slate-900/40 cursor-pointer hover:bg-white/5 hover:border-white/20 transition-all group">
                                                <input
                                                    className="peer sr-only"
                                                    name="exchange_method"
                                                    type="checkbox"
                                                    value={method.id}
                                                    checked={exchangeModes.includes(method.id)}
                                                    onChange={() => toggleExchangeMode(method.id)}
                                                />
                                                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 peer-checked:text-primary peer-checked:bg-primary/10 transition-colors">
                                                    <span className="material-symbols-outlined">{method.icon}</span>
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-gray-200 peer-checked:text-white">{method.label}</span>
                                                    <span className="text-[10px] text-gray-500">{method.sub}</span>
                                                </div>
                                                <div className="absolute inset-0 rounded-xl ring-1 ring-transparent peer-checked:ring-primary/50 transition-all pointer-events-none"></div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div className="bg-[#020617]/40 backdrop-blur-sm px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5">
                            <button onClick={() => navigate('/onboarding/expertise')} className="text-sm text-gray-500 hover:text-white transition-colors order-2 sm:order-1 font-medium">{t('manifesto.back')}</button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="w-full sm:w-auto px-8 py-3 bg-primary text-[#020617] font-bold text-sm rounded-lg hover:bg-[#33ffde] shadow-[0_0_15px_rgba(6,249,212,0.3)] hover:shadow-[0_0_25px_rgba(6,249,212,0.5)] transition-all duration-300 flex items-center justify-center gap-2 order-1 sm:order-2 group/btn disabled:opacity-50"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    {submitting ? t('manifesto.saving') : t('manifesto.goToDashboard')}
                                    <span className="material-symbols-outlined text-lg group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
                                </span>
                            </button>
                        </div>
                    </div>
                    <p className="text-center text-xs text-gray-500 max-w-sm mx-auto opacity-70 mb-10">
                        {t('manifesto.termsAgreement')} <a className="text-gray-400 hover:text-primary underline decoration-dotted transition-colors" href="#">{t('manifesto.termsOfService')}</a> {t('manifesto.and')} <a className="text-gray-400 hover:text-primary underline decoration-dotted transition-colors" href="#">{t('manifesto.privacyPolicy')}</a>.
                    </p>
                </div>
            </main>
        </div>
    );
};

export default ManifestoPage;
