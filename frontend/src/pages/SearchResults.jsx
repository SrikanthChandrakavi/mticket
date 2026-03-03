import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchMovies } from '../services/api';
import Header from '../components/Header';
import '../App.css';

const SearchResults = () => {
    const [movies, setMovies] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();
    const query = new URLSearchParams(location.search).get('q');

    useEffect(() => {
        const fetchResults = async () => {
            if (query) {
                try {
                    const response = await searchMovies(query);
                    setMovies(response.data);
                } catch (error) {
                    console.error("Error searching movies:", error);
                }
            }
        };
        fetchResults();
    }, [query]);

    return (
        <div>
            <Header />
            <div className="search-results-container" style={{ padding: '20px', marginTop: '60px' }}>
                <h2>Search Results for "{query}"</h2>
                {movies.length === 0 ? (
                    <p>No movies found matching your search.</p>
                ) : (
                    <div className="movie-list-grid">
                        {movies.map(movie => (
                            <div key={movie.id} className="movie-card" onClick={() => navigate(`/movie/${movie.id}`)}>
                                <img
                                    src={movie.image || movie.posterUrl || "https://via.placeholder.com/200x300"}
                                    alt={movie.title}
                                />
                                <h3>{movie.title}</h3>
                                <p>{movie.genre}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchResults;
