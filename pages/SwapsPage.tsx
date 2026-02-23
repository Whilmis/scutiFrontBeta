import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SwapRequest, SwapStatus } from '../types';
import { SwapService } from '../services/swap.service';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SwapsPage: React.FC = () => {
    const { user, isAuthenticated } = useAuth();
    const [swaps, setSwaps] = useState<SwapRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { t } = useTranslation();

    // Toasts
    const [successToast, setSuccessToast] = useState('');

    const fetchSwaps = async () => {
        setLoading(true);
        try {
            const data = await SwapService.getSwaps();
            setSwaps(data);
        } catch (err: any) {
            console.error(err);
            setError(t('swaps.failedToLoad'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchSwaps();
        }
    }, [isAuthenticated]);

    const handleAccept = async (swapId: string) => {
        try {
            await SwapService.acceptSwap(swapId);
            setSuccessToast(t('swaps.swapAccepted'));
            fetchSwaps();
            setTimeout(() => setSuccessToast(''), 6000);
        } catch (err) {
            console.error(err);
            alert(t('swaps.failedToAccept'));
        }
    };

    const handleRejectOrCancel = async (swapId: string, isSender: boolean) => {
        try {
            await SwapService.rejectSwap(swapId);
            if (isSender) {
                setSuccessToast(t('swaps.swapCancelled'));
            } else {
                setSuccessToast(t('swaps.swapRejected'));
            }
            fetchSwaps();
            setTimeout(() => setSuccessToast(''), 4000);
        } catch (err) {
            console.error(err);
            alert(t('swaps.failedToUpdate'));
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-[500px] text-white">
                <p>{t('swaps.pleaseLogIn')}</p>
            </div>
        );
    }

    const getStatusBadge = (status: SwapStatus) => {
        const badges = {
            PENDING: <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{t('swaps.pending')}</span>,
            ACCEPTED: <span className="bg-green-500/10 text-green-500 border border-green-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{t('swaps.accepted')}</span>,
            REJECTED: <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{t('swaps.rejected')}</span>,
            CANCELLED: <span className="bg-gray-500/10 text-gray-400 border border-gray-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{t('swaps.cancelled')}</span>,
        };
        return badges[status] || null;
    };

    return (
        <div className="p-8 max-w-6xl mx-auto animate-fade-in-up">
            {successToast && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-[#12121A] border border-primary/50 text-white px-8 py-4 rounded-full shadow-[0_0_30px_rgba(19,236,200,0.3)] flex items-center gap-4 animate-fade-in-up">
                    <span className="material-symbols-outlined text-primary">check_circle</span>
                    <span className="font-bold text-sm">{successToast}</span>
                    <button onClick={() => setSuccessToast('')} className="ml-4 text-gray-500 hover:text-white">
                        <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                </div>
            )}

            <header className="mb-10 flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-white font-display tracking-tight flex items-center gap-4">
                        <span className="material-symbols-outlined text-primary text-4xl">swap_horiz</span>
                        {t('swaps.title')}
                    </h1>
                    <p className="text-gray-400 font-medium mt-2">{t('swaps.subtitle')}</p>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : error ? (
                <div className="text-center py-20 text-red-500">{error}</div>
            ) : swaps.length === 0 ? (
                <div className="glass-panel text-center py-32 rounded-[2rem] border border-white/5 bg-white/[0.02]">
                    <span className="material-symbols-outlined text-6xl text-gray-600 mb-6">inbox</span>
                    <h3 className="text-white text-2xl font-black mb-2 font-display">{t('swaps.noSwapsYet')}</h3>
                    <p className="text-gray-500 mb-8 max-w-sm mx-auto">{t('swaps.noSwapsDesc')}</p>
                    <Link to="/discovery" className="px-8 py-3 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-primary transition-all rounded-xl text-white font-bold text-xs uppercase tracking-widest">
                        {t('swaps.exploreCourses')}
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6">
                    {swaps.map((swap) => {
                        const isSender = swap.senderId === user?.id;

                        return (
                            <div key={swap.id} className="glass-panel p-6 lg:p-8 rounded-[2rem] border border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-8 items-center relative overflow-hidden group">
                                {/* Background glow for incoming PENDING */}
                                {!isSender && swap.status === 'PENDING' && (
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                                )}

                                {/* Context Status */}
                                <div className="absolute top-6 right-6">
                                    {getStatusBadge(swap.status)}
                                </div>

                                <div className="flex-1 w-full relative z-10">
                                    {isSender ? (
                                        <div className="mb-6">
                                            <p className="text-gray-400 font-medium mb-1 flex items-center gap-2">
                                                <span className="material-symbols-outlined text-sm">flight_takeoff</span>
                                                {t('swaps.youSentProposal')} <strong className="text-white">{swap.receiver?.fullName}</strong>
                                            </p>
                                            <p className="text-xs text-gray-500">{new Date(swap.createdAt).toLocaleString()}</p>
                                        </div>
                                    ) : (
                                        <div className="mb-6">
                                            <p className="text-white font-medium mb-1 flex items-center gap-2">
                                                <span className="material-symbols-outlined text-primary text-sm">front_hand</span>
                                                <strong className="text-primary">{swap.sender?.fullName}</strong> {t('swaps.wantsToSwap')}
                                            </p>
                                            <p className="text-xs text-gray-500">{new Date(swap.createdAt).toLocaleString()}</p>
                                        </div>
                                    )}

                                    <div className="grid md:grid-cols-2 gap-4 lg:gap-8 items-center bg-black/20 p-6 rounded-2xl border border-white/5">
                                        {/* Course A */}
                                        <div className="flex items-center gap-4">
                                            <div className="size-16 rounded-xl overflow-hidden shrink-0 border border-white/10 relative group-hover:scale-105 transition-transform">
                                                <img src={isSender ? swap.offeredCourse?.coverImage || '' : swap.requestedCourse?.coverImage || ''} alt="Course A" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                    <div className="text-[10px] font-black uppercase text-white tracking-widest text-center px-1">
                                                        {isSender ? t('swaps.offer') : t('swaps.give')}
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-sm line-clamp-2">{isSender ? swap.offeredCourse?.title : swap.requestedCourse?.title}</p>
                                            </div>
                                        </div>

                                        {/* Directional Arrow */}
                                        <div className="hidden md:flex justify-center -mx-4 z-10">
                                            <div className="size-10 bg-[#1A1A24] border border-white/10 rounded-full flex items-center justify-center text-gray-500 shadow-xl">
                                                <span className="material-symbols-outlined">sync_alt</span>
                                            </div>
                                        </div>

                                        {/* Course B */}
                                        <div className="flex items-center gap-4">
                                            <div className="size-16 rounded-xl overflow-hidden shrink-0 border border-primary/20 relative group-hover:scale-105 transition-transform">
                                                <img src={isSender ? swap.requestedCourse?.coverImage || '' : swap.offeredCourse?.coverImage || ''} alt="Course B" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-primary/40 flex items-center justify-center">
                                                    <div className="text-[10px] font-black uppercase text-[#0F0F16] tracking-widest text-center px-1">
                                                        {isSender ? t('swaps.want') : t('swaps.receive')}
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-sm line-clamp-2">{isSender ? swap.requestedCourse?.title : swap.offeredCourse?.title}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {swap.message && (
                                        <div className="mt-6 bg-white/5 p-4 rounded-xl border border-white/5 border-l-2 border-l-primary/50 relative">
                                            <span className="material-symbols-outlined absolute -left-3 -top-3 text-gray-500 bg-[#12121A] p-0.5 rounded-full text-base">format_quote</span>
                                            <p className="text-sm text-gray-300 italic">"{swap.message}"</p>
                                        </div>
                                    )}
                                </div>

                                {/* Actions Panel */}
                                <div className="shrink-0 flex flex-row md:flex-col gap-3 w-full md:w-48 relative z-10 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                                    {status === 'PENDING' && swap.status === 'PENDING' && (
                                        <>
                                            {!isSender ? (
                                                <>
                                                    <button
                                                        onClick={() => handleAccept(swap.id)}
                                                        className="flex-1 md:w-full py-3 bg-primary text-black font-black uppercase text-[10px] tracking-[0.2em] rounded-xl hover:brightness-110 shadow-[0_0_20px_rgba(19,236,200,0.2)] transition-all flex items-center justify-center gap-2"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">check</span> {t('swaps.accept')}
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectOrCancel(swap.id, isSender)}
                                                        className="flex-1 md:w-full py-3 border border-red-500/50 text-red-500 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">close</span> {t('swaps.reject')}
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => handleRejectOrCancel(swap.id, isSender)}
                                                    className="w-full py-3 bg-white/5 border border-white/10 text-gray-400 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 transition-all flex items-center justify-center gap-2"
                                                >
                                                    {t('swaps.cancelRequest')}
                                                </button>
                                            )}
                                        </>
                                    )}

                                    {swap.status === 'ACCEPTED' && (
                                        <Link to={`/classroom/${isSender ? swap.requestedCourseId : swap.offeredCourseId}`} className="w-full py-3 bg-white/5 border border-white/10 hover:border-primary/50 text-white hover:text-primary transition-colors font-black uppercase text-[10px] tracking-[0.2em] rounded-xl flex items-center justify-center gap-2 relative group-hover:bg-primary/5">
                                            <span className="material-symbols-outlined text-sm text-primary">play_arrow</span>
                                            {t('swaps.goToCourse')}
                                        </Link>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SwapsPage;
