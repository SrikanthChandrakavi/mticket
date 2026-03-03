import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const HeroCarousel = ({ movies = [] }) => {
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);

    // Fallback if no movies are loaded yet
    if (!movies || movies.length === 0) {
        return (
            <div className="hero-carousel" style={{ background: '#0f172a', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p>Loading movies...</p>
            </div>
        );
    }

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev === movies.length - 1 ? 0 : prev + 1));
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev === 0 ? movies.length - 1 : prev - 1));
    };

    const slide = movies[currentSlide];

    const handleBookNow = () => {
        navigate(`/movie/${slide.id}`);
    };

    // Helper for diverse gradients based on ID (unused now but kept for reference if needed, or removed if unused code cleanup is strict.
    // actually previous code had it embedded. I will remove it if it's not used in the new implementation)
    // Wait, the previous step's output for HeroCarousel.jsx shows `getGradient` was REMOVED in the replacement?
    // Let me check Step 556. Ah, I see `getGradient` was removed from the code in the replacement content but line 28-36 in the ORIGINAL file (from step 551) had it.
    // The previous `replace_file_content` in step 556 replaced lines 24-76 (the whole return block essentially) and didn't include `getGradient`.
    // So `getGradient` might be gone or effectively unused?
    // Let's just look at the `view_file` output from step 592.
    // It seems `getGradient` IS NOT in the file content shown in 592.
    // So I don't need to worry about it.

    return (
        <div className="hero-carousel" style={{ position: 'relative', background: '#000', overflow: 'hidden' }}>
            {/* Blurred Background Layer */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${slide.image || "https://via.placeholder.com/300x450"})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'blur(20px) brightness(0.4)',
                    transform: 'scale(1.1)', // Prevent white edges from blur
                    zIndex: 0
                }}
            ></div>

            {/* Content Layer */}
            <div className="carousel-content" style={{ position: 'relative', zIndex: 1 }}>
                <div className="movie-info-hero">
                    <h1>{slide.title}</h1>
                    <p>{slide.language} | {slide.genre}</p>
                    <button className="btn-book-now" onClick={handleBookNow}>Book now</button>
                    {slide.releaseDate && <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#94a3b8' }}>Release: {slide.releaseDate}</p>}
                </div>
                <div className="movie-poster-hero">
                    <img src={slide.image || "https://via.placeholder.com/300x450"} alt={slide.title} />
                </div>
            </div>

            {movies.length > 1 && (
                <>
                    <button className="carousel-control prev" onClick={prevSlide} style={{ zIndex: 2 }}><FaChevronLeft /></button>
                    <button className="carousel-control next" onClick={nextSlide} style={{ zIndex: 2 }}><FaChevronRight /></button>

                    <div className="carousel-indicators" style={{ zIndex: 2 }}>
                        {movies.map((_, index) => (
                            <span
                                key={index}
                                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                                onClick={() => setCurrentSlide(index)}
                            ></span>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default HeroCarousel;
