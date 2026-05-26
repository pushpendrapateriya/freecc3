import React, { useState } from 'react';

const FALLBACK_IMAGE = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" style="background:%2312121c"><rect width="800" height="600" fill="%2312121c"/><text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif" font-weight="600" font-size="32" fill="%23e11d48">📸</text><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif" font-weight="500" font-size="22" fill="%2394a3b8">Image Unavailable</text></svg>';

export default function PinCard({ pin, currentUser, onDelete, onUserClick }) {
  const [imgSrc, setImgSrc] = useState(pin.imageUrl);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleImageError = () => {
    setImgSrc(FALLBACK_IMAGE);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this pin?')) {
      setIsDeleting(true);
      try {
        await onDelete(pin.id);
      } catch (err) {
        alert(err.message || 'Failed to delete pin');
        setIsDeleting(false);
      }
    }
  };

  const isOwner = currentUser && currentUser.id === pin.ownerId;

  return (
    <div className="pin-card" style={{ opacity: isDeleting ? 0.5 : 1 }}>
      <div className="pin-image-wrapper">
        <img
          src={imgSrc}
          alt={pin.title}
          className="pin-image"
          onError={handleImageError}
          loading="lazy"
        />
        
        <div className="pin-overlay">
          <div className="pin-top-actions">
            {isOwner && (
              <button
                className="btn-delete"
                onClick={handleDelete}
                title="Delete Pin"
                disabled={isDeleting}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            )}
          </div>

          <div className="pin-bottom-info">
            <h3 className="pin-title">{pin.title}</h3>
            
            <div 
              className="pin-owner" 
              onClick={(e) => {
                e.stopPropagation();
                onUserClick(pin.ownerId, pin.ownerUsername, pin.ownerAvatar);
              }}
            >
              <img
                src={pin.ownerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&h=50&q=80'}
                alt={pin.ownerUsername}
                className="pin-owner-avatar"
              />
              <span className="pin-owner-name">@{pin.ownerUsername}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
