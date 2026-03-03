import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { createMovie, getTheatersByState, getDistrictsByState, getAreasByDistrict, getTheatersByArea, createShow, uploadImage, createShowsBulk } from '../services/api';
import '../App.css';

const AddMovie = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Movie Details, 2: Distribution
    const [movie, setMovie] = useState({
        title: '',
        genre: '',
        language: '',
        image: '',
        releaseDate: '',
        cast: '',
        crew: '',
        description: ''
    });
    const [createdMovieId, setCreatedMovieId] = useState(null);
    const [selectedState, setSelectedState] = useState('');
    const [districts, setDistricts] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [areas, setAreas] = useState([]);
    const [selectedArea, setSelectedArea] = useState('');
    const [theaters, setTheaters] = useState([]);
    const [selectedTimings, setSelectedTimings] = useState([]);
    const [multiplexRates, setMultiplexRates] = useState({ recliner: 400, normal: 250 });
    const [singleScreenRates, setSingleScreenRates] = useState({ balcony: 150, sofa: 120, firstClass: 80 });
    const [subtitles, setSubtitles] = useState(false);
    const [loading, setLoading] = useState(false);

    // New Date Range State
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const states = [
        "Andhra Pradesh",
        "Telangana",
        "Tamil Nadu",
        "Karnataka",
        "Kerala",
        "Maharashtra",
        "Delhi"
    ];

    const timings = ["09:00 AM", "12:00 PM", "03:00 PM", "06:00 PM", "09:00 PM"];

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setLoading(true);
            const response = await uploadImage(file);
            setMovie({ ...movie, image: response.data.imageUrl });
            alert("Image uploaded successfully!");
        } catch (error) {
            console.error("Image upload failed:", error);
            alert("Failed to upload image.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setMovie({ ...movie, [e.target.name]: e.target.value });
    };

    const handleMovieSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await createMovie(movie);
            setCreatedMovieId(response.data.id);
            // Default from/to date can be release date, but let user pick
            setFromDate(movie.releaseDate);
            setToDate(movie.releaseDate);
            setStep(2);
            alert('Movie created! Now select locations and dates to distribute.');
        } catch (error) {
            console.error('Error adding movie:', error);
            alert('Failed to add movie');
        }
    };

    const handleStateChange = async (e) => {
        const state = e.target.value;
        setSelectedState(state);
        setSelectedDistrict('');
        setSelectedArea('');
        setTheaters([]);
        setDistricts([]);
        setAreas([]);

        if (state) {
            try {
                const response = await getDistrictsByState(state);
                setDistricts(response.data);
            } catch (error) {
                console.error("Error fetching districts:", error);
            }
        }
    };

    const handleDistrictChange = async (e) => {
        const district = e.target.value;
        setSelectedDistrict(district);
        setSelectedArea('');
        setTheaters([]);
        setAreas([]);

        if (district) {
            try {
                const response = await getAreasByDistrict(district);
                setAreas(response.data);
            } catch (error) {
                console.error("Error fetching areas:", error);
            }
        }
    };

    const handleAreaChange = async (e) => {
        const area = e.target.value;
        setSelectedArea(area);
        setTheaters([]);

        if (area) {
            try {
                const response = await getTheatersByArea(area);
                setTheaters(response.data);
            } catch (error) {
                console.error("Error fetching theaters:", error);
            }
        }
    };

    const handleTimingToggle = (time) => {
        setSelectedTimings(prev =>
            prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
        );
    };

    const handleDistribute = async () => {
        if (!selectedState || !selectedDistrict || !selectedArea || theaters.length === 0 || selectedTimings.length === 0 || !fromDate || !toDate) {
            alert("Please select a state, district, area, date range, at least one theater, and one timing.");
            return;
        }

        setLoading(true);

        try {
            const multiplexTheaters = theaters.filter(t => t.type === 'MULTIPLEX');
            const singleTheaters = theaters.filter(t => t.type !== 'MULTIPLEX');

            const promises = [];

            const basePayload = {
                fromDate: fromDate,
                toDate: toDate,
                movieId: createdMovieId,
                times: selectedTimings,
                subtitles: subtitles
            };

            if (multiplexTheaters.length > 0) {
                promises.push(createShowsBulk({
                    ...basePayload,
                    theaterIds: multiplexTheaters.map(t => t.id),
                    ticketPrices: multiplexRates
                }));
            }

            if (singleTheaters.length > 0) {
                promises.push(createShowsBulk({
                    ...basePayload,
                    theaterIds: singleTheaters.map(t => t.id),
                    ticketPrices: singleScreenRates
                }));
            }

            await Promise.all(promises);

            alert(`Successfully distributed movie to ${theaters.length} theaters for the selected date range!`);
            navigate('/admin/dashboard');

        } catch (error) {
            console.error("Error distributing movie:", error);
            alert("Error distributing movie. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Header />
            <div>
                <div className="auth-container" style={{ maxWidth: '800px', margin: '100px auto' }}>
                    <h2>{step === 1 ? 'Step 1: Add New Movie' : 'Step 2: Distribute Movie'}</h2>

                    {step === 1 ? (
                        <form onSubmit={handleMovieSubmit}>
                            <div className="form-group">
                                <label>Movie Title</label>
                                <input
                                    name="title"
                                    type="text"
                                    placeholder="Enter movie title"
                                    value={movie.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Genre</label>
                                <input
                                    name="genre"
                                    type="text"
                                    placeholder="e.g., Action, Drama"
                                    value={movie.genre}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Language</label>
                                <input
                                    name="language"
                                    type="text"
                                    placeholder="e.g., English, Hindi"
                                    value={movie.language}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Movie Poster</label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.heic,.heif"
                                    onChange={handleImageUpload}
                                />
                                {loading && <p style={{ fontSize: '0.9rem', color: '#fbbf24' }}>Uploading image...</p>}

                                {movie.image && (
                                    <div style={{ marginTop: '15px', textAlign: 'center' }}>
                                        <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '10px' }}>Preview</p>
                                        <img
                                            src={movie.image}
                                            alt="Preview"
                                            style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                    </div>
                                )}
                                {/* Hidden input to store URL just in case */}
                                <input type="hidden" name="image" value={movie.image} />
                            </div>
                            <div className="form-group">
                                <label>Release Date</label>
                                <input
                                    name="releaseDate"
                                    type="date"
                                    value={movie.releaseDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    placeholder="Enter movie description..."
                                    value={movie.description}
                                    onChange={handleChange}
                                    required
                                    style={{ minHeight: '120px' }}
                                />
                            </div>

                            <div className="form-group">
                                <label>Cast</label>
                                <input
                                    name="cast"
                                    type="text"
                                    placeholder="Comma separated names"
                                    value={movie.cast}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Crew</label>
                                <input
                                    name="crew"
                                    type="text"
                                    placeholder="Comma separated names"
                                    value={movie.crew}
                                    onChange={handleChange}
                                />
                            </div>
                            <button type="submit" className="auth-btn">Next: Distribute</button>
                        </form>
                    ) : (
                        <div className="distribution-wizard">

                            {/* Date Selection */}
                            <div className="form-group" style={{ marginBottom: '20px', background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px' }}>
                                <label style={{ color: '#e50914' }}>Select Date Range</label>
                                <div style={{ display: 'flex', gap: '15px' }}>
                                    <div style={{ flex: 1 }}>
                                        <small style={{ display: 'block', color: '#94a3b8', marginBottom: '5px' }}>From</small>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <small style={{ display: 'block', color: '#94a3b8', marginBottom: '5px' }}>To</small>
                                        <input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Select State</label>
                                <select
                                    value={selectedState}
                                    onChange={handleStateChange}
                                >
                                    <option value="">-- Select State --</option>
                                    {states.map(state => (
                                        <option key={state} value={state}>{state}</option>
                                    ))}
                                </select>
                            </div>

                            {selectedState && districts.length > 0 && (
                                <div className="form-group">
                                    <label>Select District</label>
                                    <select
                                        value={selectedDistrict}
                                        onChange={handleDistrictChange}
                                    >
                                        <option value="">-- Select District --</option>
                                        {districts.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {selectedDistrict && areas.length > 0 && (
                                <div className="form-group">
                                    <label>Select Area</label>
                                    <select
                                        value={selectedArea}
                                        onChange={handleAreaChange}
                                    >
                                        <option value="">-- Select Area --</option>
                                        {areas.map(a => (
                                            <option key={a} value={a}>{a}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {selectedArea && (
                                <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <p style={{ color: '#fff', marginBottom: '10px' }}><strong>Found {theaters.length} Theaters in {selectedArea}:</strong></p>
                                    <ul style={{ maxHeight: '120px', overflowY: 'auto', paddingLeft: '20px', color: '#cbd5e1' }}>
                                        {theaters.map(t => (
                                            <li key={t.id}>{t.name} ({t.location})</li>
                                        ))}
                                    </ul>
                                    {theaters.length === 0 && <p style={{ color: '#ef4444' }}>No theaters found in this area.</p>}
                                </div>
                            )}

                            <div className="form-group">
                                <label>Select Show Timings</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                    {timings.map(time => (
                                        <label key={time} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            cursor: 'pointer',
                                            background: selectedTimings.includes(time) ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                                            color: selectedTimings.includes(time) ? '#000' : '#fff',
                                            padding: '8px 16px',
                                            borderRadius: '20px',
                                            transition: 'all 0.2s'
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedTimings.includes(time)}
                                                onChange={() => handleTimingToggle(time)}
                                                style={{ display: 'none' }}
                                            />
                                            {time}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Ticket Prices (Multiplex)</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div>
                                        <input
                                            type="number"
                                            placeholder="Recliner"
                                            value={multiplexRates.recliner}
                                            onChange={(e) => setMultiplexRates({ ...multiplexRates, recliner: e.target.value })}
                                        />
                                        <small style={{ color: '#94a3b8' }}>Recliner</small>
                                    </div>
                                    <div>
                                        <input
                                            type="number"
                                            placeholder="Normal"
                                            value={multiplexRates.normal}
                                            onChange={(e) => setMultiplexRates({ ...multiplexRates, normal: e.target.value })}
                                        />
                                        <small style={{ color: '#94a3b8' }}>Normal</small>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Ticket Prices (Single Screen)</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                                    <div>
                                        <input
                                            type="number"
                                            placeholder="Balcony"
                                            value={singleScreenRates.balcony}
                                            onChange={(e) => setSingleScreenRates({ ...singleScreenRates, balcony: e.target.value })}
                                        />
                                        <small style={{ color: '#94a3b8' }}>Balcony</small>
                                    </div>
                                    <div>
                                        <input
                                            type="number"
                                            placeholder="Sofa"
                                            value={singleScreenRates.sofa}
                                            onChange={(e) => setSingleScreenRates({ ...singleScreenRates, sofa: e.target.value })}
                                        />
                                        <small style={{ color: '#94a3b8' }}>Sofa</small>
                                    </div>
                                    <div>
                                        <input
                                            type="number"
                                            placeholder="First Class"
                                            value={singleScreenRates.firstClass}
                                            onChange={(e) => setSingleScreenRates({ ...singleScreenRates, firstClass: e.target.value })}
                                        />
                                        <small style={{ color: '#94a3b8' }}>First Class</small>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={subtitles}
                                        onChange={(e) => setSubtitles(e.target.checked)}
                                        style={{ width: 'auto' }}
                                    />
                                    Subtitles Available
                                </label>
                            </div>

                            <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                                <button
                                    onClick={handleDistribute}
                                    className="auth-btn"
                                    disabled={loading || theaters.length === 0}
                                    style={{ backgroundColor: '#22c55e' }}
                                >
                                    {loading ? 'Distributing...' : 'Release Movie'}
                                </button>
                                <button
                                    onClick={() => navigate('/admin/dashboard')}
                                    className="auth-btn"
                                    style={{ backgroundColor: '#64748b' }}
                                >
                                    Skip
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddMovie;
