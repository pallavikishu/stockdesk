import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, onTabChange }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <span className="navbar-brand">StockDesk</span>
        <div className="navbar-tabs">
          <button
            className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => onTabChange('employees')}
          >
            Employees
          </button>
          <button
            className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => onTabChange('inventory')}
          >
            Inventory
          </button>
        </div>
      </div>
      <div className="navbar-right">
        <span className="role-badge">{user?.role}</span>
        <span className="navbar-user">{user?.username}</span>
        <button className="btn-ghost" onClick={handleLogout}>Log out</button>
      </div>
    </nav>
  );
}
