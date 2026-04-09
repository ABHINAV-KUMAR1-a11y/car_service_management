import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import Header from '../../components/Header';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password
      });
      
      const { access_token, role, user_id } = res.data;
      
      if (role !== 'admin') {
        setError('Unauthorized: These credentials do not belong to an administrator.');
        setLoading(false);
        return;
      }
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);
      localStorage.setItem('user_id', user_id);
      
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <Header />
      <div className="auth-container">
        <div className="auth-box border-top-admin" style={{borderTop: '4px solid var(--danger)'}}>
          <div className="text-center mb-6">
            <ShieldCheck className="text-danger mb-2" size={48} style={{margin:'0 auto'}} />
            <h1 className="text-2xl">Admin Portal</h1>
            <p className="text-muted text-sm">Authorized personnel only</p>
          </div>

          {error && (
            <div className="p-3 mb-4 text-sm rounded badge-danger" style={{padding: '0.75rem', marginBottom: '1rem', borderRadius: '4px'}}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input 
                type="email" 
                className="form-control" 
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="admin@autocare.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-control" 
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="btn btn-danger w-full mt-4" disabled={loading}>
              {loading ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>

          <Link to="/login" className="flex items-center justify-center gap-2 mt-6 text-sm text-muted hover:text-primary">
            <ArrowLeft size={16} /> Back to Customer Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
