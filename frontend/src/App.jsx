import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import BookingPage from './pages/BookingPage';

import Login from './pages/Login';
import Signup from './pages/Signup';
import AddMovie from './pages/AddMovie';

import AdminDashboard from './pages/AdminDashboard';
import EditShows from './pages/EditShows';
import SearchResults from './pages/SearchResults';
import MovieDetails from './pages/MovieDetails';
import PaymentPage from './pages/PaymentPage';
import EditMovie from './pages/EditMovie';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/movie/:id" element={<MovieDetails />} />
        <Route path="/admin/add-movie" element={<AddMovie />} />
        <Route path="/admin/edit-movie/:id" element={<EditMovie />} />
        <Route path="/booking/:movieId" element={<BookingPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/shows/:movieId" element={<EditShows />} />
        <Route path="/payment/:sessionId" element={<PaymentPage />} />
      </Routes>
    </Router>
  );
}

export default App;
