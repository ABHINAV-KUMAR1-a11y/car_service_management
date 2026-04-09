import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, UserPlus, LogIn } from 'lucide-react';

const Header = () => {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <header className="top-header no-print">
      <div className="flex items-center gap-4">
        {/* Can add search or breadcrumbs here if needed */}
      </div>
      
      <div className="flex items-center gap-3">
        {!isAuthenticated ? (
          <>
            <Link to="/login" className="btn btn-secondary">
              <LogIn size={18} /> Sign In
            </Link>
            <Link to="/login" className="btn btn-primary" onClick={() => localStorage.setItem('isSignup', 'true')}>
              <UserPlus size={18} /> Sign Up
            </Link>
          </>
        ) : (
          <>
            <button onClick={handleLogout} className="btn btn-secondary text-danger">
              <LogOut size={18} /> Logout
            </button>
            <Link to="/login" className="btn btn-primary" onClick={() => {
                localStorage.removeItem('token');
                localStorage.setItem('isSignup', 'true');
            }}>
              <UserPlus size={18} /> Create New Account
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
