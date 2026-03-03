import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import HeroCarousel from '../components/HeroCarousel';
import MovieSection from '../components/MovieSection';
import { getMovies } from '../services/api';
import '../App.css';

const Home = () => {
    const [nowShowing, setNowShowing] = useState([]);
    const [nextReleases, setNextReleases] = useState([]);

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const location = localStorage.getItem('location');
                const response = await getMovies(location);
                const allMovies = response.data;
                const today = new Date();
                const nextWeek = new Date(today);
                nextWeek.setDate(today.getDate() + 7);

                const showing = allMovies.filter(movie => new Date(movie.releaseDate) <= nextWeek);

                const oneMonthFromNow = new Date(today);
                oneMonthFromNow.setDate(today.getDate() + 30);

                const upcoming = allMovies.filter(movie => {
                    const releaseDate = new Date(movie.releaseDate);
                    return releaseDate > nextWeek && releaseDate <= oneMonthFromNow;
                });

                setNowShowing(showing);
                setNextReleases(upcoming);
            } catch (error) {
                console.error("Error fetching movies:", error);
            }
        };

        fetchMovies();
    }, []);

    return (
        <div>
            <Header />
            <HeroCarousel movies={nowShowing} />
            <div className="main-content">
                <MovieSection title="Now Showing" movies={nowShowing} />
                <MovieSection title="Next Releases" movies={nextReleases} />
            </div>
        </div>
    );
};

export default Home;
