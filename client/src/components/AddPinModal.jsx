import React, { useState } from 'react';

export default function AddPinModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!imageUrl.trim()) {
      setError('Image URL is required');
      return;
    }

    // Basic URL validation
    try {
      new URL(imageUrl);
    } catch (_) {
      setError('Please enter a valid URL');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(title.trim(), imageUrl.trim());
      setTitle('');
      setImageUrl('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add pin');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Link a New Image</h2>
          <button className="btn-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="form-group"><span className="form-error">{error}</span></div>}
          
          <div className="form-group">
            <label className="form-label" htmlFor="pin-title">Title</label>
            <input
              id="pin-title"
              type="text"
              className="form-input"
              placeholder="e.g., Majestic Redwood Forest"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pin-url">Image URL</label>
            <input
              id="pin-url"
              type="text"
              className="form-input"
              placeholder="e.g., https://images.unsplash.com/photo-..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-accent"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Linking...' : 'Add Pin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
