import React, { useState, useEffect } from 'react';
import { Course } from '../types';
import { CourseService } from '../services/course.service';
import { SwapService } from '../services/swap.service';

interface SwapModalProps {
    receiverId: string;
    requestedCourseId: string;
    requestedCourseTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

const SwapModal: React.FC<SwapModalProps> = ({ receiverId, requestedCourseId, requestedCourseTitle, onClose, onSuccess }) => {
    const [myCourses, setMyCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchMyCourses = async () => {
            try {
                // Fetching courses created by the current user
                const data = await CourseService.getTeachingCourses();
                // Exclude the requested course if somehow the user is the owner (shouldn't happen, but just in case)
                setMyCourses(data.filter((c) => c.id !== requestedCourseId));
            } catch (err) {
                setError('Failed to load your courses. Make sure you have created at least one course.');
            } finally {
                setLoading(false);
            }
        };
        fetchMyCourses();
    }, [requestedCourseId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCourseId) {
            setError('Please select a course to offer.');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            await SwapService.createSwap({
                receiverId,
                offeredCourseId: selectedCourseId,
                requestedCourseId,
                message: message.trim() || undefined,
            });
            onSuccess();
        } catch (err: any) {
            console.error('Swap error:', err);
            // Backend should throw 400 for duplicates or ownership issues
            setError(err.response?.data?.error || 'Failed to send swap request. You might have already sent one.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
            <div className="bg-[#12121A] border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                    <h2 className="text-xl font-black text-white flex items-center gap-3 tracking-tighter font-display">
                        <span className="material-symbols-outlined text-primary">swap_horiz</span>
                        Propose Swap
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    <p className="text-gray-400 text-sm mb-6">
                        You are requesting to swap for <strong className="text-white">"{requestedCourseTitle}"</strong>. Select one of your own courses to offer in exchange.
                    </p>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-10">
                            <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Loading your courses...</p>
                        </div>
                    ) : error && myCourses.length === 0 ? (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
                            <span className="material-symbols-outlined text-red-400 text-4xl mb-2">error</span>
                            <p className="text-red-400 text-sm font-medium">{error}</p>
                        </div>
                    ) : myCourses.length === 0 ? (
                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 text-center">
                            <span className="material-symbols-outlined text-yellow-500 text-4xl mb-3">school</span>
                            <p className="text-yellow-500 text-sm font-medium">You need to create a course first to offer a swap.</p>
                        </div>
                    ) : (
                        <form id="swap-form" onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-3">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-[0.2em]">Select Course to Offer</label>
                                <div className="grid grid-cols-1 gap-3">
                                    {myCourses.map(course => (
                                        <label
                                            key={course.id}
                                            className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${selectedCourseId === course.id ? 'bg-primary/10 border-primary/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                        >
                                            <input
                                                type="radio"
                                                name="offeredCourse"
                                                value={course.id}
                                                checked={selectedCourseId === course.id}
                                                onChange={() => setSelectedCourseId(course.id)}
                                                className="hidden"
                                            />
                                            <div className={`size-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedCourseId === course.id ? 'border-primary' : 'border-gray-500'}`}>
                                                {selectedCourseId === course.id && <div className="size-2.5 bg-primary rounded-full"></div>}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-bold text-sm truncate ${selectedCourseId === course.id ? 'text-white' : 'text-gray-300'}`}>{course.title}</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-black mt-1">
                                                    {course.category?.title || 'Course'} • {course.price} {course.currency}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-[0.2em]">Message (Optional)</label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Hi! I'd love to exchange my course for yours..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl max-h-32 min-h-24 p-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary/50 transition-colors"
                                ></textarea>
                            </div>

                            {error && myCourses.length > 0 && (
                                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-red-500 text-xs text-center font-medium">
                                    {error}
                                </div>
                            )}
                        </form>
                    )}
                </div>

                <div className="p-6 border-t border-white/10 bg-white/[0.02] flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        form="swap-form"
                        type="submit"
                        disabled={submitting || myCourses.length === 0}
                        className="px-6 py-3 bg-primary text-black font-black text-sm uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {submitting ? (
                            <>
                                <div className="size-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                Sending...
                            </>
                        ) : 'Send Request'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SwapModal;
