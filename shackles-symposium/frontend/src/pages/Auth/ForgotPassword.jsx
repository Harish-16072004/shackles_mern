import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import '../../styles/ForgotPassword.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      
      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Failed to send reset link. Please try again.');
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setError(
        err.response?.data?.message || 
        'Failed to send reset link. Please check your email and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-container">
        <div className="forgot-password-card">
          {!success ? (
            <>
              <div className="forgot-password-header">
                <div className="symbol-decoration">△</div>
                <h1 className="forgot-password-title">Forgot Password?</h1>
                <p className="forgot-password-subtitle">
                  Enter your email and we&apos;ll send you a link to reset your password
                </p>
              </div>

              {error && (
                <div className="error-message">
                  <span className="error-icon">⚠</span>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="forgot-password-form" noValidate>
                <div className="form-group">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="form-input"
                    disabled={loading}
                    required
                    aria-required="true"
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby="email-hint"
                  />
                  <span id="email-hint" className="sr-only">Enter your registered email address to receive a password reset link</span>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              <div className="forgot-password-footer">
                <Link to="/login" className="back-link">
                  ← Back to Login
                </Link>
              </div>
            </>
          ) : (
            <div className="success-content">
              <div className="success-icon">✓</div>
              <h2 className="success-title">Check Your Email</h2>
              <p className="success-message">
                We&apos;ve sent a password reset link to <strong>{email}</strong>
              </p>
              <p className="success-note">
                Didn&apos;t receive the email? Check your spam folder or{' '}
                <button onClick={() => setSuccess(false)} className="retry-link">
                  try again
                </button>
              </p>
              <Link to="/login" className="back-btn">
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
