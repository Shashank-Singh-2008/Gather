'use client';

import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

export default function HeroSearch() {
  const [placeholder, setPlaceholder] = useState('Search events, hackathons, or technology');

  useEffect(() => {
    const updatePlaceholder = () => {
      const width = window.innerWidth;
      if (width < 375) {
        setPlaceholder('Events, hackathons, or tech');
      } else if (width < 415) {
        // iPhone 16 is 393px - comfortably fits with tuned clamp font-size
        setPlaceholder('Search events, hackathons, or technology');
      } else if (width < 768) {
        setPlaceholder('Search events, hackathons, or technology');
      } else {
        setPlaceholder('Search events, hackathons, or technologies...');
      }
    };

    updatePlaceholder();
    window.addEventListener('resize', updatePlaceholder);
    return () => window.removeEventListener('resize', updatePlaceholder);
  }, []);

  return (
    <form action="/events" method="GET" className="hero-search-box">
      <Search
        size={17}
        className="hero-search-icon"
        color="var(--text-muted)"
        style={{ flexShrink: 0 }}
      />
      <input
        type="text"
        name="q"
        placeholder={placeholder}
        className="hero-search-input"
        autoComplete="off"
        spellCheck={false}
      />
      <button type="submit" className="btn btn-primary btn-sm hero-search-btn">
        Explore
      </button>
    </form>
  );
}
