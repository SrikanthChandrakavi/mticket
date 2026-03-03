import React from 'react';
import { FaSearch } from 'react-icons/fa';

const SearchBar = () => {
    return (
        <div className="search-bar">
            <FaSearch className="search-icon" />
            <input type="text" placeholder="Search for events, movies and restaurants" />
        </div>
    );
};

export default SearchBar;
