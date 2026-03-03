import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { getMovies, deleteMovie } from '../services/api';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const AdminDashboard = () => {
    const [movies, setMovies] = useState([]);
    const navigate = useNavigate();

    const fetchMovies = async () => {
        try {
            const response = await getMovies();
            setMovies(response.data);
        } catch (error) {
            console.error("Error fetching movies:", error);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, []);

    const handleDeleteMovie = async (id) => {
        if (window.confirm("Are you sure you want to delete this movie? This will also remove all its shows.")) {
            try {
                await deleteMovie(id);
                fetchMovies(); // Refresh the list
            } catch (error) {
                console.error("Error deleting movie:", error);
                alert("Failed to delete movie");
            }
        }
    };

    return (
        <div>
            <Header />
            <div>
                <div className="admin-dashboard-container" style={{ padding: '40px 20px', maxWidth: '1400px', margin: '60px auto 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '2rem', margin: 0 }}>Admin Dashboard</h2>
                        <button className="auth-btn" style={{ width: 'auto', padding: '12px 24px' }} onClick={() => navigate('/admin/add-movie')}>
                            + Add New Movie
                        </button>
                    </div>

                    <div className="movie-list-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                        gap: '30px'
                    }}>
                        {movies.map(movie => (
                            <div key={movie.id} className="movie-card-admin" style={{
                                background: 'var(--secondary-bg)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '16px',
                                overflow: 'hidden',
                                padding: '0',
                                transition: 'transform 0.2s',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}>
                                <div style={{ height: '350px', overflow: 'hidden' }}>
                                    <img
                                        src={movie.image || movie.posterUrl || "https://via.placeholder.com/250x375"}
                                        alt={movie.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                                <div style={{ padding: '20px' }}>
                                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{movie.title}</h3>
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '20px' }}>{movie.genre}</p>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <button
                                            className="auth-btn"
                                            style={{ backgroundColor: 'var(--accent-color)', color: '#000', padding: '10px' }}
                                            onClick={() => navigate(`/admin/shows/${movie.id}`)}
                                        >
                                            Edit Shows
                                        </button>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button
                                                className="auth-btn"
                                                style={{ backgroundColor: '#3b82f6', flex: 1, padding: '10px' }}
                                                onClick={() => navigate(`/admin/edit-movie/${movie.id}`)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="auth-btn"
                                                style={{ backgroundColor: '#ef4444', flex: 1, padding: '10px' }}
                                                onClick={() => handleDeleteMovie(movie.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div >
    );
};

export default AdminDashboard;
