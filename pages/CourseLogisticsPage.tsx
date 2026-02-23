
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CourseService } from '../services/course.service';
import LocationPicker from '../components/LocationPicker';
import { useTranslation } from 'react-i18next';

const CourseLogisticsPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');
    const { t } = useTranslation();

    // Form State
    const [price, setPrice] = useState('');
    const [currency, setCurrency] = useState('USD');
    const [isSwapOpen, setIsSwapOpen] = useState(true);
    const [location, setLocation] = useState(''); // Address string
    const [latitude, setLatitude] = useState<number | undefined>(undefined);
    const [longitude, setLongitude] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(false);

    const handleNext = async () => {
        if (!courseId) return;

        try {
            setLoading(true);
            const payload = {
                price: parseFloat(price) || 0,
                currency,
                isSwapOpen,
                deliveryMode: location ? 'IN_PERSON' : 'ONLINE',
                address: location,
                latitude,
                longitude,
                frequency: 'Weekly'
            };

            // @ts-ignore
            await CourseService.updateLogistics(courseId, payload);
            navigate(`/create-course/review?courseId=${courseId}`);
        } catch (error) {
            console.error("Failed to update logistics", error);
        } finally {
            setLoading(false);
        }
    };

    if (!courseId) {
        return <div className="p-10 text-white">{t('courseLogistics.courseIdMissing')}</div>;
    }

    return (
        <div className="flex flex-col relative overflow-y-auto no-scrollbar pb-20">
            <div className="flex-1 p-6 lg:p-10 max-w-4xl mx-auto w-full animate-fade-in-up">
                {/* Stepper */}
                <div className="mb-10 w-full flex justify-between relative px-4">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-800 -z-10 -translate-y-1/2"></div>
                    <div className="absolute top-1/2 left-0 w-2/3 h-0.5 bg-primary/30 -z-10 -translate-y-1/2"></div>

                    <div className="flex items-center gap-2 bg-[#0B1426] px-3 py-1 rounded-full opacity-60">
                        <span className="material-symbols-outlined text-primary text-sm">check</span>
                        <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{t('courseLogistics.stepInfo')}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#0B1426] px-3 py-1 rounded-full opacity-60">
                        <span className="material-symbols-outlined text-primary text-sm">check</span>
                        <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{t('courseLogistics.stepCurriculum')}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#0B1426] px-3 py-1 rounded-full shadow-[0_0_20px_rgba(19,236,200,0.2)] ring-1 ring-primary/30">
                        <div className="w-8 h-8 rounded-full bg-primary text-slate-900 font-bold flex items-center justify-center text-sm">3</div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white">{t('courseLogistics.stepLogistics')}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#0B1426] px-3 py-1 rounded-full opacity-40">
                        <div className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center text-sm">4</div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{t('courseLogistics.stepReview')}</span>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="glass-panel rounded-3xl p-8 space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                            <span className="material-symbols-outlined text-primary">payments</span>
                            {t('courseLogistics.pricingAndExchange')}
                        </h2>
                        <div
                            className={`bg-slate-900/40 border ${isSwapOpen ? 'border-primary/50' : 'border-white/10'} rounded-xl p-5 flex items-center justify-between group cursor-pointer transition-all`}
                            onClick={() => setIsSwapOpen(!isSwapOpen)}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 group-hover:bg-blue-500/20 transition-all">
                                    <span className="material-symbols-outlined">swap_horiz</span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-white">{t('courseLogistics.openToSwap')}</p>
                                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{t('courseLogistics.allowSkillExchanges')}</p>
                                </div>
                            </div>
                            <div className={`relative inline-block w-12 h-6 rounded-full transition-colors ${isSwapOpen ? 'bg-primary' : 'bg-gray-700'}`}>
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isSwapOpen ? 'left-7' : 'left-1'}`}></div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('courseLogistics.price')}</label>
                                <div className="flex items-center px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 focus-within:border-primary transition-all">
                                    <span className="material-symbols-outlined text-gray-500 mr-2">payments</span>
                                    <input
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className="bg-transparent border-none focus:ring-0 flex-1 text-white placeholder:text-gray-600"
                                        placeholder="49.99"
                                        type="number"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('courseLogistics.currency')}</label>
                                <div className="flex items-center px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 focus-within:border-primary transition-all relative">
                                    <select
                                        value={currency}
                                        onChange={(e) => setCurrency(e.target.value)}
                                        className="bg-transparent border-none focus:ring-0 flex-1 text-white appearance-none cursor-pointer [&>option]:bg-slate-900 w-full"
                                    >
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                        <option value="MXN">MXN ($)</option>
                                    </select>
                                    <span className="material-symbols-outlined text-gray-500 absolute right-4 pointer-events-none">expand_more</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel rounded-3xl p-8 space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                            <span className="material-symbols-outlined text-primary">location_on</span>
                            {t('courseLogistics.inPersonLocations')}
                        </h2>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('courseLogistics.searchLocation')}</label>
                                <LocationPicker
                                    value={location}
                                    onChange={(addr, lat, lng) => {
                                        setLocation(addr);
                                        setLatitude(lat);
                                        setLongitude(lng);
                                    }}
                                />
                            </div>
                            {location && (
                                <div className="p-4 bg-primary/5 border border-primary/30 rounded-xl flex justify-between items-center group">
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-secondary drop-shadow-[0_0_5px_rgba(255,191,0,0.4)]">location_on</span>
                                        <div>
                                            <p className="text-sm font-bold text-white">{t('courseLogistics.selectedLocation')}</p>
                                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">{location}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setLocation('')} className="material-symbols-outlined text-gray-500 text-sm hover:text-white transition-colors">close</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between mt-10">
                    <button className="text-gray-400 hover:text-white font-medium flex items-center gap-2" onClick={() => navigate(`/create-course/curriculum?courseId=${courseId}`)}>
                        <span className="material-symbols-outlined">arrow_back</span> {t('courseLogistics.back')}
                    </button>
                    <button
                        className="bg-primary text-slate-900 px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? t('courseLogistics.saving') : t('courseLogistics.nextReview')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseLogisticsPage;
