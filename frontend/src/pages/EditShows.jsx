import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { useParams, useNavigate } from 'react-router-dom';
import { getShowsByMovie, createShow, deleteShow, getTheatersByState, getDistrictsByState, getAreasByDistrict, getTheatersByArea, updateShow, createShowsBulk } from '../services/api';
import '../App.css';

const EditShows = () => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const [shows, setShows] = useState([]);

    // Location Filter for Adding Shows
    const [selectedState, setSelectedState] = useState('');
    const [districts, setDistricts] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [areas, setAreas] = useState([]);
    const [selectedArea, setSelectedArea] = useState('');
    const [theaters, setTheaters] = useState([]);

    // Show Form State
    const [editingShowId, setEditingShowId] = useState(null);
    const [showForm, setShowForm] = useState({
        theaterIds: [], // Changed from single ID to array
        time: '',
        fromDate: '',
        toDate: '',
        ticketPrices: {
            normal: '',
            recliner: '',
            sofa: '',
            firstClass: '',
            balcony: ''
        },
        subtitles: false
    });

    const states = [
        "Andhra Pradesh", "Telangana", "Tamil Nadu", "Karnataka", "Kerala", "Maharashtra", "Delhi"
    ];

    const timeSlots = ["09:00 AM", "12:00 PM", "03:00 PM", "06:00 PM", "09:00 PM"];

    useEffect(() => {
        fetchShows();
    }, [movieId]);

    const fetchShows = async () => {
        try {
            const res = await getShowsByMovie(movieId);
            setShows(res.data);
        } catch (error) {
            console.error("Error fetching shows:", error);
        }
    };

    // --- Location Handling ---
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
                const res = await getDistrictsByState(state);
                setDistricts(res.data);
            } catch (error) { console.error(error); }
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
                const res = await getAreasByDistrict(district);
                setAreas(res.data);
            } catch (error) { console.error(error); }
        }
    };

    const handleAreaChange = async (e) => {
        const area = e.target.value;
        setSelectedArea(area);
        setTheaters([]);
        if (area) {
            try {
                const res = await getTheatersByArea(area);
                setTheaters(res.data);
            } catch (error) { console.error(error); }
        }
    };

    // Toggle single theater selection
    const handleTheaterToggle = (theaterId) => {
        setShowForm(prev => {
            const currentIds = prev.theaterIds;
            if (currentIds.includes(theaterId)) {
                return { ...prev, theaterIds: currentIds.filter(id => id !== theaterId) };
            } else {
                return { ...prev, theaterIds: [...currentIds, theaterId] };
            }
        });
    };

    // Select All / Deselect All
    const handleSelectAllTheaters = (e) => {
        if (e.target.checked) {
            setShowForm(prev => ({ ...prev, theaterIds: theaters.map(t => t.id) }));
        } else {
            setShowForm(prev => ({ ...prev, theaterIds: [] }));
        }
    };

    // --- Form Handling ---
    const handleEditClick = (show) => {
        setEditingShowId(show.id);
        setShowForm({
            theaterIds: [show.theater.id], // Edit mode is single theater
            time: show.time,
            fromDate: '',
            toDate: '',
            ticketPrices: {
                normal: show.ticketPrices.normal || '',
                recliner: show.ticketPrices.recliner || '',
                sofa: show.ticketPrices.sofa || '',
                firstClass: show.ticketPrices.firstClass || '',
                balcony: show.ticketPrices.balcony || ''
            },
            subtitles: show.subtitles
        });
    };

    const handleCancelEdit = () => {
        setEditingShowId(null);
        resetForm();
    };

    const resetForm = () => {
        setShowForm({
            theaterIds: [],
            time: '',
            fromDate: '',
            toDate: '',
            ticketPrices: { normal: '', recliner: '', sofa: '', firstClass: '', balcony: '' },
            subtitles: false
        });
        setEditingShowId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingShowId) {
                // Update existing show (Single)
                const payload = {
                    time: showForm.time,
                    subtitles: showForm.subtitles,
                    ticketPrices: {},
                    movie: { id: movieId },
                    theater: { id: showForm.theaterIds[0] }
                };

                Object.keys(showForm.ticketPrices).forEach(key => {
                    if (showForm.ticketPrices[key]) {
                        payload.ticketPrices[key] = parseFloat(showForm.ticketPrices[key]);
                    }
                });

                await updateShow(editingShowId, payload);
                alert("Show updated successfully!");
                resetForm();
                fetchShows();
            } else {
                // Bulk Create Logic (New Show)
                if (showForm.theaterIds.length === 0) return alert("Please select at least one theater");
                if (!showForm.fromDate) return alert("Please select a From Date");

                // Determine target date range
                const targetToDate = showForm.toDate || showForm.fromDate;

                // Split selected theaters by type
                const selectedTheaters = theaters.filter(t => showForm.theaterIds.includes(t.id));
                const multiplexTheaters = selectedTheaters.filter(t => t.type === 'MULTIPLEX');
                const singleTheaters = selectedTheaters.filter(t => t.type !== 'MULTIPLEX');

                const promises = [];

                // Common payload parts
                const basePayload = {
                    fromDate: showForm.fromDate,
                    toDate: targetToDate,
                    movieId: parseInt(movieId),
                    times: [showForm.time],
                    subtitles: showForm.subtitles
                };

                // Multiplex Submission
                if (multiplexTheaters.length > 0) {
                    // Extract multiplex specific prices
                    const multiplexPrices = {};
                    if (showForm.ticketPrices.normal) multiplexPrices.normal = parseFloat(showForm.ticketPrices.normal);
                    if (showForm.ticketPrices.recliner) multiplexPrices.recliner = parseFloat(showForm.ticketPrices.recliner);

                    if (Object.keys(multiplexPrices).length === 0) {
                        return alert("Please enter ticket prices for Multiplex theaters (Normal/Recliner)");
                    }

                    promises.push(createShowsBulk({
                        ...basePayload,
                        theaterIds: multiplexTheaters.map(t => t.id),
                        ticketPrices: multiplexPrices
                    }));
                }

                // Single Screen Submission
                if (singleTheaters.length > 0) {
                    // Extract single screen specific prices
                    const singlePrices = {};
                    if (showForm.ticketPrices.balcony) singlePrices.balcony = parseFloat(showForm.ticketPrices.balcony);
                    if (showForm.ticketPrices.firstClass) singlePrices.firstClass = parseFloat(showForm.ticketPrices.firstClass);
                    if (showForm.ticketPrices.sofa) singlePrices.sofa = parseFloat(showForm.ticketPrices.sofa);

                    if (Object.keys(singlePrices).length === 0) {
                        return alert("Please enter ticket prices for Single Screen theaters (Balcony/First Class/Sofa)");
                    }

                    promises.push(createShowsBulk({
                        ...basePayload,
                        theaterIds: singleTheaters.map(t => t.id),
                        ticketPrices: singlePrices
                    }));
                }

                await Promise.all(promises);
                alert("Shows added successfully!");
                resetForm();
                fetchShows();
            }
        } catch (error) {
            console.error("Error saving show:", error);
            const errorMsg = error.response && error.response.data ? error.response.data : "Failed to save show.";
            alert(errorMsg);
        }
    };

    const handleDeleteShow = async (id) => {
        if (!window.confirm("Are you sure you want to delete this show?")) return;
        try {
            await deleteShow(id);
            fetchShows();
        } catch (error) {
            console.error("Error deleting show:", error);
        }
    };

    // Helper to check what types of theaters are selected to show appropriate inputs
    const hasMultiplexSelected = () => {
        if (editingShowId) {
            const show = shows.find(s => s.id === editingShowId);
            return show?.theater?.type === 'MULTIPLEX' || !show?.theater?.type; // Default to multiplex
        }
        const selected = theaters.filter(t => showForm.theaterIds.includes(t.id));
        return selected.some(t => t.type === 'MULTIPLEX');
    };

    const hasSingleScreenSelected = () => {
        if (editingShowId) {
            const show = shows.find(s => s.id === editingShowId);
            return show?.theater?.type === 'SINGLE_SCREEN';
        }
        const selected = theaters.filter(t => showForm.theaterIds.includes(t.id));
        return selected.some(t => t.type !== 'MULTIPLEX');
    };

    // Group shows by Theater
    const groupedShows = {};
    shows.forEach(show => {
        const theaterName = show.theater ? show.theater.name : 'Unknown Theater';
        if (!groupedShows[theaterName]) {
            groupedShows[theaterName] = {
                id: show.theater?.id,
                location: show.theater?.location,
                shows: []
            };
        }
        groupedShows[theaterName].shows.push(show);
    });

    return (
        <div>
            <Header />
            <div>
                <div className="auth-container" style={{ maxWidth: '1000px', width: '95%', margin: '100px auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2>Manage Shows</h2>
                        <button onClick={() => navigate('/admin/dashboard')} className="auth-btn" style={{ width: 'auto', padding: '8px 16px', fontSize: '0.9rem', backgroundColor: '#64748b' }}>Back to Dashboard</button>
                    </div>

                    <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', textAlign: 'left' }}>
                        {/* Form Section */}
                        <div className="form-section" style={{ flex: '1 1 400px' }}>
                            <h3 style={{ marginBottom: '15px', color: 'var(--accent-color)' }}>{editingShowId ? 'Edit Show' : 'Add New Show'}</h3>

                            {!editingShowId && (
                                <div className="location-filters" style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', marginBottom: '25px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <h4 style={{ margin: '0 0 15px 0', color: '#cbd5e1' }}>1. Select Location</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <select value={selectedState} onChange={handleStateChange}>
                                                <option value="">Select State</option>
                                                {states.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <select value={selectedDistrict} onChange={handleDistrictChange} disabled={!districts.length}>
                                                <option value="">Select District</option>
                                                {districts.map(d => <option key={d} value={d}>{d}</option>)}
                                            </select>
                                        </div>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <select value={selectedArea} onChange={handleAreaChange} disabled={!areas.length}>
                                                <option value="">Select Area</option>
                                                {areas.map(a => <option key={a} value={a}>{a}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Theater Selection Checkboxes */}
                                    {theaters.length > 0 && (
                                        <div style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    onChange={handleSelectAllTheaters}
                                                    checked={theaters.length > 0 && showForm.theaterIds.length === theaters.length}
                                                    style={{ width: 'auto', marginRight: '10px' }}
                                                />
                                                Select All Theaters
                                            </label>
                                            <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', background: 'rgba(0,0,0,0.2)' }}>
                                                {theaters.map(t => (
                                                    <label key={t.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', cursor: 'pointer', color: '#cbd5e1' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={showForm.theaterIds.includes(t.id)}
                                                            onChange={() => handleTheaterToggle(t.id)}
                                                            style={{ width: 'auto', marginRight: '10px' }}
                                                        />
                                                        {t.name} <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '5px' }}>({t.type === 'MULTIPLEX' ? 'Multiplex' : 'Single Screen'})</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#cbd5e1' }}>{editingShowId ? 'Edit Details' : '2. Show Details'}</h4>
                                {editingShowId && <p style={{ marginBottom: '15px', color: '#94a3b8' }}>Editing show for: <strong style={{ color: '#fff' }}>{shows.find(s => s.id === editingShowId)?.theater.name}</strong></p>}

                                {!editingShowId && (
                                    <div className="form-group">
                                        <label>Date Range</label>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <div style={{ flex: 1 }}>
                                                <small style={{ display: 'block', color: '#94a3b8', marginBottom: '5px' }}>From</small>
                                                <input
                                                    type="date"
                                                    value={showForm.fromDate}
                                                    onChange={(e) => setShowForm({ ...showForm, fromDate: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <small style={{ display: 'block', color: '#94a3b8', marginBottom: '5px' }}>To</small>
                                                <input
                                                    type="date"
                                                    value={showForm.toDate}
                                                    onChange={(e) => setShowForm({ ...showForm, toDate: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="form-group">
                                    <label>Time</label>
                                    <select
                                        value={showForm.time}
                                        onChange={(e) => setShowForm({ ...showForm, time: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Time</option>
                                        {timeSlots.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Dynamic Price Inputs Based on Selection */}
                                <div className="form-group">
                                    {/* Multiplex Prices */}
                                    {(hasMultiplexSelected() || (!editingShowId && showForm.theaterIds.length === 0)) && (
                                        <div style={{ marginBottom: '15px' }}>
                                            <label style={{ color: '#38bdf8' }}>Multiplex Prices</label>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                                <div>
                                                    <input
                                                        type="number"
                                                        value={showForm.ticketPrices.normal}
                                                        onChange={(e) => setShowForm({ ...showForm, ticketPrices: { ...showForm.ticketPrices, normal: e.target.value } })}
                                                        placeholder="Normal"
                                                    />
                                                    <small style={{ color: '#94a3b8' }}>Normal</small>
                                                </div>
                                                <div>
                                                    <input
                                                        type="number"
                                                        value={showForm.ticketPrices.recliner}
                                                        onChange={(e) => setShowForm({ ...showForm, ticketPrices: { ...showForm.ticketPrices, recliner: e.target.value } })}
                                                        placeholder="Recliner"
                                                    />
                                                    <small style={{ color: '#94a3b8' }}>Recliner</small>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Single Screen Prices */}
                                    {(hasSingleScreenSelected() || (!editingShowId && showForm.theaterIds.length === 0)) && (
                                        <div>
                                            <label style={{ color: '#facc15' }}>Single Screen Prices</label>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                                                <div>
                                                    <input
                                                        type="number"
                                                        value={showForm.ticketPrices.firstClass}
                                                        onChange={(e) => setShowForm({ ...showForm, ticketPrices: { ...showForm.ticketPrices, firstClass: e.target.value } })}
                                                        placeholder="First Class"
                                                    />
                                                    <small style={{ color: '#94a3b8' }}>First Class</small>
                                                </div>
                                                <div>
                                                    <input
                                                        type="number"
                                                        value={showForm.ticketPrices.balcony}
                                                        onChange={(e) => setShowForm({ ...showForm, ticketPrices: { ...showForm.ticketPrices, balcony: e.target.value } })}
                                                        placeholder="Balcony"
                                                    />
                                                    <small style={{ color: '#94a3b8' }}>Balcony</small>
                                                </div>
                                                <div>
                                                    <input
                                                        type="number"
                                                        value={showForm.ticketPrices.sofa}
                                                        onChange={(e) => setShowForm({ ...showForm, ticketPrices: { ...showForm.ticketPrices, sofa: e.target.value } })}
                                                        placeholder="Sofa"
                                                    />
                                                    <small style={{ color: '#94a3b8' }}>Sofa</small>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={showForm.subtitles}
                                            onChange={(e) => setShowForm({ ...showForm, subtitles: e.target.checked })}
                                            style={{ width: 'auto' }}
                                        />
                                        Subtitles Available
                                    </label>
                                </div>

                                <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                                    <button type="submit" className="auth-btn">{editingShowId ? 'Update Show' : 'Add Show'}</button>
                                    {editingShowId && (
                                        <button type="button" onClick={handleCancelEdit} className="auth-btn" style={{ background: '#64748b' }}>Cancel</button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* Shows List */}
                        <div style={{ flex: '1 1 400px', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '30px' }}>
                            <h3 style={{ marginBottom: '15px', color: '#fff' }}>Existing Shows</h3>
                            {shows.length === 0 ? <p style={{ color: '#94a3b8' }}>No shows scheduled yet.</p> : (
                                <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '10px' }}>
                                    {Object.keys(groupedShows).map(theaterName => (
                                        <div key={theaterName} style={{
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            padding: '15px',
                                            marginBottom: '15px',
                                            borderRadius: '8px',
                                            background: 'rgba(255,255,255,0.03)',
                                            color: '#cbd5e1'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>
                                                <strong style={{ color: '#fff', fontSize: '1.1rem' }}>{theaterName}</strong>
                                                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{groupedShows[theaterName].location}</span>
                                            </div>

                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                                {groupedShows[theaterName].shows.map(show => (
                                                    <div key={show.id} style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        background: 'rgba(0,0,0,0.3)',
                                                        padding: '5px 10px',
                                                        borderRadius: '4px',
                                                        border: '1px solid rgba(255,255,255,0.05)'
                                                    }}>
                                                        <span style={{ color: 'var(--accent-color)' }}>{show.time}</span>
                                                        <div style={{ display: 'flex', gap: '5px' }}>
                                                            <button
                                                                onClick={() => handleEditClick(show)}
                                                                style={{ padding: '2px 6px', background: 'transparent', color: '#94a3b8', border: '1px solid #444', borderRadius: '3px', cursor: 'pointer', fontSize: '0.7rem' }}
                                                                title="Edit"
                                                            >
                                                                ✎
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteShow(show.id)}
                                                                style={{ padding: '2px 6px', background: 'transparent', color: '#ef4444', border: '1px solid #7f1d1d', borderRadius: '3px', cursor: 'pointer', fontSize: '0.7rem' }}
                                                                title="Delete"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditShows;
