import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getShowsByMovie, createBooking, getBookingsByShow } from '../services/api';
import '../App.css';
import SeatSelectionModal from '../components/SeatSelectionModal';

const BookingPage = () => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const [selectedShow, setSelectedShow] = useState(null);
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date()); // Default to today

    useEffect(() => {
        const fetchShows = async () => {
            try {
                const location = localStorage.getItem('location');
                const response = await getShowsByMovie(movieId, location);
                setShows(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error("Error fetching shows:", error);
                setShows([]);
            } finally {
                setLoading(false);
            }
        };
        fetchShows();
    }, [movieId]);

    // Generate next 10 days
    const generateDates = () => {
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 10; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date);
        }
        return dates;
    };

    const dates = generateDates();

    // Helper to format date for comparison (YYYY-MM-DD or just compare day/month/year)
    const isSameDate = (date1, date2) => {
        if (!date1 || !date2) return false;
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    };

    // Helper to check if a date has any shows
    const hasShowsForDate = (date) => {
        return shows.some(show => isSameDate(show.date, date));
    };

    // Filter shows based on selected date
    const filteredShows = shows.filter(show => isSameDate(show.date, selectedDate));

    // Group shows by theater
    const groupedShows = Array.isArray(filteredShows) ? filteredShows.reduce((acc, show) => {
        const theaterName = show.theater ? show.theater.name : 'Unknown Theater';
        const theaterLocation = show.theater ? show.theater.location : '';
        const key = `${theaterName}-${theaterLocation}`;

        if (!acc[key]) {
            acc[key] = {
                name: theaterName,
                location: theaterLocation,
                shows: []
            };
        }
        acc[key].shows.push(show);
        return acc;
    }, {}) : {};

    const handleShowClick = (show) => {
        console.log("Show clicked:", show);
        if (!show) {
            console.error("Clicked show is null!");
            return;
        }
        setSelectedShow(show);
    };

    // Formatters for display
    const getDayName = (date) => date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const getDayNumber = (date) => date.getDate();
    const getMonthName = (date) => date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();

    return (
        <div>
            <Header />
            <div className="main-content" style={{ marginTop: '80px' }}>

                {/* Date Selector */}
                <div style={{
                    display: 'flex',
                    overflowX: 'auto',
                    gap: '10px',
                    padding: '10px 0',
                    marginBottom: '20px',
                    scrollbarWidth: 'none', // Hide scrollbar Firefox
                    msOverflowStyle: 'none'  // Hide scrollbar IE/Edge
                }}>
                    <style>{`
                        .date-selector::-webkit-scrollbar { display: none; }
                    `}</style>
                    {dates.map((date, index) => {
                        const isSelected = isSameDate(date, selectedDate);
                        const isAvailable = hasShowsForDate(date);

                        return (
                            <div
                                key={index}
                                onClick={() => {
                                    if (isAvailable) setSelectedDate(date);
                                }}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    minWidth: '60px',
                                    height: '70px',
                                    backgroundColor: isSelected ? '#e50914' : (isAvailable ? '#ffffff' : '#333333'),
                                    color: isSelected ? '#ffffff' : (isAvailable ? '#000000' : '#888888'),
                                    borderRadius: '8px',
                                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                                    opacity: isAvailable ? 1 : 0.6,
                                    border: isSelected ? 'none' : '1px solid #ddd',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <span style={{ fontSize: '10px', fontWeight: 'bold' }}>{getDayName(date)}</span>
                                <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{getDayNumber(date)}</span>
                                <span style={{ fontSize: '10px', fontWeight: 'bold' }}>{getMonthName(date)}</span>
                            </div>
                        );
                    })}
                </div>


                <h2 style={{ color: '#fff', marginBottom: '20px' }}>Select a Theater and Time</h2>
                {loading ? <p style={{ color: '#fff' }}>Loading shows...</p> : (
                    Object.keys(groupedShows).length === 0 ? <p style={{ color: '#fff' }}>No shows available for {selectedDate.toDateString()}.</p> : (
                        <div className="theater-list">
                            {Object.values(groupedShows).map((theater, index) => (
                                <div key={index} style={{
                                    backgroundColor: '#121212',
                                    padding: '20px',
                                    marginBottom: '20px',
                                    borderRadius: '8px',
                                    border: '1px solid #333'
                                }}>
                                    <h3 style={{ color: '#e50914', marginBottom: '5px' }}>{theater.name}</h3>
                                    <p style={{ color: '#b3b3b3', fontSize: '0.9rem', marginBottom: '15px' }}>{theater.location}</p>

                                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                        {theater.shows.map(show => (
                                            <button
                                                key={show.id}
                                                style={{
                                                    backgroundColor: 'transparent',
                                                    border: '1px solid #444',
                                                    color: '#fff',
                                                    padding: '10px 20px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    minWidth: '100px',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    gap: '5px'
                                                }}
                                                onMouseOver={(e) => {
                                                    e.currentTarget.style.backgroundColor = '#e50914';
                                                    e.currentTarget.style.borderColor = '#e50914';
                                                    e.currentTarget.querySelector('.price-text').style.color = '#fff';
                                                }}
                                                onMouseOut={(e) => {
                                                    e.currentTarget.style.backgroundColor = 'transparent';
                                                    e.currentTarget.style.borderColor = '#444';
                                                    e.currentTarget.querySelector('.price-text').style.color = '#fff';
                                                }}
                                                onClick={() => handleShowClick(show)}
                                            >
                                                <div className="price-text" style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{show.time}</div>
                                                {show.subtitles && (
                                                    <span style={{
                                                        fontSize: '0.7rem',
                                                        backgroundColor: '#f59e0b',
                                                        color: '#000',
                                                        padding: '2px 5px',
                                                        borderRadius: '3px',
                                                        fontWeight: 'bold'
                                                    }}>SUB</span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {selectedShow && (
                <SeatSelectionModal show={selectedShow} onClose={() => setSelectedShow(null)} />
            )}
        </div>
    );
};


export default BookingPage;
