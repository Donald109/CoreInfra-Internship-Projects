import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

function RegisterStudent({ onAddStudent }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('');
  const [level, setLevel] = useState('100');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    if (name.trim() === '' || email.trim() === '') {
      alert('Name and email are required.');
      return;
    }

    const newStudent = {
      id: Date.now(),
      name: name,
      email: email,
      course: course,
      level: level,
    };

    onAddStudent(newStudent);
    navigate('/students');
  }

  return (
    <>
      <Navbar />
      <div className="page-content">
        <div className="register-page">
          <h2>Register a Student</h2>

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