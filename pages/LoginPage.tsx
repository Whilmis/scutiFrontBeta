
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const scutiLogoUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuC4sfNa82wfYbF1Sa0EfQ_7UjOy8Wgc0KFmqEMB3kt_PZYKNdalkSnQk4SllRFS-UbWAziihAvHNckfJ5g4rIDugL8ekGHWbXcXg-S9oaLyagEzVxce4Xaakbto-LsKMscvDV1MNDSwrcPUCPKbByEEPTrHTQKbjBdyKOqJm6Uer00lXnLRCfjVllFnot-XSixoTIEVP5sFy5IHJjajw0_TivU6-MDXy4VmLLyFFddotUhfkscCQ5-76d_ZL3PJns99Mtu2DzpS3WPk";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await authService.login(email, password);
      login(data); // Pass full data so AuthContext extracts token AND user
      // Navigate is handled by App.tsx redirect usually, or we can explicit navigate
      // navigate('/'); 
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col scuti-bg overflow-hidden items-center justify-center p-4">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none"></div>

      {/* Main Login Card */}
      <div className="glass-panel w-full max-w-[480px] rounded-2xl p-8 sm:p-10 flex flex-col gap-6 relative z-10 animate-fade-in-up">
        {/* Logo & Header */}
        <div className="flex flex-col items-center gap-2 mb-2 text-center">
          <div className="relative size-16 mb-4">
            <div className="absolute inset-0 bg-primary/30 rounded-full blur-lg animate-pulse"></div>
            <img
              alt="Scuti Logo"
              className="relative w-full h-full rounded-full border border-white/20 object-cover shadow-neon"
              src={scutiLogoUrl}
            />
          </div>
          <h1 className="text-white text-3xl font-black leading-tight tracking-[-0.033em]">{t('auth.welcomeBack')}</h1>
          <p className="text-gray-400 text-sm font-normal leading-normal">{t('auth.continueJourney')}</p>
        </div>

        {/* Social Login Buttons - Updated with Scuti Logo as requested */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            className="flex items-center justify-center gap-3 h-12 rounded-lg bg-input-bg border border-glass-border hover:bg-white/5 transition-all text-white text-sm font-medium"
          >
            <img alt="Scuti Google" className="size-5 rounded-full" src={scutiLogoUrl} />
            <span>Google</span>
          </button>
          <button
            type="button"
            className="flex items-center justify-center gap-3 h-12 rounded-lg bg-input-bg border border-glass-border hover:bg-white/5 transition-all text-white text-sm font-medium"
          >
            <img alt="Scuti GitHub" className="size-5 rounded-full" src={scutiLogoUrl} />
            <span>GitHub</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-glass-border"></div>
          <span className="flex-shrink-0 mx-4 text-gray-500 text-xs uppercase tracking-wider font-medium">{t('auth.orLoginWithEmail')}</span>
          <div className="flex-grow border-t border-glass-border"></div>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg text-center">
              {error}
            </div>
          )}
          {/* Email Input */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-300 text-sm font-medium leading-none">{t('auth.email')}</label>
            <div className="glass-input flex items-center w-full rounded-lg bg-input-bg border border-glass-border transition-all duration-200 focus-within:border-primary">
              <div className="pl-4 text-gray-400">
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </div>
              <input
                className="w-full bg-transparent border-none text-white placeholder:text-gray-500 focus:ring-0 p-3 text-sm"
                placeholder={t('auth.emailPlaceholder')}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          {/* Password Input */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-gray-300 text-sm font-medium leading-none">{t('auth.password')}</label>
            </div>
            <div className="glass-input flex items-center w-full rounded-lg bg-input-bg border border-glass-border transition-all duration-200 focus-within:border-primary">
              <div className="pl-4 text-gray-400">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </div>
              <input
                className="w-full bg-transparent border-none text-white placeholder:text-gray-500 focus:ring-0 p-3 text-sm"
                placeholder={t('auth.passwordPlaceholder')}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button className="pr-4 text-gray-500 hover:text-gray-300 transition-colors" type="button">
                <span className="material-symbols-outlined text-[20px]">visibility</span>
              </button>
            </div>
            <div className="flex justify-end">
              <a className="text-gray-400 hover:text-primary text-xs transition-colors" href="#">{t('auth.forgotPassword')}</a>
            </div>
          </div>
          {/* Submit Button */}
          <button
            className="w-full h-11 rounded-lg bg-primary hover:bg-primary-hover text-scuti-dark font-bold text-sm tracking-wide transition-all shadow-[0_0_15px_rgba(0,245,33,0.3)] hover:shadow-[0_0_25px_rgba(0,245,33,0.5)] mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={loading}
          >
            {loading ? t('auth.loggingIn') : t('auth.logIn')}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center pt-2">
          <p className="text-gray-400 text-sm">
            {t('auth.noAccount')}
            <Link className="text-primary font-semibold hover:underline ml-1" to="/signup">{t('auth.signUp')}</Link>
          </p>
        </div>
      </div>

      {/* Bottom Links */}
      <div className="mt-8 flex gap-6 text-xs text-gray-500">
        <a className="hover:text-gray-300 transition-colors" href="#">{t('auth.termsOfService')}</a>
        <a className="hover:text-gray-300 transition-colors" href="#">{t('auth.privacyPolicy')}</a>
        <a className="hover:text-gray-300 transition-colors" href="#">{t('auth.helpCenter')}</a>
      </div>
    </div>
  );
};

export default LoginPage;
