import React, { useState } from 'react';
import { PaymentMethod } from '../types';
import { OrderService } from '../services/order.service';
import { useTranslation } from 'react-i18next';

interface PaymentModalProps {
    course: any;
    userBalance: number;
    onClose: () => void;
    onSuccess: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ course, userBalance, onClose, onSuccess }) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<PaymentMethod>(PaymentMethod.COINS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [proofFile, setProofFile] = useState<File | null>(null);

    const handlePayment = async () => {
        setLoading(true);
        setError('');
        try {
            await OrderService.createOrder({
                courseId: course.id,
                method: activeTab,
                proof: activeTab === PaymentMethod.TRANSFER && proofFile ? proofFile : undefined
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isInsufficientCoins = activeTab === PaymentMethod.COINS && userBalance < course.price;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#080E21] border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                    <span className="material-icons">close</span>
                </button>

                <h2 className="text-2xl font-bold text-white mb-6">{t('paymentModal.title', { title: course.title })}</h2>

                <div className="flex gap-4 mb-6 border-b border-white/10 pb-2">
                    <button
                        onClick={() => setActiveTab(PaymentMethod.COINS)}
                        className={`pb-2 text-sm font-bold uppercase tracking-wider ${activeTab === PaymentMethod.COINS ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('paymentModal.coins')}
                    </button>
                    <button
                        onClick={() => setActiveTab(PaymentMethod.TRANSFER)}
                        className={`pb-2 text-sm font-bold uppercase tracking-wider ${activeTab === PaymentMethod.TRANSFER ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('paymentModal.transfer')}
                    </button>
                    <button
                        onClick={() => setActiveTab(PaymentMethod.STRIPE)}
                        className={`pb-2 text-sm font-bold uppercase tracking-wider ${activeTab === PaymentMethod.STRIPE ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        {t('paymentModal.card')}
                    </button>
                </div>

                <div className="min-h-[200px]">
                    {activeTab === PaymentMethod.COINS && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                                <span className="text-gray-400">{t('paymentModal.yourBalance')}</span>
                                <span className="text-xl font-bold text-white flex items-center gap-1">
                                    🪙 {userBalance.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                                <span className="text-gray-400">{t('paymentModal.coursePrice')}</span>
                                <span className="text-xl font-bold text-primary flex items-center gap-1">
                                    🪙 {course.price.toLocaleString()}
                                </span>
                            </div>
                            {isInsufficientCoins && (
                                <div className="text-red-400 text-xs bg-red-400/10 p-3 rounded-lg border border-red-400/20">
                                    {t('paymentModal.insufficientBalance')}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === PaymentMethod.TRANSFER && (
                        <div className="space-y-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-xs text-gray-300">
                                <p className="mb-2 font-bold text-white">{t('paymentModal.bankDetailsTitle')}</p>
                                <p>{t('paymentModal.bankName')}</p>
                                <p>{t('paymentModal.account')}</p>
                                <p>{t('paymentModal.ref', { ref: course.id.slice(0, 8) })}</p>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-2">{t('paymentModal.proofLabel')}</label>
                                {!proofFile ? (
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setProofFile(e.target.files[0]);
                                                }
                                            }}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="w-full bg-white/5 border border-dashed border-white/20 rounded-xl py-6 px-4 flex flex-col items-center justify-center text-gray-400 group-hover:border-primary/50 group-hover:bg-white/10 transition-all">
                                            <span className="material-icons text-2xl mb-1">cloud_upload</span>
                                            <span className="text-xs font-bold">{t('paymentModal.tapToUpload')}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 flex items-center justify-between">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <span className="material-icons text-primary text-sm">image</span>
                                            <span className="text-sm text-white truncate max-w-[200px]">{proofFile.name}</span>
                                        </div>
                                        <button
                                            onClick={() => setProofFile(null)}
                                            className="text-gray-400 hover:text-red-400 transition-colors"
                                            title="Remove file"
                                        >
                                            <span className="material-icons text-sm">close</span>
                                        </button>
                                    </div>
                                )}
                                <p className="text-[10px] text-gray-500 mt-1">{t('paymentModal.uploadHint')}</p>
                            </div>
                        </div>
                    )}

                    {activeTab === PaymentMethod.STRIPE && (
                        <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                            <span className="material-icons text-4xl text-gray-600 mb-2">credit_card</span>
                            <p className="text-gray-400 text-sm">{t('paymentModal.stripeDemo')}</p>
                        </div>
                    )}
                </div>

                {error && <div className="text-red-500 text-sm mt-4 text-center">{error}</div>}

                <button
                    onClick={handlePayment}
                    disabled={loading || (activeTab === PaymentMethod.COINS && isInsufficientCoins) || activeTab === PaymentMethod.STRIPE}
                    className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-xs mt-6 transition-all ${loading || (activeTab === PaymentMethod.COINS && isInsufficientCoins) || activeTab === PaymentMethod.STRIPE
                        ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                        : 'bg-primary text-[#080E21] hover:brightness-110 shadow-lg shadow-primary/20'
                        }`}
                >
                    {loading ? t('paymentModal.processing') : (activeTab === PaymentMethod.COINS ? t('paymentModal.confirmPayment') : t('paymentModal.confirmOrder'))}
                </button>
            </div>
        </div>
    );
};

export default PaymentModal;
