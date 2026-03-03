import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { getMovieById, updateMovie, uploadImage } from '../services/api';
import '../App.css';

const EditMovie = () => {
    const { id } = useParams();
    const navigate = useNavigate();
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const response = await getMovieById(id);
                const data = response.data;
                // Format date for input field (YYYY-MM-DD)
                if (data.releaseDate) {
                    data.releaseDate = new Date(data.releaseDate).toISOString().split('T')[0];
                }
                setMovie(data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching movie:", error);
                alert("Failed to load movie details.");
                navigate('/admin/dashboard');
            }
        };
        fetchMovie();
    }, [id, navigate]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            // Keep loading state local or global if you prefer, 
            // but for now we just block interactions or show text
            const response = await uploadImage(file);
            setMovie({ ...movie, image: response.data.imageUrl });
            alert("Image uploaded successfully!");
        } catch (error) {
            console.error("Image upload failed:", error);
            alert("Failed to upload image.");
        }
    };

    const handleChange = (e) => {
        setMovie({ ...movie, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateMovie(id, movie);
            alert('Movie updated successfully!');
            navigate('/admin/dashboard');
        } catch (error) {
            console.error("Error updating movie:", error);
            alert("Failed to update movie.");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <Header />
            <div>
                <div className="auth-container" style={{ maxWidth: '800px', margin: '100px auto' }}>
                    <h2>Edit Movie</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                name="title"
                                type="text"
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
                            {movie.image && (
                                <div style={{ marginTop: '15px', textAlign: 'center' }}>
                                    <img
                                        src={movie.image}
                                        alt="Preview"
                                        style={{ maxWidth: '150px', maxHeight: '200px', borderRadius: '4px', objectFit: 'contain' }}
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                </div>
                            )}
                            {/* Hidden input to ensure state is maintained */}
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
                                value={movie.description}
                                onChange={handleChange}
                                required
                                style={{ minHeight: '120px' }}
                            />
                        </div>
                        <div className="form-group">
                            <label>Cast (comma separated)</label>
                            <input
                                name="cast"
                                type="text"
                                value={movie.cast}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Crew (comma separated)</label>
                            <input
                                name="crew"
                                type="text"
                                value={movie.crew}
                                onChange={handleChange}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
                            <button type="submit" className="auth-btn" style={{ flex: 1 }}>Update Movie</button>
                            <button type="button" className="auth-btn" style={{ backgroundColor: '#64748b', flex: 1 }} onClick={() => navigate('/admin/dashboard')}>Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditMovie;
