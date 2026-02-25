
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../components/LanguageSwitcher';
import logo from './assets/logo.png'


const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();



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
    <div className="relative min-h-screen w-full flex items-center justify-center bg-scuti-dark overflow-y-auto">
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 scuti-bg"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] mix-blend-screen opacity-30 translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-900/40 rounded-full blur-[100px] mix-blend-screen opacity-50 -translate-x-1/3 translate-y-1/3"></div>
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      </div>

      <div className="absolute top-6 right-6 z-20">
        <LanguageSwitcher />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md px-6 py-12 animate-fade-in-up">
        <div className="w-full rounded-2xl border border-white/10 bg-[#080E21]/60 backdrop-blur-xl shadow-2xl shadow-black/60 p-8 sm:p-10">

          {/* Logo & Header */}
          <div className="flex flex-col items-center gap-2 mb-8 text-center">
            <div className="relative mb-6 flex justify-center">
              {/* Glow effect behind logo */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
              {/* Logo image, auto width based on height to preserve aspect ratio */}
              <img
                alt="Scuti Logo"
                className="relative h-24 sm:h-28 w-auto object-contain drop-shadow-[0_0_15px_rgba(12,233,203,0.3)]"
                src={logo}
              />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2 font-display">{t('auth.welcomeBack')}</h1>
            <p className="text-slate-400 text-sm font-medium">{t('auth.continueJourney')}</p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg text-center">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">{t('auth.email')}</label>
              <div className="relative group">
                <input
                  className="w-full bg-[#121A35]/50 border border-white/10 rounded-lg pl-12 pr-4 h-12 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 hover:border-white/20"
                  placeholder={t('auth.emailPlaceholder')}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div className="absolute left-4 top-3 text-slate-500 group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </div>
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-medium text-slate-300">{t('auth.password')}</label>
              </div>
              <div className="relative group">
                <input
                  className="w-full bg-[#121A35]/50 border border-white/10 rounded-lg pl-12 pr-12 h-12 text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 hover:border-white/20"
                  placeholder={t('auth.passwordPlaceholder')}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div className="absolute left-4 top-3 text-slate-500 group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <button
                  className="absolute right-4 top-3 text-slate-500 hover:text-white transition-colors cursor-pointer focus:outline-none"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
              <div className="flex justify-end pr-1 mt-1">
                <a className="text-slate-400 hover:text-primary text-xs font-medium transition-colors" href="#">{t('auth.forgotPassword')}</a>
              </div>
            </div>

            {/* Submit Button */}
            <button
              className="w-full bg-primary text-scuti-dark font-bold h-12 rounded-lg mt-6 shadow-[0_0_20px_rgba(0,245,212,0.3)] hover:shadow-[0_0_25px_rgba(0,245,212,0.5)] hover:bg-[#33f7dd] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading}
            >
              <span>{loading ? t('auth.loggingIn') : t('auth.logIn')}</span>
              {!loading && <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">arrow_forward</span>}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center flex flex-col items-center gap-6">
            <p className="text-slate-400 text-sm font-medium">
              {t('auth.noAccount')}
              <Link className="text-primary font-semibold hover:text-[#33f7dd] transition-colors ml-1" to="/signup">{t('auth.signUp')}</Link>
            </p>

            {/* Bottom Links */}
            <div className="flex justify-center gap-4 text-xs text-slate-500">
              <a className="hover:text-slate-300 transition-colors" href="#">{t('auth.termsOfService')}</a>
              <span className="text-slate-600">•</span>
              <a className="hover:text-slate-300 transition-colors" href="#">{t('auth.privacyPolicy')}</a>
              <span className="text-slate-600">•</span>
              <a className="hover:text-slate-300 transition-colors" href="#">{t('auth.helpCenter')}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
