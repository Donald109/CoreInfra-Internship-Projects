import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

function Dashboard() {
  return (
    <>
      <Navbar />
      <div className="page-content">
        <div className="dashboard-page">
          <h2>Dashboard</h2>
          <p>Welcome back! What would you like to do?</p>

          <div className="dashboard-links">
            <Link to="/register">Register a New Student</Link>
            <Link to="/students">View Student List</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;