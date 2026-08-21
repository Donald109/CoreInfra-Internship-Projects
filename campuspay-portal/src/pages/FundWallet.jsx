import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function FundWallet({ token, isAdmin, onLogout }) {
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
        `${API_URL}/wallet/fund`,
        { amount: parseFloat(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(`Wallet funded! New balance: ₦${response.data.balance.toLocaleString()}`);
      setAmount('');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fund wallet.');
    }
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="form-page">
          <h2>Fund Wallet</h2>
          <p className="muted-text">This is a simulated top-up — no real money is involved.</p>

          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}

          <form onSubmit={handleSubmit}>
            <input
              type="number"
              placeholder="Amount (₦)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
            />
            <button type="submit">Fund Wallet</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default FundWallet;