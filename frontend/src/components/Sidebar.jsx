import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Car, 
  Wrench, 
  ClipboardList, 
  FileText, 
  CreditCard,
  Building,
  LogOut,
  Users
} from 'lucide-react';

const Sidebar = ({ role }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const customerLinks = [
    { to: '/customer/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/customer/add-vehicle', icon: <Car size={20} />, label: 'My Vehicles' },
    { to: '/customer/book-service', icon: <Wrench size={20} />, label: 'Book Service' },
    { to: '/customer/booking-status', icon: <ClipboardList size={20} />, label: 'Bookings' },
    { to: '/customer/quote', icon: <FileText size={20} />, label: 'Quotes' },
    { to: '/customer/billing', icon: <CreditCard size={20} />, label: 'Billing' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/admin/stations', icon: <Building size={20} />, label: 'Stations' },
    { to: '/admin/bookings', icon: <ClipboardList size={20} />, label: 'Bookings' },
    { to: '/admin/quotes', icon: <FileText size={20} />, label: 'Quotes' },
    { to: '/admin/billing', icon: <CreditCard size={20} />, label: 'Billing' },
  ];

  const links = role === 'admin' ? adminLinks : customerLinks;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="flex items-center gap-2 mb-6 px-2">
          <Wrench className="text-primary" size={28} />
          <h2 className="text-lg" style={{margin:0}}>AutoCare</h2>
        </div>
        
        <nav className="flex-col" style={{flex: 1}}>
          {links.map((link) => (
            <NavLink 
              key={link.to} 
              to={link.to} 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              {link.icon} {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <button onClick={handleLogout} className="btn btn-secondary w-full justify-center">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        {links.slice(0, 4).map((link) => (
          <NavLink 
            key={link.to} 
            to={link.to} 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            {link.icon} <span>{link.label}</span>
          </NavLink>
        ))}
         <button onClick={handleLogout} className="nav-link" style={{background: 'none', border:'none'}}>
            <LogOut size={20} /> <span>Logout</span>
          </button>
      </nav>
    </>
  );
};

export default Sidebar;
