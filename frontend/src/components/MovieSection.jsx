import React, { useRef } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const MovieSection = ({ title, movies }) => {
    const scrollContainerRef = useRef(null);
    const navigate = useNavigate();

    const scroll = (direction) => {
        const { current } = scrollContainerRef;
        if (current) {
            const scrollAmount = 300;
            current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const handleMovieClick = (movieId) => {
        navigate(`/movie/${movieId}`);
    };

    if (!movies || movies.length === 0) return null;

    return (
        <div className="movie-section">
            <div className="section-header">
                <h2>{title}</h2>
                <a href="#" className="see-all">See All ›</a>
            </div>
            <div className="movie-list-container">
                <button className="scroll-btn left" onClick={() => scroll('left')}><FaChevronLeft /></button>
                <div className="movie-list" ref={scrollContainerRef}>
                    {movies.map(movie => (
                        <div key={movie.id} className="movie-card" onClick={() => handleMovieClick(movie.id)}>
                            <div className="movie-poster">
                                <img src={movie.image || movie.posterUrl || "https://via.placeholder.com/220x360"} alt={movie.title} />
                            </div>
                            <div className="movie-details">
                                <h3>{movie.title}</h3>
                                <p>{movie.genre}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <button className="scroll-btn right" onClick={() => scroll('right')}><FaChevronRight /></button>
            </div>
        </div>
    );
};

export default MovieSection;
