import { NavLink, useNavigate } from 'react-router-dom';

function Navbar({ isAdmin, onLogout }) {
  const navigate = useNavigate();

  function handleLogoutClick() {
    onLogout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">CampusPay</div>
      <div className="navbar-links">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Dashboard</NavLink>
        <NavLink to="/fund" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Fund</NavLink>
        <NavLink to="/transfer" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Transfer</NavLink>
        <NavLink to="/airtime" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Airtime</NavLink>
        <NavLink to="/transactions" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>History</NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Profile</NavLink>
        {isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Admin</NavLink>
        )}
        <button className="logout-btn" onClick={handleLogoutClick}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;