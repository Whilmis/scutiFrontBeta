
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const scutiLogoUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuC4sfNa82wfYbF1Sa0EfQ_7UjOy8Wgc0KFmqEMB3kt_PZYKNdalkSnQk4SllRFS-UbWAziihAvHNckfJ5g4rIDugL8ekGHWbXcXg-S9oaLyagEzVxce4Xaakbto-LsKMscvDV1MNDSwrcPUCPKbByEEPTrHTQKbjBdyKOqJm6Uer00lXnLRCfjVllFnot-XSixoTIEVP5sFy5IHJjajw0_TivU6-MDXy4VmLLyFFddotUhfkscCQ5-76d_ZL3PJns99Mtu2DzpS3WPk";

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Register
      await authService.register(email, password, fullName);

      // 2. Login automatically
      const loginData = await authService.login(email, password);
      login(loginData);

      // 3. Navigate to onboarding
      navigate('/onboarding/expertise');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || t('auth.registrationFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-scuti-dark overflow-y-auto">
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 scuti-bg"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] mix-blend-screen opacity-30 translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-900/40 rounded-full blur-[100px] mix-blend-screen opacity-50 -translate-x-1/3 translate-y-1/3"></div>
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-md px-6 py-12 animate-fade-in-up">
        <div className="w-full rounded-2xl border border-white/10 bg-[#080E21]/60 backdrop-blur-xl shadow-2xl shadow-black/60 p-8 sm:p-10">
          <div className="mb-8 text-center flex flex-col items-center">
            <div className="relative size-12 mb-4">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md animate-pulse"></div>
              <img
                alt="Scuti Logo"
                className="relative w-full h-full rounded-full border border-white/20 object-cover shadow-neon"
                src={scutiLogoUrl}
              />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2 font-display">{t('auth.joinScuti')}</h1>
            <p className="text-slate-400 text-sm font-medium">{t('auth.enterDetails')}</p>
          </div>

          <form className="space-y-5" onSubmit={handleCreateAccount}>
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">{t('auth.fullName')}</label>
              <div className="relative group">
                <input
                  className="w-full bg-[#121A35]/50 border border-white/10 rounded-lg px-4 h-12 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 hover:border-white/20"
                  placeholder={t('auth.fullNamePlaceholder')}
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <div className="absolute right-3 top-3 text-slate-500 group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">{t('auth.emailAddress')}</label>
              <div className="relative group">
                <input
                  className="w-full bg-[#121A35]/50 border border-white/10 rounded-lg px-4 h-12 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 hover:border-white/20"
                  placeholder={t('auth.emailPlaceholder')}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div className="absolute right-3 top-3 text-slate-500 group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">{t('auth.password')}</label>
              <div className="relative group">
                <input
                  className="w-full bg-[#121A35]/50 border border-white/10 rounded-lg pl-4 pr-12 h-12 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 hover:border-white/20"
                  placeholder={t('auth.passwordHidePlaceholder')}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button className="absolute right-3 top-3 text-slate-500 hover:text-white transition-colors cursor-pointer focus:outline-none" type="button">
                  <span className="material-symbols-outlined text-[20px]">visibility</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-scuti-dark font-bold h-12 rounded-lg mt-6 shadow-[0_0_20px_rgba(0,245,212,0.3)] hover:shadow-[0_0_25px_rgba(0,245,212,0.5)] hover:bg-[#33f7dd] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <span>{loading ? t('auth.creatingAccount') : t('auth.createAccount')}</span>
              {!loading && <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">arrow_forward</span>}
            </button>
          </form>

          <div className="flex items-center gap-3 my-8">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-slate-500 text-sm font-medium">{t('auth.orContinueWith')}</span>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button type="button" onClick={() => navigate('/onboarding/expertise')} className="flex items-center justify-center gap-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg py-2.5 transition-all duration-200 group">
              <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0">
                <img alt="Google" className="w-full h-full object-cover" src={scutiLogoUrl} />
              </div>
              <span className="text-sm font-medium text-white">Google</span>
            </button>
            <button type="button" onClick={() => navigate('/onboarding/expertise')} className="flex items-center justify-center gap-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg py-2.5 transition-all duration-200 group">
              <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0">
                <img alt="GitHub" className="w-full h-full object-cover" src={scutiLogoUrl} />
              </div>
              <span className="text-sm font-medium text-white">GitHub</span>
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-slate-400 text-sm font-medium">
              {t('auth.alreadyHaveAccount')}
              <Link className="text-primary font-semibold hover:text-[#33f7dd] transition-colors ml-1" to="/login">{t('auth.logIn')}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
