import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function RegisterStudent({ token, onLogout }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');
  const [level, setLevel] = useState('100');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (name.trim() === '' || email.trim() === '') {
      setError('Name and email are required.');
      return;
    }

    try {
      await axios.post(
        `${API_URL}/students`,
        { name, email, phone, course, level },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate('/students');
    } catch (err) {
      setError('Failed to register student. Email may already be in use.');
    }
  }

  return (
    <>
      <Navbar onLogout={onLogout} />
      <div className="page-content">
        <div className="register-page">
          <h2>Register a Student</h2>

          {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="tel"
              placeholder="Phone Number (e.g. +2349013736076)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <input
              type="text"
              placeholder="Course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            />

            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="100">100 Level</option>
              <option value="200">200 Level</option>
              <option value="300">300 Level</option>
              <option value="400">400 Level</option>
            </select>

            <button type="submit">Register Student</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default RegisterStudent;