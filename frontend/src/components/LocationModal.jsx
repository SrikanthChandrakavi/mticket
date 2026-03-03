import React, { useState, useEffect } from 'react';
import { FaSearch, FaTimes, FaMapMarkerAlt, FaCity, FaLocationArrow } from 'react-icons/fa';
import '../App.css';

const LocationModal = ({ isOpen, onClose, onSelectLocation }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [animate, setAnimate] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setAnimate(true);
        } else {
            setAnimate(false);
        }
    }, [isOpen]);

    const popularCities = [
        { name: 'Mumbai', icon: <FaCity /> },
        { name: 'Delhi-NCR', icon: <FaCity /> },
        { name: 'Bengaluru', icon: <FaCity /> },
        { name: 'Hyderabad', icon: <FaCity /> },
        { name: 'Ahmedabad', icon: <FaCity /> },
        { name: 'Chandigarh', icon: <FaCity /> },
        { name: 'Chennai', icon: <FaCity /> },
        { name: 'Pune', icon: <FaCity /> },
        { name: 'Kolkata', icon: <FaCity /> },
        { name: 'Kochi', icon: <FaCity /> },
        { name: 'Vijayawada', icon: <FaMapMarkerAlt /> },
        { name: 'Visakhapatnam', icon: <FaMapMarkerAlt /> }
    ];

    const otherCities = [
        'Agra', 'Ajmer', 'Aligarh', 'Allahabad', 'Amritsar', 'Aurangabad',
        'Bareilly', 'Belagavi', 'Bhopal', 'Bhubaneswar', 'Bikaner', 'Bilaspur',
        'Coimbatore', 'Dehradun', 'Dhanbad', 'Durgapur', 'Erode', 'Faridabad',
        'Gandhinagar', 'Ghaziabad', 'Gorakhpur', 'Guntur', 'Gurugram', 'Guwahati',
        'Gwalior', 'Hubballi', 'Indore', 'Jabalpur', 'Jaipur', 'Jalandhar',
        'Jammu', 'Jamnagar', 'Jamshedpur', 'Jhansi', 'Jodhpur', 'Kanpur',
        'Kakinada', 'Kolhapur', 'Kota', 'Lucknow', 'Ludhiana', 'Madurai',
        'Mangaluru', 'Meerut', 'Moradabad', 'Mysuru', 'Nagpur', 'Nashik',
        'Nellore', 'Noida', 'Patna', 'Puducherry', 'Raipur', 'Rajkot',
        'Ranchi', 'Rourkela', 'Salem', 'Siliguri', 'Solapur', 'Srinagar',
        'Surat', 'Thane', 'Thiruvananthapuram', 'Tiruchirappalli', 'Tirunelveli',
        'Tirupati', 'Udaipur', 'Vadodara', 'Varanasi', 'Vellore', 'Warangal'
    ];

    const allCities = [...popularCities.map(c => c.name), ...otherCities];

    const filteredCities = allCities.filter(city =>
        city.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: animate ? 1 : 0,
            transition: 'opacity 0.3s ease-in-out'
        }}>
            <div className="modal-content" style={{
                backgroundColor: '#ffffff',
                width: '100%',
                maxWidth: '900px',
                height: '80vh',
                maxHeight: '600px',
                borderRadius: '16px',
                padding: '30px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                transform: animate ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
                transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                overflow: 'hidden'
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '20px',
                        right: '20px',
                        background: '#f1f5f9',
                        border: 'none',
                        fontSize: '1.2rem',
                        cursor: 'pointer',
                        color: '#64748b',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => { e.target.style.background = '#e2e8f0'; e.target.style.color = '#334155'; }}
                    onMouseOut={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.color = '#64748b'; }}
                >
                    <FaTimes />
                </button>

                <h2 style={{
                    textAlign: 'center',
                    color: '#0f172a',
                    marginBottom: '25px',
                    fontSize: '1.5rem',
                    fontWeight: '700'
                }}>Select Your City</h2>

                <div className="search-container" style={{ marginBottom: '30px', position: 'relative' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '15px 20px',
                        width: '100%',
                        boxSizing: 'border-box',
                        transition: 'all 0.2s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                    }}
                        onFocus={(e) => e.target.style.borderColor = '#ec407a'} // Note: this logic is tricky inline, simpler to just rely on input focus
                    >
                        <FaSearch style={{ color: '#ec407a', marginRight: '15px', fontSize: '1.2rem' }} />
                        <input
                            type="text"
                            placeholder="Search for your city..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                border: 'none',
                                outline: 'none',
                                width: '100%',
                                fontSize: '1.1rem',
                                background: 'transparent',
                                color: '#1e293b'
                            }}
                            autoFocus
                        />
                    </div>
                </div>

                <div className="cities-list" style={{ overflowY: 'auto', flex: 1, paddingRight: '10px' }}>
                    {searchTerm === '' && (
                        <>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '20px',
                                color: '#ec407a',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}>
                                <FaLocationArrow /> <span>Detect my location</span>
                            </div>

                            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '15px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Popular Cities</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '15px', marginBottom: '30px' }}>
                                {popularCities.map(city => (
                                    <div
                                        key={city.name}
                                        onClick={() => onSelectLocation(city.name)}
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            padding: '15px 10px',
                                            backgroundColor: 'white',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            height: '90px'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.borderColor = '#ec407a';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(236, 64, 122, 0.15)';
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.borderColor = '#e2e8f0';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#64748b' }}>{city.icon}</div>
                                        <span style={{ fontSize: '0.9rem', color: '#334155', textAlign: 'center', fontWeight: '500' }}>{city.name}</span>
                                    </div>
                                ))}
                            </div>
                            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '15px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Other Cities</p>
                        </>
                    )}

                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
                        {(searchTerm === '' ? otherCities : filteredCities).map(city => (
                            <li
                                key={city}
                                onClick={() => onSelectLocation(city)}
                                style={{
                                    cursor: 'pointer',
                                    padding: '8px 12px',
                                    fontSize: '0.95rem',
                                    color: '#334155',
                                    borderRadius: '6px',
                                    transition: 'all 0.1s'
                                }}
                                onMouseOver={(e) => { e.target.style.backgroundColor = '#f1f5f9'; e.target.style.color = '#ec407a'; e.target.style.fontWeight = '500'; }}
                                onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#334155'; e.target.style.fontWeight = '400'; }}
                            >
                                {city}
                            </li>
                        ))}
                    </ul>
                    {filteredCities.length === 0 && (
                        <div style={{ textAlign: 'center', marginTop: '40px', color: '#94a3b8' }}>
                            <FaSearch style={{ fontSize: '2rem', marginBottom: '10px', opacity: 0.5 }} />
                            <p>No cities found matching "{searchTerm}"</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LocationModal;
