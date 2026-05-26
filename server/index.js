import express from 'express';
import session from 'express-session';
import passport from 'passport';
import cors from 'cors';
import dotenv from 'dotenv';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { db } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup
const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'pinterest-clone-secret-key-12345',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: false, // set to true in production if using https
    sameSite: 'lax'
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Passport serialization
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  try {
    const user = db.getUserById(id);
    done(null, user || null);
  } catch (err) {
    done(err, null);
  }
});

// Configure GitHub Strategy if keys are available
const hasGitHubKeys = !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
if (hasGitHubKeys) {
  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL || `http://localhost:${PORT}/api/auth/github/callback`
  },
  function(accessToken, refreshToken, profile, done) {
    try {
      const user = db.findOrCreateUser({
        githubId: profile.id,
        username: profile.username || profile.displayName || `github_user_${profile.id}`,
        displayName: profile.displayName || profile.username || `GitHub User ${profile.id}`,
        avatarUrl: profile.photos && profile.photos[0] ? profile.photos[0].value : `https://avatars.githubusercontent.com/u/${profile.id}?v=4`
      });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));
} else {
  console.log('GitHub Client ID/Secret not found in environment variables. Real GitHub Login will be disabled, but Mock Login is active.');
}

// --- AUTH ROUTES ---

// Trigger GitHub login
app.get('/api/auth/github', (req, res, next) => {
  if (!hasGitHubKeys) {
    return res.status(400).json({ error: 'GitHub Authentication not configured. Please use Mock Login.' });
  }
  passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
});

// GitHub callback
app.get('/api/auth/github/callback', (req, res, next) => {
  if (!hasGitHubKeys) {
    return res.redirect('/');
  }
  passport.authenticate('github', { failureRedirect: '/' })(req, res, () => {
    // Redirect to Vite frontend in development, or root in production
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/`);
  });
});

// Mock Login Strategy for development and local testing
app.post('/api/auth/mock', (req, res) => {
  const username = req.body.username || 'GitHubCoder';
  const displayName = req.body.displayName || 'Mock GitHub Developer';
  const avatarUrl = req.body.avatarUrl || 'https://avatars.githubusercontent.com/u/9919?v=4';
  
  try {
    const mockUser = db.findOrCreateUser({
      githubId: `mock_${username.toLowerCase()}`,
      username: username,
      displayName: displayName,
      avatarUrl: avatarUrl
    });

    req.login(mockUser, (err) => {
      if (err) {
        console.error('Error logging in mock user:', err);
        return res.status(500).json({ error: 'Failed to authenticate mock user' });
      }
      return res.json(mockUser);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error during mock login' });
  }
});

// Get current user details
app.get('/api/auth/me', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    res.json({ authenticated: true, user: req.user });
  } else {
    res.json({ authenticated: false });
  }
});

// Log out
app.get('/api/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to log out' });
    }
    res.json({ success: true });
  });
});


// --- PIN ROUTES ---

// GET pins (optionally filtered by ownerId / wall)
app.get('/api/pins', (req, res) => {
  try {
    let pins = db.getPins();
    const ownerId = req.query.ownerId;
    if (ownerId) {
      pins = pins.filter(p => p.ownerId === ownerId);
    }
    // Sort descending by creation date
    pins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(pins);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve pins' });
  }
});

// POST create a pin
app.post('/api/pins', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'You must be logged in to create a pin.' });
  }

  const { title, imageUrl } = req.body;
  if (!imageUrl) {
    return res.status(400).json({ error: 'Image URL is required' });
  }

  try {
    const newPin = db.createPin({
      title: title || 'Untitled Pin',
      imageUrl: imageUrl,
      ownerId: req.user.id,
      ownerUsername: req.user.username,
      ownerAvatar: req.user.avatarUrl
    });
    res.status(201).json(newPin);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save pin' });
  }
});

// DELETE remove a pin
app.delete('/api/pins/:id', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'You must be logged in to delete a pin.' });
  }

  try {
    const pin = db.getPinById(req.params.id);
    if (!pin) {
      return res.status(404).json({ error: 'Pin not found.' });
    }

    if (pin.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You do not own this pin.' });
    }

    const deleted = db.deletePin(req.params.id);
    if (deleted) {
      res.json({ success: true });
    } else {
      res.status(500).json({ error: 'Failed to delete pin.' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting pin.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
