import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function Dashboard({ token, userName, isAdmin, onLogout }) {
  const [balance, setBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [balanceRes, txRes] = await Promise.all([
        axios.get(`${API_URL}/wallet/balance`, config),
        axios.get(`${API_URL}/wallet/transactions`, config),
      ]);

      setBalance(balanceRes.data.balance);
      setRecentTransactions(txRes.data.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="dashboard-page">
          <h2>Welcome, {userName}</h2>

          <div className="balance-card">
            <p className="balance-label">Wallet Balance</p>
            <p className="balance-amount">{loading ? '...' : `₦${balance.toLocaleString()}`}</p>
          </div>

          <div className="quick-actions">
            <Link to="/fund" className="action-btn">Fund Wallet</Link>
            <Link to="/transfer" className="action-btn">Transfer</Link>
            <Link to="/airtime" className="action-btn">Buy Airtime</Link>
          </div>

          <h3>Recent Transactions</h3>
          {recentTransactions.length === 0 ? (
            <p className="muted-text">No transactions yet.</p>
          ) : (
            <ul className="transaction-list">
              {recentTransactions.map((tx) => (
                <li key={tx.id} className="transaction-item">
                  <span className="tx-type">{tx.type.replace('_', ' ')}</span>
                  <span className={tx.type.includes('out') || tx.type === 'airtime' ? 'tx-amount negative' : 'tx-amount positive'}>
                    {tx.type.includes('out') || tx.type === 'airtime' ? '-' : '+'}₦{tx.amount.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;