import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function Profile({ token, isAdmin, onLogout }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    try {
      await axios.put(
        `${API_URL}/profile`,
        { name: name || undefined, email: email || undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError(err.response?.data?.error || 'Update failed.');
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    try {
      await axios.put(
        `${API_URL}/profile/password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPasswordSuccess('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordError(err.response?.data?.error || 'Password change failed.');
    }
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="form-page">
          <h2>Edit Profile</h2>

          {profileError && <p className="error-text">{profileError}</p>}
          {profileSuccess && <p className="success-text">{profileSuccess}</p>}

          <form onSubmit={handleProfileSubmit}>
            <input type="text" placeholder="New Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="email" placeholder="New Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit">Update Profile</button>
          </form>

          <h2 style={{ marginTop: '30px' }}>Change Password</h2>

          {passwordError && <p className="error-text">{passwordError}</p>}
          {passwordSuccess && <p className="success-text">{passwordSuccess}</p>}

          <form onSubmit={handlePasswordSubmit}>
            <input type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <button type="submit">Change Password</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Profile;