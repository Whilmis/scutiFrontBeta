import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { OrderService } from '../services/order.service';
import { CourseService } from '../services/course.service';
import { SwapService } from '../services/swap.service';
import { useAuth } from '../context/AuthContext';
import { Order, SwapRequest } from '../types';
import { useTranslation } from 'react-i18next';

const CourseManagePage: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'swaps'>('orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [swaps, setSwaps] = useState<SwapRequest[]>([]);

    const [loading, setLoading] = useState(false);
    const [course, setCourse] = useState<any>(null);
    const [selectedProof, setSelectedProof] = useState<string | null>(null);
    const { t } = useTranslation();

    useEffect(() => {
        if (courseId) {
            fetchCourse();
            fetchOrders();
        }
    }, [courseId]);

    useEffect(() => {
        if (courseId && user) {
            fetchSwaps();
        }
    }, [courseId, user]);

    const fetchCourse = async () => {
        try {
            const data = await CourseService.getCourse(courseId!);
            setCourse(data);
        } catch (error) {
            console.error("Failed to fetch course", error);
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await OrderService.getCourseOrders(courseId!);
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSwaps = async () => {
        try {
            const data = await SwapService.getSwaps();
            // Filter incoming swap requests that target exactly this course
            const courseSwaps = data.filter(s => s.requestedCourseId === courseId && s.receiverId === user?.id);
            setSwaps(courseSwaps);
        } catch (error) {
            console.error("Failed to fetch swaps", error);
        }
    };

    const handleApprove = async (orderId: string) => {
        if (!confirm(t('courseManage.confirmApprove'))) return;
        try {
            await OrderService.approveOrder(orderId);
            fetchOrders();
            alert(t('courseManage.orderApprovedSuccess'));
        } catch (error) {
            console.error("Failed to approve order", error);
            alert(t('courseManage.orderApprovedFail'));
        }
    };

    const handleAcceptSwap = async (swapId: string) => {
        if (!confirm(t('courseManage.confirmAcceptSwap'))) return;
        try {
            await SwapService.acceptSwap(swapId);
            fetchSwaps();
            alert(t('courseManage.acceptSwapSuccess'));
        } catch (error) {
            console.error(error);
            alert(t('courseManage.acceptSwapFail'));
        }
    };

    const handleRejectSwap = async (swapId: string) => {
        if (!confirm(t('courseManage.confirmRejectSwap'))) return;
        try {
            await SwapService.rejectSwap(swapId);
            fetchSwaps();
            alert(t('courseManage.rejectSwapSuccess'));
        } catch (error) {
            console.error(error);
            alert(t('courseManage.rejectSwapFail'));
        }
    };

    if (!course) return <div className="p-10 text-white text-center">{t('courseManage.loadingCourse')}</div>;

    return (
        <div className="p-6 md:p-10 animate-fade-in-up pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <button onClick={() => navigate('/my-courses')} className="text-xs font-bold text-slate-400 hover:text-white mb-2 flex items-center gap-1 uppercase tracking-wider">
                        <span className="material-icons text-sm">arrow_back</span> {t('courseManage.backToMyCourses')}
                    </button>
                    <h1 className="text-3xl font-bold text-white tracking-tight font-display">{course.title}</h1>
                    <p className="text-gray-400 mt-1">{t('courseManage.managementDashboard')}</p>
                </div>
                <div className="glass-panel p-1 rounded-xl flex gap-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'overview' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('courseManage.overview')}
                    </button>
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('courseManage.enrollments')}
                        {orders.filter(o => o.status === 'PENDING').length > 0 && (
                            <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[10px]">{orders.filter(o => o.status === 'PENDING').length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('swaps')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'swaps' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('courseManage.swaps')}
                        {swaps.filter(s => s.status === 'PENDING').length > 0 && (
                            <span className="bg-yellow-500 text-black px-1.5 py-0.5 rounded-full text-[10px]">{swaps.filter(s => s.status === 'PENDING').length}</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Content */}
            {activeTab === 'orders' && (
                <div className="glass-panel rounded-3xl p-6 md:p-8">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <span className="material-icons text-primary">receipt_long</span>
                        {t('courseManage.enrollmentRequests')}
                    </h2>

                    {loading ? (
                        <div className="text-center py-10 text-gray-500">{t('courseManage.loadingOrders')}</div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 bg-white/5 rounded-2xl border border-dashed border-white/10">
                            {t('courseManage.noEnrollments')}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/10 text-xs font-bold text-gray-400 uppercase tracking-wider">
                                        <th className="p-4">{t('courseManage.student')}</th>
                                        <th className="p-4">{t('courseManage.date')}</th>
                                        <th className="p-4">{t('courseManage.method')}</th>
                                        <th className="p-4">{t('courseManage.proof')}</th>
                                        <th className="p-4">{t('courseManage.status')}</th>
                                        <th className="p-4 text-right">{t('courseManage.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {orders.map(order => (
                                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                                        {order.user?.fullName?.[0] || t('courseManage.unknown').charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-white">{order.user?.fullName || t('courseManage.unknown')}</p>
                                                        <p className="text-xs text-gray-500">{order.user?.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-300">
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-bold text-gray-300">{order.method}</span>
                                            </td>
                                            <td className="p-4">
                                                {order.proofUrl ? (
                                                    <button
                                                        onClick={() => setSelectedProof(order.proofUrl!)}
                                                        className="flex items-center gap-1 text-primary hover:underline text-xs font-bold"
                                                    >
                                                        <span className="material-icons text-sm">visibility</span> {t('courseManage.view')}
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-600 text-xs italic">{t('courseManage.noProof')}</span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${order.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    order.status === 'COMPLETED' ? 'bg-green-500/20 text-green-400' :
                                                        'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                {order.status === 'PENDING' && (
                                                    <button
                                                        onClick={() => handleApprove(order.id)}
                                                        className="px-4 py-2 bg-primary text-scuti-dark rounded-lg font-bold text-xs hover:bg-white transition-colors shadow-lg shadow-primary/20"
                                                    >
                                                        {t('courseManage.approve')}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'swaps' && (
                <div className="glass-panel rounded-3xl p-6 md:p-8">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">swap_horiz</span>
                        {t('courseManage.swapRequests')}
                    </h2>

                    {loading ? (
                        <div className="text-center py-10 text-gray-500">{t('courseManage.loadingSwaps')}</div>
                    ) : swaps.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 bg-white/5 rounded-2xl border border-dashed border-white/10">
                            {t('courseManage.noSwaps')}
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {swaps.map(swap => (
                                <div key={swap.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                                {swap.sender?.fullName?.[0] || t('courseManage.unknown').charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-sm">{swap.sender?.fullName}</p>
                                                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{new Date(swap.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="text-gray-400 text-sm">{t('courseManage.offers')}</span>
                                            <Link to={`/course/${swap.offeredCourseId}`} target="_blank" className="flex items-center gap-2 bg-white/5 pr-3 pl-1 py-1 rounded-full border border-white/10 hover:border-primary/50 transition-colors group cursor-pointer">
                                                <img src={swap.offeredCourse?.coverImage || ''} alt="cover" className="w-6 h-6 rounded-full object-cover group-hover:scale-105 transition-transform" />
                                                <strong className="text-primary text-xs truncate max-w-[200px] group-hover:underline">{swap.offeredCourse?.title}</strong>
                                            </Link>
                                        </div>
                                        {swap.message && (
                                            <p className="mt-3 text-xs text-gray-400 italic border-l-2 border-primary/50 pl-3">"{swap.message}"</p>
                                        )}
                                    </div>

                                    <div className="shrink-0 flex items-center gap-4">
                                        <div className="text-right mr-2 md:mr-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${swap.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400' :
                                                swap.status === 'ACCEPTED' ? 'bg-green-500/20 text-green-400' :
                                                    'bg-red-500/20 text-red-500'
                                                }`}>
                                                {swap.status}
                                            </span>
                                        </div>

                                        {swap.status === 'PENDING' && (
                                            <div className="flex flex-col gap-2">
                                                <button onClick={() => handleAcceptSwap(swap.id)} className="px-6 py-2 bg-primary text-black font-black uppercase tracking-widest text-xs rounded-xl hover:brightness-110 shadow-lg shadow-primary/20">
                                                    {t('courseManage.accept')}
                                                </button>
                                                <button onClick={() => handleRejectSwap(swap.id)} className="px-6 py-2 border border-red-500/50 text-red-500 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                                                    {t('courseManage.reject')}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'overview' && (
                <div className="text-center py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/10">
                    <span className="material-icons text-4xl mb-2">analytics</span>
                    <p>{t('courseManage.overviewComingSoon')}</p>
                </div>
            )}

            {/* Proof Modal */}
            {selectedProof && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setSelectedProof(null)}>
                    <div className="relative max-w-2xl w-full max-h-[90vh] overflow-auto">
                        <img src={selectedProof} alt="Payment Proof" className="w-full rounded-xl border border-white/20 shadow-2xl" />
                        <button
                            onClick={() => setSelectedProof(null)}
                            className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-red-500 transition-colors"
                        >
                            <span className="material-icons">close</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseManagePage;
