import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import '../../styles/Login.css';
import ScrollToTop from '../../components/common/ScrollToTop';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await login(formData.email, formData.password, formData.rememberMe);
      
      // Redirect based on user role
      if (response.user.role === 'admin' || response.user.role === 'coordinator') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <main id="main-content" className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="symbol-decoration" aria-hidden="true">■</div>
            <h1 className="login-title">Welcome Back</h1>
            <p className="login-subtitle">Login to access your SHACKLES 25-26 account</p>
          </div>

          {error && (
            <div className="error-message" role="alert" aria-live="assertive">
              <span className="error-icon" aria-hidden="true">⚠</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                <span className="label-text">Email Address</span>
                <span className="label-symbol" aria-hidden="true">○</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
                className="form-input"
                disabled={loading}
                required
                aria-required="true"
                aria-invalid={error && !formData.email ? 'true' : 'false'}
                aria-describedby="email-hint"
              />
              <span id="email-hint" className="sr-only">
                Enter your registered email address
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <span className="label-text">Password</span>
                <span className="label-symbol" aria-hidden="true">△</span>
              </label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="form-input"
                  disabled={loading}
                  required
                  aria-required="true"
                  aria-invalid={error && formData.password.length < 6 ? 'true' : 'false'}
                  aria-describedby="password-hint"
                />
                <span id="password-hint" className="sr-only">
                  Password must be at least 6 characters long
                </span>
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={loading}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="checkbox-text">Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader inline={true} size="small" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p className="footer-text">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="register-link">
                Register for SHACKLES 25-26
              </Link>
            </p>
          </div>
        </div>

        <div className="login-decoration" aria-hidden="true">
          <div className="decoration-circle circle-1">○</div>
          <div className="decoration-square square-1">■</div>
          <div className="decoration-triangle triangle-1">△</div>
          <div className="decoration-diamond diamond-1">◈</div>
        </div>
      </main>
      
      <ScrollToTop theme="default" />
    </div>
  );
};

export default Login;
