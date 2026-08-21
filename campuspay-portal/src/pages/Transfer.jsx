import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function Transfer({ token, isAdmin, onLogout }) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(
        `${API_URL}/wallet/transfer`,
        { recipientEmail, amount: parseFloat(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(response.data.message);
      setRecipientEmail('');
      setAmount('');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Transfer failed.');
    }
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="form-page">
          <h2>Transfer Funds</h2>

          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Recipient's Email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
            />
            <input
              type="number"
              placeholder="Amount (₦)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
            />
            <button type="submit">Send Money</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Transfer;