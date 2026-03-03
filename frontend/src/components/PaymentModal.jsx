import React, { useState, useEffect } from 'react';
import { initPayment, getPaymentStatus } from '../services/api';
import '../App.css';

const PaymentModal = ({ amount, onClose, onSuccess }) => {
    const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' or 'qr'
    const [upiId, setUpiId] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState('initial'); // initial, processing, success, failed

    // Cross-Device Session State
    const [sessionId, setSessionId] = useState(null);
    const [qrUrl, setQrUrl] = useState('');

    useEffect(() => {
        // Initialize payment session when QR tab is active or component mounts if we want to preload
        if (paymentMethod === 'qr' && !sessionId) {
            const startSession = async () => {
                try {
                    const res = await initPayment(amount);
                    const sid = res.data.sessionId;
                    setSessionId(sid);
                    // Construct URL: getting local IP is hard in pure frontend, defaulting to localhost or window.location
                    // Ideally user replaces localhost with their IP if testing on phone
                    let host = window.location.host; // e.g., localhost:5173 or 192.168.x.x:5173

                    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                        const savedIp = localStorage.getItem('laptop_ip') || '192.168.29.6';
                        host = `${savedIp}:${window.location.port}`;
                    }

                    const url = `${window.location.protocol}//${host}/payment/${sid}`;
                    setQrUrl(url);
                } catch (error) {
                    console.error("Failed to init payment session", error);
                }
            };
            startSession();
        }
    }, [paymentMethod, amount, sessionId]);

    // Polling for status
    useEffect(() => {
        let interval;
        if (paymentMethod === 'qr' && sessionId && paymentStatus !== 'success') {
            interval = setInterval(async () => {
                try {
                    const res = await getPaymentStatus(sessionId);
                    if (res.data.status === 'COMPLETED') {
                        setPaymentStatus('success');
                        clearInterval(interval);
                        setTimeout(() => {
                            onSuccess();
                        }, 1000);
                    }
                } catch (error) {
                    console.error("Polling error", error);
                }
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [paymentMethod, sessionId, paymentStatus, onSuccess]);

    const handlePayment = (e) => {
        if (e) e.preventDefault();

        if (paymentMethod === 'upi' && !upiId.includes('@')) {
            alert("Please enter a valid UPI ID");
            return;
        }

        setIsProcessing(true);
        setPaymentStatus('processing');

        // Simulate payment delay for UPI manual entry
        setTimeout(() => {
            setIsProcessing(false);
            setPaymentStatus('success');
            setTimeout(() => {
                onSuccess(); // Trigger actual booking
            }, 1000);
        }, 2000);
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
            <div className="modal-content" style={{
                backgroundColor: '#121212', padding: '30px', borderRadius: '8px', width: '400px', color: 'white', textAlign: 'center',
                border: '1px solid #333'
            }}>
                {paymentStatus === 'initial' && (
                    <>
                        <h2 style={{ marginTop: 0 }}>Complete Payment</h2>
                        <div style={{ margin: '20px 0', fontSize: '1.2rem' }}>
                            Amount to Pay: <span style={{ color: '#e50914', fontWeight: 'bold' }}>₹{amount}</span>
                        </div>

                        {/* Payment Method Tabs */}
                        <div style={{ display: 'flex', borderBottom: '1px solid #333', marginBottom: '20px' }}>
                            <div
                                onClick={() => setPaymentMethod('upi')}
                                style={{
                                    flex: 1, padding: '10px', cursor: 'pointer',
                                    borderBottom: paymentMethod === 'upi' ? '2px solid #e50914' : 'none',
                                    color: paymentMethod === 'upi' ? '#e50914' : '#b3b3b3'
                                }}
                            >
                                UPI ID
                            </div>
                            <div
                                onClick={() => setPaymentMethod('qr')}
                                style={{
                                    flex: 1, padding: '10px', cursor: 'pointer',
                                    borderBottom: paymentMethod === 'qr' ? '2px solid #e50914' : 'none',
                                    color: paymentMethod === 'qr' ? '#e50914' : '#b3b3b3'
                                }}
                            >
                                Scan QR
                            </div>
                        </div>

                        {paymentMethod === 'upi' ? (
                            <form onSubmit={handlePayment}>
                                <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#b3b3b3' }}>Enter UPI ID</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. mobile@upi"
                                        value={upiId}
                                        onChange={(e) => setUpiId(e.target.value)}
                                        style={{
                                            width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #333',
                                            backgroundColor: '#222', color: 'white', outline: 'none'
                                        }}
                                        required
                                    />
                                </div>
                                <button type="submit" className="auth-btn" style={{ width: '100%' }}>Pay Now</button>
                            </form>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ background: 'white', padding: '10px', display: 'inline-block', borderRadius: '8px', marginBottom: '15px' }}>
                                    {qrUrl ? (
                                        <img
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrUrl)}`}
                                            alt="Scan to Pay"
                                            style={{ width: '150px', height: '150px' }}
                                        />
                                    ) : (
                                        <div style={{ width: '150px', height: '150px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'black' }}>
                                            {/* If url is not set, it might be because we are waiting for IP */}
                                            <div className="spinner" style={{ width: '20px', height: '20px', border: '2px solid black', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                        </div>
                                    )}
                                </div>

                                {window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? (
                                    <div style={{ marginBottom: '10px' }}>
                                        <p style={{ fontSize: '0.8rem', color: '#fbbf24', marginBottom: '5px' }}>
                                            Running on localhost? Enter your Laptop IP to scan:
                                        </p>
                                        <input
                                            type="text"
                                            placeholder="e.g. 192.168.1.5"
                                            defaultValue={localStorage.getItem('laptop_ip') || '192.168.29.6'}
                                            onBlur={(e) => {
                                                const ip = e.target.value;
                                                if (ip) {
                                                    localStorage.setItem('laptop_ip', ip);
                                                    const url = `${window.location.protocol}//${ip}:${window.location.port}/payment/${sessionId}`;
                                                    setQrUrl(url);
                                                }
                                            }}
                                            style={{
                                                padding: '5px', borderRadius: '4px', border: '1px solid #333',
                                                backgroundColor: '#222', color: 'white', width: '150px', textAlign: 'center'
                                            }}
                                        />
                                    </div>
                                ) : null}

                                <p style={{ fontSize: '0.9rem', color: '#b3b3b3', marginBottom: '5px' }}>Scan with Phone Camera</p>
                                <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '15px' }}>Phone must be on same Wi-Fi</p>
                            </div>
                        )}

                        <button onClick={onClose} style={{ marginTop: '15px', background: 'transparent', border: 'none', color: '#b3b3b3', cursor: 'pointer', textDecoration: 'underline' }}>Cancel</button>
                    </>
                )}

                {paymentStatus === 'processing' && paymentMethod === 'upi' && (
                    <div style={{ padding: '20px' }}>
                        <div className="spinner" style={{
                            margin: '0 auto 20px', width: '40px', height: '40px', border: '4px solid #333',
                            borderTop: '4px solid #e50914', borderRadius: '50%', animation: 'spin 1s linear infinite'
                        }}></div>
                        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                        <p>Processing Payment...</p>
                        <p style={{ fontSize: '0.8rem', color: '#b3b3b3' }}>Please do not close this window</p>
                    </div>
                )}

                {paymentStatus === 'success' && (
                    <div style={{ padding: '20px' }}>
                        <div style={{ fontSize: '3rem', color: '#4ade80', marginBottom: '10px' }}>✓</div>
                        <h3>Payment Successful!</h3>
                        <p style={{ color: '#b3b3b3' }}>Redirecting...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentModal;
