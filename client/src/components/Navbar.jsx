import React from 'react';

export default function Navbar({
  currentUser,
  activeView,
  onViewChange,
  onOpenAddPin,
  onLoginMock,
  onLogout
}) {
  const handleLogoClick = (e) => {
    e.preventDefault();
    onViewChange('all');
  };

  return (
    <nav className="navbar">
      <a href="#" className="logo" onClick={handleLogoClick}>
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 4.27 2.68 7.92 6.48 9.39-.08-.8-.16-2.03.03-2.91l1.19-5.06s-.3-.6-.3-1.48c0-1.39.81-2.43 1.81-2.43.86 0 1.27.64 1.27 1.41 0 .86-.55 2.14-.83 3.33-.24.99.49 1.8 1.47 1.8 1.77 0 3.13-1.86 3.13-4.54 0-2.37-1.7-4.03-4.14-4.03-2.82 0-4.48 2.11-4.48 4.3 0 .85.33 1.77.74 2.27.08.1.09.18.06.29l-.27 1.13c-.04.18-.15.22-.34.13-1.28-.6-1.98-2.47-1.98-3.97 0-3.23 2.35-6.2 6.77-6.2 3.55 0 6.32 2.53 6.32 5.92 0 3.53-2.22 6.37-5.31 6.37-1.04 0-2.01-.54-2.34-1.18l-.64 2.43c-.23.89-.86 2.01-1.28 2.69C10.02 21.89 11.02 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"/>
        </svg>
        <span>Pic-terest</span>
      </a>

      <div className="nav-links">
        <a
          href="#"
          className={`nav-item ${activeView === 'all' ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            onViewChange('all');
          }}
        >
          Explore
        </a>

        {currentUser ? (
          <>
            <a
              href="#"
              className={`nav-item ${activeView === 'my-pins' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onViewChange('my-pins');
              }}
            >
              My Pins
            </a>
            
            <button className="btn-accent" onClick={onOpenAddPin}>
              Add Pin
            </button>

            <div className="user-profile-nav" onClick={onLogout} title="Click to log out">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="user-avatar-nav"
              />
              <span className="user-name-nav">Logout ({currentUser.username})</span>
            </div>
          </>
        ) : (
          <div className="auth-buttons">
            <button
              className="btn-outline"
              onClick={onLoginMock}
              title="Quick test login without OAuth keys"
            >
              Mock Login
            </button>
            <a
              href="/api/auth/github"
              className="btn-accent"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-2.01-.23-4.12-1-4.12-4.47 0-.98.35-1.78.9-.28.82-.31 1.76-.04 2.4 0 0 .75-.24 2.45.92.7-.2 1.45-.3 2.19-.3.74 0 1.49.1 2.19.3 1.69-1.18 2.44-.92 2.44-.92.48 1.21.18 2.12.09 2.35.56.6 1 .28 1 .28 1 1 1 1 1 1 1 1 1 1.35 1 2.48 1 3.47 0 3.5-2.02 3.5-3.83-2.01-.23-3.8-1.48-3.8-3.47 0-.91.32-1.65.85-2.23-.08-.21-.37-1.06.08-2.2 0 0 .7-.22 2.3 1 .66-.18 1.37-.28 2.08-.28.71 0 1.42.1 2.08.28 1.6-1.07 2.3-1 2.3-1 .46 1.15.17 2 .08 2.2.53.58.85 1.31.85 2.23 0 3.49-2.12 4.23-4.13 4.45.33.29.63.85.63 1.72 0 1.24-.01 2.23-.01 2.53 0 .22.15.47.55.39A8.019 8.019 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              GitHub Login
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
