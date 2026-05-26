const API_BASE = '/api';

async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Authentication
  async getMe() {
    return request('/auth/me');
  },

  async loginMock(username, displayName, avatarUrl) {
    return request('/auth/mock', {
      method: 'POST',
      body: JSON.stringify({ username, displayName, avatarUrl }),
    });
  },

  async logout() {
    return request('/auth/logout');
  },

  // Pins
  async getPins(ownerId = '') {
    const query = ownerId ? `?ownerId=${encodeURIComponent(ownerId)}` : '';
    return request(`/pins${query}`);
  },

  async createPin(title, imageUrl) {
    return request('/pins', {
      method: 'POST',
      body: JSON.stringify({ title, imageUrl }),
    });
  },

  async deletePin(id) {
    return request(`/pins/${id}`, {
      method: 'DELETE',
    });
  },
};
