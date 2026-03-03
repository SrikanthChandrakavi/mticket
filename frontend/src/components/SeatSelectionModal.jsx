import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBooking, getBookingsByShow } from '../services/api';
import PaymentModal from './PaymentModal';

const SeatSelectionModal = ({ show, onClose }) => {
    console.log("SeatSelectionModal rendered with show:", show);
    const theaterType = show.theater ? show.theater.type : 'SINGLE';
    const ticketPrices = show.ticketPrices || {};
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const [numTickets, setNumTickets] = useState(1);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        console.log("SeatSelectionModal mounted");
        return () => console.log("SeatSelectionModal unmounted");
    }, []);

    const handleCreateBooking = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            alert('Please login to book tickets');
            return;
        }

        // Calculate total price based on selected seats
        const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

        const bookingPayload = {
            user: { id: user.id },
            // Handle movie ID safely
            movie: { id: show.movie ? show.movie.id : (show.movieId || parseInt(window.location.pathname.split('/').pop())) },
            theater: { id: show.theater.id },
            show: { id: show.id },
            seatNumbers: selectedSeats.map(s => s.id),
            numberOfTickets: selectedSeats.length,
            totalPrice: totalPrice
        };

        createBooking(bookingPayload).then(response => {
            alert('Booking Confirmed!');
            setShowPaymentModal(false);
            onClose();
            navigate('/');
        }).catch(err => {
            console.error("Booking error:", err);
            alert('Booking Failed: ' + (err.response?.data || err.message));
        });
    };

    useEffect(() => {
        const fetchBookedSeats = async () => {
            if (!show.id) return;
            try {
                const response = await getBookingsByShow(show.id);
                // Handle different response structures if needed, assuming array or {data: []}
                const bookings = Array.isArray(response.data) ? response.data : (Array.isArray(response) ? response : []);
                const seats = bookings.flatMap(b => b.seatNumbers || []);
                setBookedSeats(seats);
            } catch (err) {
                console.error("Error fetching booked seats:", err);
            }
        };
        fetchBookedSeats();
    }, [show.id]);

    const handleSeatClick = (seat) => {
        if (selectedSeats.some(s => s.id === seat.id)) {
            setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
        } else {
            if (selectedSeats.length < numTickets) {
                setSelectedSeats([...selectedSeats, seat]);
            } else {
                alert(`You can only select ${numTickets} seats.`);
            }
        }
    };

    // Helper to generate seat layout
    const renderSeats = () => {
        let currentRowChar = 65; // ASCII for 'A'

        if (theaterType === 'MULTIPLEX') {
            const normalRows = 5;
            const reclinerRows = 1;

            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                    {/* Normal Rows */}
                    <div>
                        <p style={{ color: '#b3b3b3', fontSize: '0.8rem', textAlign: 'center' }}>Normal (₹{ticketPrices.normal})</p>
                        {Array.from({ length: normalRows }).map((_, rowIndex) => {
                            const rowLabel = String.fromCharCode(currentRowChar++);
                            return (
                                <div key={`Row-${rowLabel}`} style={{ display: 'flex', gap: '5px', marginBottom: '5px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.7rem', width: '15px' }}>{rowLabel}</span>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                                        <Seat
                                            key={`${rowLabel}-${num}`}
                                            id={`${rowLabel}${num}`}
                                            category="Normal"
                                            price={ticketPrices.normal}
                                            color="#e50914"
                                            isSelected={selectedSeats.some(s => s.id === `${rowLabel}${num}`)}
                                            isBooked={bookedSeats.includes(`${rowLabel}${num}`)}
                                            onClick={handleSeatClick}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                    {/* Recliner Row */}
                    <div style={{ marginBottom: '10px' }}>
                        <p style={{ color: '#fbbf24', fontSize: '0.8rem', textAlign: 'center' }}>Recliners (₹{ticketPrices.recliner})</p>
                        {Array.from({ length: reclinerRows }).map((_, rowIndex) => {
                            const rowLabel = String.fromCharCode(currentRowChar++);
                            return (
                                <div key={`Row-${rowLabel}`} style={{ display: 'flex', gap: '5px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.7rem', width: '15px' }}>{rowLabel}</span>
                                    {[1, 2, 3, 4, 5, 6].map(num => (
                                        <Seat
                                            key={`${rowLabel}-${num}`}
                                            id={`${rowLabel}${num}`}
                                            category="Recliner"
                                            price={ticketPrices.recliner}
                                            color="#fbbf24"
                                            isSelected={selectedSeats.some(s => s.id === `${rowLabel}${num}`)}
                                            isBooked={bookedSeats.includes(`${rowLabel}${num}`)}
                                            onClick={handleSeatClick}
                                        />
                                    ))}
                                </div>
                            )
                        })}
                    </div>
                </div>
            );
        } else {
            // Single Screen
            const firstClassRows = 3;
            const sofaRows = 3;
            const balconyRows = 2;

            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
                    {/* First Class */}
                    <div>
                        <p style={{ color: '#b3b3b3', fontSize: '0.8rem', textAlign: 'center' }}>First Class (₹{ticketPrices.firstClass})</p>
                        {Array.from({ length: firstClassRows }).map((_, rowIndex) => {
                            const rowLabel = String.fromCharCode(currentRowChar++);
                            return (
                                <div key={`Row-${rowLabel}`} style={{ display: 'flex', gap: '5px', marginBottom: '5px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.7rem', width: '15px' }}>{rowLabel}</span>
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => (
                                        <Seat
                                            key={`${rowLabel}-${num}`}
                                            id={`${rowLabel}${num}`}
                                            category="First Class"
                                            price={ticketPrices.firstClass}
                                            color="#e50914"
                                            isSelected={selectedSeats.some(s => s.id === `${rowLabel}${num}`)}
                                            isBooked={bookedSeats.includes(`${rowLabel}${num}`)}
                                            onClick={handleSeatClick}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                    {/* Sofa */}
                    <div>
                        <p style={{ color: '#4ade80', fontSize: '0.8rem', textAlign: 'center' }}>Sofa (₹{ticketPrices.sofa})</p>
                        {Array.from({ length: sofaRows }).map((_, rowIndex) => {
                            const rowLabel = String.fromCharCode(currentRowChar++);
                            return (
                                <div key={`Row-${rowLabel}`} style={{ display: 'flex', gap: '5px', marginBottom: '5px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.7rem', width: '15px' }}>{rowLabel}</span>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                                        <Seat
                                            key={`${rowLabel}-${num}`}
                                            id={`${rowLabel}${num}`}
                                            category="Sofa"
                                            price={ticketPrices.sofa}
                                            color="#4ade80"
                                            isSelected={selectedSeats.some(s => s.id === `${rowLabel}${num}`)}
                                            isBooked={bookedSeats.includes(`${rowLabel}${num}`)}
                                            onClick={handleSeatClick}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                    {/* Balcony */}
                    <div>
                        <p style={{ color: '#e50914', fontSize: '0.8rem', textAlign: 'center' }}>Balcony (₹{ticketPrices.balcony})</p>
                        {Array.from({ length: balconyRows }).map((_, rowIndex) => {
                            const rowLabel = String.fromCharCode(currentRowChar++);
                            return (
                                <div key={`Row-${rowLabel}`} style={{ display: 'flex', gap: '5px', marginBottom: '5px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span style={{ color: '#64748b', fontSize: '0.7rem', width: '15px' }}>{rowLabel}</span>
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                        <Seat
                                            key={`${rowLabel}-${num}`}
                                            id={`${rowLabel}${num}`}
                                            category="Balcony"
                                            price={ticketPrices.balcony}
                                            color="#e50914"
                                            isSelected={selectedSeats.some(s => s.id === `${rowLabel}${num}`)}
                                            isBooked={bookedSeats.includes(`${rowLabel}${num}`)}
                                            onClick={handleSeatClick}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
    };

    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 2000,
            display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
            <div style={{
                backgroundColor: '#121212', padding: '20px', borderRadius: '8px',
                maxWidth: '90%', maxHeight: '90%', overflowY: 'auto',
                position: 'relative', width: '600px',
                border: '1px solid #333'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: '10px', right: '10px',
                    background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer'
                }}>×</button>

                <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '10px', marginBottom: '20px' }}>
                    Select Seats - {show.theater ? show.theater.name : 'Unknown Theater'} <br />
                    <span style={{ fontSize: '0.9rem', color: '#b3b3b3' }}>{show.time}</span>
                </h3>

                <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                    <label style={{ color: '#fff', marginRight: '10px' }}>How many seats?</label>
                    <select
                        value={numTickets}
                        onChange={(e) => {
                            setNumTickets(parseInt(e.target.value));
                            setSelectedSeats([]);
                        }}
                        style={{ padding: '5px', borderRadius: '4px', backgroundColor: '#222', color: '#fff', border: '1px solid #444' }}
                    >
                        {[1, 2, 3, 4, 5, 6].map(num => (
                            <option key={num} value={num}>{num}</option>
                        ))}
                    </select>
                </div>

                {/* Screen Indicator */}
                <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ background: '#333', width: '80%', height: '5px', borderRadius: '5px', marginBottom: '5px' }}></div>
                    <p style={{ position: 'absolute', marginTop: '10px', fontSize: '0.7rem', color: '#666' }}>SCREEN THIS WAY</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
                    {renderSeats()}
                </div>

                {selectedSeats.length > 0 && (
                    <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#000', borderRadius: '4px', textAlign: 'center' }}>
                        <p style={{ margin: 0 }}>Selected: <span style={{ fontWeight: 'bold', color: '#fff' }}>{selectedSeats.map(s => s.id).join(', ')}</span></p>
                        <p style={{ margin: '5px 0 0 0', color: '#e50914' }}>Total Price: ₹{totalPrice}</p>
                        <button
                            disabled={selectedSeats.length !== numTickets}
                            onClick={() => {
                                setShowPaymentModal(true);
                            }}
                            className="auth-btn"
                            style={{
                                marginTop: '10px',
                                width: '200px',
                                opacity: selectedSeats.length !== numTickets ? 0.5 : 1,
                                backgroundColor: selectedSeats.length === numTickets ? '#e50914' : '#64748b',
                                color: '#fff',
                                border: 'none',
                                padding: '8px 20px',
                                borderRadius: '4px',
                                cursor: selectedSeats.length === numTickets ? 'pointer' : 'not-allowed',
                                fontWeight: 'bold'
                            }}
                        >
                            Proceed to Pay
                        </button>
                    </div>
                )}
            </div>

            {showPaymentModal && (
                <PaymentModal
                    amount={totalPrice}
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={handleCreateBooking}
                />
            )}
        </div>
    );
};

const Seat = ({ id, category, price, color, isSelected, isBooked, onClick }) => (
    <div
        onClick={() => !isBooked && onClick({ id, category, price })}
        style={{
            width: '25px', height: '25px', backgroundColor: isSelected ? color : (isBooked ? '#e2e8f0' : 'transparent'),
            border: `1px solid ${isBooked ? '#cbd5e1' : color}`, borderRadius: '4px',
            cursor: isBooked ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center',
            color: isSelected ? '#000' : (isBooked ? '#64748b' : 'transparent'), fontSize: '0.7rem', fontWeight: 'bold'
        }}
        onMouseOver={(e) => !isSelected && !isBooked && (e.target.style.backgroundColor = color)}
        onMouseOut={(e) => !isSelected && !isBooked && (e.target.style.backgroundColor = 'transparent')}
    >
        {isSelected ? '✓' : (isBooked ? 'X' : '')}
    </div>
);

export default SeatSelectionModal;
