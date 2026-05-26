import React, { useState, useEffect } from 'react';
import PinCard from './PinCard';

export default function PinGrid({ pins, currentUser, onDelete, onUserClick }) {
  const [columnsCount, setColumnsCount] = useState(4);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 600) {
        setColumnsCount(1);
      } else if (width < 900) {
        setColumnsCount(2);
      } else if (width < 1200) {
        setColumnsCount(3);
      } else {
        setColumnsCount(4);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (!pins || pins.length === 0) {
    return (
      <div className="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c0 1.1-.9-2-2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
        </svg>
        <h3 className="empty-state-title">No pins found</h3>
        <p>Start by adding some beautiful image URLs to the wall!</p>
      </div>
    );
  }

  // Distribute pins evenly across columns
  const columns = Array.from({ length: columnsCount }, () => []);
  pins.forEach((pin, index) => {
    columns[index % columnsCount].push(pin);
  });

  return (
    <div className="masonry-grid">
      {columns.map((col, colIdx) => (
        <div key={colIdx} className="masonry-col">
          {col.map((pin) => (
            <PinCard
              key={pin.id}
              pin={pin}
              currentUser={currentUser}
              onDelete={onDelete}
              onUserClick={onUserClick}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
