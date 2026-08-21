import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config.js';
import Navbar from '../components/Navbar.jsx';

function Transactions({ token, isAdmin, onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  async function fetchTransactions() {
    try {
      const response = await axios.get(`${API_URL}/wallet/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(response.data);
    } catch (err) {
      console.error('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }

  function formatType(type) {
    const labels = {
      fund: 'Wallet Funded',
      transfer_out: 'Transfer Sent',
      transfer_in: 'Transfer Received',
      airtime: 'Airtime Purchase',
    };
    return labels[type] || type;
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} onLogout={onLogout} />
      <div className="page-content">
        <div className="student-list-page">
          <h2>Transaction History</h2>

          {loading && <p>Loading...</p>}

          {!loading && transactions.length === 0 ? (
            <p className="muted-text">No transactions yet.</p>
          ) : (
            !loading && (
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Network</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{formatType(tx.type)}</td>
                      <td className={tx.type.includes('out') || tx.type === 'airtime' ? 'negative' : 'positive'}>
                        {tx.type.includes('out') || tx.type === 'airtime' ? '-' : '+'}₦{tx.amount.toLocaleString()}
                      </td>
                      <td>{tx.network || '-'}</td>
                      <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
    </>
  );
}

export default Transactions;