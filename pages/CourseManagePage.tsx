import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { OrderService } from '../services/order.service';
import { CourseService } from '../services/course.service';
import { Order } from '../types';

const CourseManagePage: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'orders'>('orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    const [course, setCourse] = useState<any>(null);
    const [selectedProof, setSelectedProof] = useState<string | null>(null);

    useEffect(() => {
        if (courseId) {
            fetchCourse();
            if (activeTab === 'orders') {
                fetchOrders();
            }
        }
    }, [courseId, activeTab]);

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
            // Filter locally if backend returns all, though prompt implied backend filtering or we do it here.
            // Let's filter for pending ones for the "Pending" view, or show all with status.
            // For now, we will show all but highlight pending.
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (orderId: string) => {
        if (!confirm("Are you sure you want to approve this enrollment?")) return;
        try {
            await OrderService.approveOrder(orderId);
            // Refresh list
            fetchOrders();
            // show toast (mock)
            alert("Order approved successfully");
        } catch (error) {
            console.error("Failed to approve order", error);
            alert("Failed to approve order");
        }
    };

    if (!course) return <div className="p-10 text-white text-center">Loading course...</div>;

    return (
        <div className="p-6 md:p-10 animate-fade-in-up pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <button onClick={() => navigate('/my-courses')} className="text-xs font-bold text-slate-400 hover:text-white mb-2 flex items-center gap-1 uppercase tracking-wider">
                        <span className="material-icons text-sm">arrow_back</span> Back to My Courses
                    </button>
                    <h1 className="text-3xl font-bold text-white tracking-tight font-display">{course.title}</h1>
                    <p className="text-gray-400 mt-1">Management Dashboard</p>
                </div>
                <div className="glass-panel p-1 rounded-xl flex gap-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'overview' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'}`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'orders' ? 'bg-primary text-scuti-dark' : 'text-gray-400 hover:text-white'}`}
                    >
                        Enrollments <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded-full text-[10px]">{orders.filter(o => o.status === 'PENDING').length}</span>
                    </button>
                </div>
            </div>

            {/* Content */}
            {activeTab === 'orders' && (
                <div className="glass-panel rounded-3xl p-6 md:p-8">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <span className="material-icons text-primary">receipt_long</span>
                        Enrollment Requests
                    </h2>

                    {loading ? (
                        <div className="text-center py-10 text-gray-500">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 bg-white/5 rounded-2xl border border-dashed border-white/10">
                            No enrollment requests found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/10 text-xs font-bold text-gray-400 uppercase tracking-wider">
                                        <th className="p-4">Student</th>
                                        <th className="p-4">Date</th>
                                        <th className="p-4">Method</th>
                                        <th className="p-4">Proof</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {orders.map(order => (
                                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                                        {order.user?.fullName?.[0] || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-white">{order.user?.fullName || 'Unknown'}</p>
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
                                                        <span className="material-icons text-sm">visibility</span> View
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-600 text-xs italic">No proof</span>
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
                                                        Approve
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

            {activeTab === 'overview' && (
                <div className="text-center py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/10">
                    <span className="material-icons text-4xl mb-2">analytics</span>
                    <p>Overview dashboard coming soon.</p>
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
