import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import api from '../services/api';
import Header from '../components/Header';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (localStorage.getItem('isSignup') === 'true') {
      setIsLogin(false);
      localStorage.removeItem('isSignup');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        setLoading(true);
        const res = await api.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        
        const { access_token, role, user_id } = res.data;

        if (role === 'admin') {
          setError('This login is for customers only. Admin? Please use the Admin Portal below.');
          setLoading(false);
          return;
        }
        
        localStorage.setItem('token', access_token);
        localStorage.setItem('role', role);
        localStorage.setItem('user_id', user_id);
        
        navigate('/customer/dashboard');
      } else {
        // Register new User
        setLoading(true);
        const userRes = await api.post('/users/', { 
          full_name: formData.email.split('@')[0],
          email: formData.email,
          password: formData.password,
          role: "customer"
        });
        
        // Create Customer record
        await api.post('/customers/', {
          user_id: userRes.data.id,
          phone: "0000000000",
          address: "Please update your address"
        });
        
        setIsLogin(true);
        setError('Registration successful! Please login.');
      }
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
        <div className="auth-box">
          <div className="text-center mb-6">
            <Wrench className="text-primary mb-2" size={48} style={{margin:'0 auto'}} />
            <h1 className="text-2xl">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
            <p className="text-muted text-sm">
              {isLogin ? 'Enter your details to access your account' : 'Sign up to manage your service bookings'}
            </p>
          </div>

          {error && (
            <div className={`p-3 mb-4 text-sm rounded ${error.includes('successful') ? 'badge-success' : 'badge-danger'}`} style={{padding: '0.75rem', marginBottom: '1rem', borderRadius: '4px'}}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="name@example.com"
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
            


            <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
            </button>
          </form>

          <div className="text-center mt-6 text-sm">
            <span className="text-muted">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button 
              type="button" 
              className="btn btn-secondary text-sm px-2 py-1"
              style={{background:'none', border:'none', color: 'var(--primary)', padding: 0}}
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </div>

          <div className="text-center mt-4 text-sm border-t pt-4" style={{borderColor: 'var(--border-color)', borderTopStyle: 'solid', borderWidth: '1px'}}>
            <span className="text-muted">Staff or Management? </span>
            <Link to="/admin/login" className="font-semibold text-danger hover:underline">
              Go to Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
