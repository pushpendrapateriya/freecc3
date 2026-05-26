import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PinGrid from './components/PinGrid';
import AddPinModal from './components/AddPinModal';
import Loader from './components/Loader';
import { api } from './utils/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pinsLoading, setPinsLoading] = useState(true);
  
  // Views: 'all', 'my-pins', 'user-wall'
  const [activeView, setActiveView] = useState('all');
  const [wallUser, setWallUser] = useState(null); // { id, username, avatarUrl }
  
  const [isAddPinOpen, setIsAddPinOpen] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await api.getMe();
        if (res.authenticated) {
          setCurrentUser(res.user);
        }
      } catch (err) {
        console.error('Failed to verify session', err);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  // Fetch pins based on active view
  useEffect(() => {
    async function fetchPins() {
      setPinsLoading(true);
      try {
        let fetchedPins = [];
        if (activeView === 'all') {
          fetchedPins = await api.getPins();
        } else if (activeView === 'my-pins' && currentUser) {
          fetchedPins = await api.getPins(currentUser.id);
        } else if (activeView === 'user-wall' && wallUser) {
          fetchedPins = await api.getPins(wallUser.id);
        }
        setPins(fetchedPins);
      } catch (err) {
        console.error('Failed to fetch pins', err);
      } finally {
        setPinsLoading(false);
      }
    }
    
    // Only fetch if we are not loading the global auth check
    if (!loading) {
      fetchPins();
    }
  }, [activeView, wallUser, currentUser, loading]);

  const handleViewChange = (view) => {
    setActiveView(view);
    setWallUser(null);
  };

  const handleUserClick = (ownerId, ownerUsername, ownerAvatar) => {
    // If the clicked user is the current user, go to My Pins
    if (currentUser && currentUser.id === ownerId) {
      setActiveView('my-pins');
      setWallUser(null);
    } else {
      setWallUser({ id: ownerId, username: ownerUsername, avatarUrl: ownerAvatar });
      setActiveView('user-wall');
    }
  };

  const handleLoginMock = async () => {
    const username = window.prompt("Enter mock GitHub username:", "OctocatDeveloper");
    if (!username) return;
    
    const displayName = window.prompt("Enter display name:", "Octo Dev");
    if (!displayName) return;

    // Optional avatar choice or default
    const avatarUrl = window.prompt(
      "Enter avatar image URL (optional):", 
      `https://avatars.githubusercontent.com/u/9919?v=4`
    );

    try {
      setPinsLoading(true);
      const user = await api.loginMock(username.trim(), displayName.trim(), avatarUrl.trim());
      setCurrentUser(user);
      setActiveView('all');
      setWallUser(null);
    } catch (err) {
      alert(err.message || 'Mock login failed');
    } finally {
      setPinsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      setCurrentUser(null);
      setActiveView('all');
      setWallUser(null);
    } catch (err) {
      alert(err.message || 'Failed to logout');
    }
  };

  const handleAddPinSubmit = async (title, imageUrl) => {
    const newPin = await api.createPin(title, imageUrl);
    // Add to state immediately
    setPins(prev => [newPin, ...prev]);
  };

  const handleDeletePinSubmit = async (pinId) => {
    await api.deletePin(pinId);
    setPins(prev => prev.filter(p => p.id !== pinId));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: '#0a0a0f' }}>
        <Loader />
      </div>
    );
  }

  return (
    <div>
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        onViewChange={handleViewChange}
        onOpenAddPin={() => setIsAddPinOpen(true)}
        onLoginMock={handleLoginMock}
        onLogout={handleLogout}
      />

      <main className="main-container">
        {/* Wall specific header banner */}
        {activeView === 'my-pins' && currentUser && (
          <div className="wall-banner">
            <img src={currentUser.avatarUrl} alt={currentUser.displayName} className="wall-avatar" />
            <h1 className="wall-title">{currentUser.displayName}'s Wall</h1>
            <p className="wall-subtitle">@{currentUser.username}</p>
            <span className="wall-count">{pins.length} Pin{pins.length === 1 ? '' : 's'} linked</span>
          </div>
        )}

        {activeView === 'user-wall' && wallUser && (
          <div className="wall-banner">
            <img src={wallUser.avatarUrl} alt={wallUser.username} className="wall-avatar" />
            <h1 className="wall-title">@{wallUser.username}'s Wall</h1>
            <span className="wall-count">{pins.length} Pin{pins.length === 1 ? '' : 's'} linked</span>
          </div>
        )}

        {pinsLoading ? (
          <Loader />
        ) : (
          <PinGrid
            pins={pins}
            currentUser={currentUser}
            onDelete={handleDeletePinSubmit}
            onUserClick={handleUserClick}
          />
        )}
      </main>

      <AddPinModal
        isOpen={isAddPinOpen}
        onClose={() => setIsAddPinOpen(false)}
        onSubmit={handleAddPinSubmit}
      />
    </div>
  );
}
