import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPaymentSession, confirmPayment } from '../services/api';
import '../App.css';

const PaymentPage = () => {
    const { sessionId } = useParams();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState('pending'); // pending, processing, success, error

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const res = await getPaymentSession(sessionId);
                setSession(res.data);
                if (res.data.status === 'COMPLETED') {
                    setStatus('success');
                }
            } catch (error) {
                console.error("Error fetching session:", error);
                setStatus('error');
            } finally {
                setLoading(false);
            }
        };
        fetchSession();
    }, [sessionId]);

    const handlePayNow = async () => {
        setStatus('processing');
        // Simulate processing time
        setTimeout(async () => {
            try {
                await confirmPayment(sessionId);
                setStatus('success');
            } catch (error) {
                console.error("Payment failed:", error);
                setStatus('error');
            }
        }, 1500);
    };

    if (loading) return <div style={{ color: 'white', padding: '20px', textAlign: 'center' }}>Loading...</div>;
    if (status === 'error' || !session) return <div style={{ color: 'red', padding: '20px', textAlign: 'center' }}>Invalid or Expired Payment Session</div>;

    return (
        <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <div style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '400px', textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>

                {status === 'success' ? (
                    <div>
                        <div style={{ fontSize: '4rem', color: '#4ade80', marginBottom: '10px' }}>✓</div>
                        <h2 style={{ margin: '10px 0' }}>Payment Successful!</h2>
                        <p style={{ color: '#94a3b8' }}>You can close this window now.</p>
                        <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '20px' }}>Your booking on the other device should confirm automatically.</p>
                    </div>
                ) : (
                    <>
                        <h2 style={{ marginTop: 0, borderBottom: '1px solid #334155', paddingBottom: '15px' }}>Confirm Payment</h2>

                        <div style={{ margin: '30px 0' }}>
                            <p style={{ color: '#94a3b8', margin: 0 }}>Amount to Pay</p>
                            <h1 style={{ fontSize: '2.5rem', margin: '5px 0', color: '#38bdf8' }}>₹{session.amount}</h1>
                        </div>

                        {status === 'processing' ? (
                            <div style={{ padding: '20px' }}>
                                <div className="spinner" style={{
                                    margin: '0 auto 20px', width: '40px', height: '40px', border: '4px solid #334155',
                                    borderTop: '4px solid #38bdf8', borderRadius: '50%', animation: 'spin 1s linear infinite'
                                }}></div>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                <p>Processing...</p>
                            </div>
                        ) : (
                            <button
                                onClick={handlePayNow}
                                className="auth-btn"
                                style={{
                                    width: '100%', padding: '15px', fontSize: '1.1rem', borderRadius: '8px',
                                    background: 'linear-gradient(to right, #38bdf8, #2563eb)'
                                }}
                            >
                                Pay Now
                            </button>
                        )}

                        <p style={{ marginTop: '20px', fontSize: '0.8rem', color: '#64748b' }}>
                            Secure Payment via MTicket
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentPage;
