import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import FundWallet from './pages/FundWallet.jsx';
import Transfer from './pages/Transfer.jsx';
import Airtime from './pages/Airtime.jsx';
import Transactions from './pages/Transactions.jsx';
import Profile from './pages/Profile.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  const [token, setToken] = useState(null);
  const [userName, setUserName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  function handleLogin(newToken, name, admin) {
    setToken(newToken);
    setUserName(name);
    setIsAdmin(admin);
  }

  function handleLogout() {
    setToken(null);
    setUserName('');
    setIsAdmin(false);
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={
          <ProtectedRoute token={token}>
            <Dashboard token={token} userName={userName} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/fund" element={
          <ProtectedRoute token={token}>
            <FundWallet token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/transfer" element={
          <ProtectedRoute token={token}>
            <Transfer token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/airtime" element={
          <ProtectedRoute token={token}>
            <Airtime token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/transactions" element={
          <ProtectedRoute token={token}>
            <Transactions token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute token={token}>
            <Profile token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute token={token}>
            <AdminPanel token={token} isAdmin={isAdmin} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;