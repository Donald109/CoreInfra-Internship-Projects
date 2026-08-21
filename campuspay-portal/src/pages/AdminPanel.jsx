import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function AdminPanel({ token, isAdmin, onLogout }) {
  const [users, setUsers] = useState([]);
  const [view, setView] = useState('users');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchTransactions() {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/admin/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(response.data);
    } catch (err) {
      console.error('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }

  async function toggleSuspend(userId, currentlySuspended) {
    try {
      await axios.put(
        `${API_URL}/admin/suspend/${userId}`,
        { suspend: !currentlySuspended },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchUsers();
    } catch (err) {
      console.error('Failed to update suspension status.');
    }
  }

  function switchView(newView) {
    setView(newView);
    if (newView === 'transactions' && transactions.length === 0) {
      fetchTransactions();
    }
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="student-list-page">
          <h2>Admin Portal</h2>

          <div className="admin-tabs">
            <button
              className={view === 'users' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => switchView('users')}
            >
              Users
            </button>
            <button
              className={view === 'transactions' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => switchView('transactions')}
            >
              Transactions
            </button>
          </div>

          {loading && <p>Loading...</p>}

          {!loading && view === 'users' && (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>₦{u.walletBalance.toLocaleString()}</td>
                    <td>{u.isSuspended ? 'Suspended' : 'Active'}</td>
                    <td>
                      <button className="pagination-btn" onClick={() => toggleSuspend(u.id, u.isSuspended)}>
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && view === 'transactions' && (
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.user.name}</td>
                    <td>{tx.type.replace('_', ' ')}</td>
                    <td>₦{tx.amount.toLocaleString()}</td>
                    <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

export default AdminPanel;