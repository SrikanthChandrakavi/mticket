import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMovieById } from '../services/api';
import Header from '../components/Header';
import '../App.css';

const MovieDetails = () => {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const response = await getMovieById(id);
                setMovie(response.data);
            } catch (error) {
                console.error("Error fetching movie details:", error);
            }
        };
        fetchMovie();
    }, [id]);

    if (!movie) return <div>Loading...</div>;

    const isReleased = new Date(movie.releaseDate) <= new Date();

    return (
        <div className="fade-in">
            <Header />
            {/* Banner Background */}
            <div style={{
                position: 'relative',
                width: '100%',
                height: '500px',
                backgroundImage: `url(${movie.image || movie.posterUrl || "https://via.placeholder.com/1200x500"})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                marginBottom: '-100px' // Overlap content
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(to bottom, rgba(2,6,23,0.3) 0%, rgba(2,6,23,1) 100%)',
                    backdropFilter: 'blur(4px)'
                }}></div>
            </div>

            <div className="movie-details-container">
                <div className="movie-poster" style={{
                    flex: '0 0 300px',
                    borderRadius: '12px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                    zIndex: 10
                }}>
                    <img
                        src={movie.image || movie.posterUrl || "https://via.placeholder.com/300x450"}
                        alt={movie.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                </div>

                <div className="movie-info" style={{ flex: 1, zIndex: 10, paddingTop: '20px' }}>
                    <h1 style={{
                        fontSize: '3rem',
                        fontWeight: '800',
                        marginBottom: '10px',
                        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                    }}>{movie.title}</h1>

                    <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', alignItems: 'center' }}>
                        <span style={{
                            padding: '4px 12px',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '4px',
                            fontSize: '0.9rem',
                            border: '1px solid rgba(255,255,255,0.2)'
                        }}>{movie.language}</span>
                        <span style={{ fontSize: '1rem', color: '#94a3b8' }}>•</span>
                        <span style={{ fontSize: '1.1rem', color: '#cbd5e1' }}>{movie.genre}</span>
                        <span style={{ fontSize: '1rem', color: '#94a3b8' }}>•</span>
                        <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>
                            {new Date(movie.releaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                    </div>

                    {isReleased ? (
                        <button
                            className="auth-btn"
                            style={{
                                width: 'auto',
                                padding: '14px 40px',
                                fontSize: '1.1rem',
                                marginBottom: '40px',
                                boxShadow: '0 4px 15px rgba(56, 189, 248, 0.4)'
                            }}
                            onClick={() => {
                                const user = localStorage.getItem('user');
                                if (user) {
                                    navigate(`/booking/${movie.id}`);
                                } else {
                                    navigate('/login');
                                }
                            }}
                        >
                            Book Tickets
                        </button>
                    ) : (
                        <button
                            className="auth-btn"
                            style={{ width: 'auto', padding: '14px 40px', fontSize: '1.1rem', backgroundColor: '#334155', cursor: 'not-allowed', marginBottom: '40px', color: '#94a3b8', boxShadow: 'none' }}
                            disabled
                        >
                            Coming Soon
                        </button>
                    )}

                    <div style={{ marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '10px', color: '#f8fafc' }}>About the Movie</h3>
                        <p style={{ lineHeight: '1.6', fontSize: '1.05rem', color: '#cbd5e1' }}>
                            {movie.description || "No description available for this movie."}
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: '#f8fafc' }}>Cast</h3>
                            <p style={{ color: '#94a3b8' }}>{movie.cast || "Cast details not available."}</p>
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: '#f8fafc' }}>Crew</h3>
                            <p style={{ color: '#94a3b8' }}>{movie.crew || "Crew details not available."}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetails;
