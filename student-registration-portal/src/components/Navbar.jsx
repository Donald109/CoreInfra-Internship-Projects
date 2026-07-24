import { NavLink, useNavigate } from 'react-router-dom';

function Navbar({ onLogout }) {
  const navigate = useNavigate();

  function handleLogoutClick() {
    onLogout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">CoreInfra Student Portal</div>
      <div className="navbar-links">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Dashboard
        </NavLink>
        <NavLink to="/register" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Register
        </NavLink>
        <NavLink to="/students" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Students
        </NavLink>
        <button className="logout-btn" onClick={handleLogoutClick}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;