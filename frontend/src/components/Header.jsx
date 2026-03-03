import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch, FaChevronDown, FaBars } from 'react-icons/fa';
import LocationModal from './LocationModal';
import '../App.css';

const Header = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [location, setLocation] = useState('Select Location');
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            navigate(`/search?q=${searchQuery}`);
        }
    };

    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user from local storage", e);
                localStorage.removeItem('user');
            }
        }

        const storedLocation = localStorage.getItem('location');
        if (storedLocation) {
            setLocation(storedLocation);
        } else {
            // Default or ask user
            setLocation('Vijayawada'); // Pre-set as per user interest or default
            localStorage.setItem('location', 'Vijayawada');
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/');
    };

    const handleLocationSelect = (city) => {
        setLocation(city);
        localStorage.setItem('location', city);
        setIsLocationModalOpen(false);
        if (window.location.pathname === '/' || window.location.pathname === '') {
            window.location.reload();
        } else {
            navigate('/');
            window.location.reload();
        }
    };

    return (
        <div className="header-container">
            {/* Top Row: Logo, Search, Location, Auth */}
            <header className="header-top">
                <div className="header-left">
                    <div className="logo">
                        <Link to={user && user.role === 'ADMIN' ? "/admin/dashboard" : "/"}>
                            <img src="https://in.bmscdn.com/webin/common/icons/logo.svg" alt="MTicket" className="logo-img" style={{ display: 'none' }} />
                            <span className="logo-text-bms">MTicket</span>
                        </Link>
                    </div>
                    <div className="search-bar-bms">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search for Movies, Events, Plays, Sports and Activities"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                        />
                    </div>
                </div>

                <div className="header-right">
                    <div
                        className="location-bms"
                        onClick={() => setIsLocationModalOpen(true)}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                        <span>{location}</span>
                        <FaChevronDown size={10} />
                    </div>
                    {user ? (
                        <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={handleLogout}>
                            <div style={{
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                backgroundColor: '#ec407a', // Pinkish avatar
                                color: 'white',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontWeight: 'bold'
                            }}>
                                {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <span style={{ fontSize: '14px', color: 'white' }}>Hi, {user.username}</span>
                        </div>
                    ) : (
                        <button className="btn-signin" onClick={() => navigate('/login')}>Sign in</button>
                    )}
                    <div className="menu-icon">
                        <FaBars size={20} />
                    </div>
                </div>
            </header>

            <LocationModal
                isOpen={isLocationModalOpen}
                onClose={() => setIsLocationModalOpen(false)}
                onSelectLocation={handleLocationSelect}
            />
        </div>
    );
};

export default Header;
