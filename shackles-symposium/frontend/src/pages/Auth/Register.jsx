import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useAriaAnnouncer } from '../../components/common/AriaAnnouncer';
import Loader from '../../components/common/Loader';
import '../../styles/Register.css';
import general from '../../assets/images/299_qr.webp';
import workshop from '../../assets/images/199_qr.webp';
import both from '../../assets/images/449_qr.webp';
import dummy from '../../assets/images/ph.webp';
import ScrollToTop from '../../components/common/ScrollToTop';

const Register = () => {
  // eslint-disable-next-line no-unused-vars
  const navigate = useNavigate();
  const { register } = useAuth();
  const { announce, Announcer } = useAriaAnnouncer();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    // Personal Details
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    college: '',
    department: '',
    year: '',
    collegeLocation: '',
    password: '',
    confirmPassword: '',
    // Registration Type
    registrationType: '', // 'general', 'workshop', 'both'
    // Accommodation
    needsAccommodation: false,
    accommodationCheckIn: '',
    accommodationCheckOut: '',
    accommodationGender: '',
    // Payment
    paymentScreenshot: null,
    transactionId: '',
    // Agreement
    termsAccepted: false
  });

  // Check for accommodation data from session storage
  useEffect(() => {
    const accommodationData = sessionStorage.getItem('accommodationData');
    if (accommodationData) {
      try {
        const parsedData = JSON.parse(accommodationData);
        setFormData(prev => ({
          ...prev,
          needsAccommodation: parsedData.needsAccommodation || false,
          accommodationCheckIn: parsedData.checkInDate || '',
          accommodationCheckOut: parsedData.checkOutDate || '',
          accommodationGender: parsedData.gender || ''
        }));
        // Clear session storage after using it
        sessionStorage.removeItem('accommodationData');
      } catch (error) {
        console.error('Error parsing accommodation data:', error);
      }
    }
  }, []);

  // Payment QR codes - use imported image assets so the bundler resolves URLs correctly
  const qrCodes = {
    general,  // 299_qr.webp (₹299)
    workshop, // 199_qr.webp (₹199)
    both,     // 499_qr.webp (₹499)
    dummy     // ph.webp (placeholder)
  };
  
  // Fallback placeholder (base64 encoded simple image)
  const fallbackQR = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzFhMWExYSIvPjx0ZXh0IHg9IjUwJSIgeT0iNDUlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlFSIENvZGU8L3RleHQ+PHRleHQgeD0iNTAlIiB5PSI1NSUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiIgZmlsbD0iI2FhYSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+UGxhY2Vob2xkZXI8L3RleHQ+PC9zdmc+';

  // Validation functions
  const validateName = (name) => {
    // Only letters, spaces, and basic punctuation
    const nameRegex = /^[a-zA-Z\s.'-]+$/;
    return nameRegex.test(name);
  };

  const validateCollegeDept = (text) => {
    // Only letters and spaces (no numbers)
    const textRegex = /^[a-zA-Z\s]+$/;
    return textRegex.test(text);
  };

  const validatePhone = (phone) => {
    // Only digits, exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    // Email validation - only @ and . allowed as special characters
    const emailRegex = /^[a-zA-Z0-9]+@[a-zA-Z0-9]+\.[a-zA-Z]+$/;
    return emailRegex.test(email);
  };

  const validateTransactionId = (id) => {
    // Alphanumeric and basic special characters
    const idRegex = /^[a-zA-Z0-9\-_]+$/;
    return idRegex.test(id);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Real-time validation and filtering
    let filteredValue = value;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
      setError('');
      return;
    }

    // Apply filters based on field name
    switch(name) {
      case 'firstName':
      case 'lastName':
        // Only allow letters, spaces, and basic punctuation
        filteredValue = value.replace(/[^a-zA-Z\s.'-]/g, '');
        break;
      
      case 'phone':
        // Only allow digits, max 10
        filteredValue = value.replace(/\D/g, '').slice(0, 10);
        break;
      
      case 'email':
        // Only allow letters, numbers, @, and .
        filteredValue = value.replace(/[^a-zA-Z0-9@.]/g, '');
        break;
      
      case 'college':
      case 'department':
        // Only allow letters and spaces (no numbers or special characters)
        filteredValue = value.replace(/[^a-zA-Z\s]/g, '');
        break;
      
      case 'collegeLocation':
        // Allow letters, numbers, spaces, and basic punctuation
        filteredValue = value.replace(/[^a-zA-Z0-9\s.,'()-]/g, '');
        break;
      
      case 'transactionId':
        // Only allow alphanumeric, hyphens, and underscores
        filteredValue = value.replace(/[^a-zA-Z0-9\-_]/g, '');
        break;
      
      default:
        filteredValue = value;
    }

    setFormData(prev => ({
      ...prev,
      [name]: filteredValue
    }));
    setError('');
  };

  const handleRegistrationTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      registrationType: type
    }));
    setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('File size should not exceed 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }
      setFormData(prev => ({ ...prev, paymentScreenshot: file }));
      setError('');
    }
  };

  const getAmount = () => {
    let baseAmount = 0;
    switch (formData.registrationType) {
      case 'general':
        baseAmount = 299;
        break;
      case 'workshop':
        baseAmount = 199;
        break;
      case 'both':
        baseAmount = 449;
        break;
      default:
        baseAmount = 0;
    }
    
    // Add accommodation fee if needed
    const accommodationFee = formData.needsAccommodation ? 300 : 0;
    return baseAmount + accommodationFee;
  };

  const getQRCode = () => {
    if (!formData.registrationType) {
      return qrCodes.dummy;
    }
    return qrCodes[formData.registrationType] || qrCodes.dummy;
  };

  const validateStep1 = () => {
    // Check if all required fields are filled
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.phone || !formData.college || !formData.department || 
        !formData.year || !formData.collegeLocation) {
      setError('Please fill in all personal details');
      return false;
    }
    
    // Validate first name
    if (!validateName(formData.firstName)) {
      setError('First name should only contain letters, spaces, and basic punctuation');
      return false;
    }
    if (formData.firstName.length < 2) {
      setError('First name must be at least 2 characters long');
      return false;
    }
    
    // Validate last name
    if (!validateName(formData.lastName)) {
      setError('Last name should only contain letters, spaces, and basic punctuation');
      return false;
    }
    if (formData.lastName.length < 1) {
      setError('Last name must be at least 1 character long');
      return false;
    }
    
    // Validate email
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address (only letters, numbers, @, and . allowed)');
      return false;
    }
    
    // Validate phone
    if (!validatePhone(formData.phone)) {
      setError('Please enter a valid 10-digit phone number');
      return false;
    }
    if (!/^[6-9]/.test(formData.phone)) {
      setError('Phone number must start with 6, 7, 8, or 9');
      return false;
    }
    
    // Validate college name
    if (!validateCollegeDept(formData.college)) {
      setError('College name should only contain letters and spaces (no numbers)');
      return false;
    }
    if (formData.college.length < 3) {
      setError('College name must be at least 3 characters long');
      return false;
    }
    
    // Validate department
    if (!validateCollegeDept(formData.department)) {
      setError('Department name should only contain letters and spaces (no numbers)');
      return false;
    }
    if (formData.department.length < 2) {
      setError('Department name must be at least 2 characters long');
      return false;
    }
    
    // Validate password
    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    
    return true;
  };

  const validateStep2 = () => {
    if (!formData.registrationType) {
      setError('Please select a registration type');
      return false;
    }
    if (!formData.transactionId) {
      setError('Please enter transaction ID');
      return false;
    }
    if (!validateTransactionId(formData.transactionId)) {
      setError('Transaction ID should only contain letters, numbers, hyphens, and underscores');
      return false;
    }
    if (formData.transactionId.length < 4) {
      setError('Transaction ID must be at least 4 characters long');
      return false;
    }
    if (!formData.paymentScreenshot) {
      setError('Please upload payment screenshot');
      return false;
    }
    if (!formData.termsAccepted) {
      setError('Please accept the terms and conditions');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setError('');
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setLoading(true);
    setError('');

    try {
      // Create FormData for file upload
      const submitData = new FormData();
      
      // Combine first and last name
      submitData.append('name', `${formData.firstName} ${formData.lastName}`);
      submitData.append('email', formData.email);
      submitData.append('phone', formData.phone);
      submitData.append('college', formData.college);
      submitData.append('department', formData.department);
      submitData.append('year', formData.year);
      submitData.append('collegeLocation', formData.collegeLocation);
      submitData.append('password', formData.password);
      submitData.append('registrationType', formData.registrationType);
      submitData.append('amount', getAmount());
      submitData.append('transactionId', formData.transactionId);
      submitData.append('termsAccepted', formData.termsAccepted);
      
      if (formData.paymentScreenshot) {
        submitData.append('paymentScreenshot', formData.paymentScreenshot);
      }

      await register(submitData);
      setSubmitted(true);
      announce('Registration submitted successfully! You will receive a confirmation email after verification.', 'polite');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      announce(`Registration error: ${errorMessage}`, 'assertive');
    } finally {
      setLoading(false);
    }
  };

  // Success screen after submission
  if (submitted) {
    return (
      <div className="register-page">
        <div className="register-container">
          <div className="register-card success-card">
            <div className="success-icon">✓</div>
            <h1 className="success-title">Registration Submitted!</h1>
            <p className="success-message">
              Your response has been submitted successfully. You will be notified through your registered email ID after verification.
            </p>
            <div className="success-details">
              <p><strong>Email:</strong> {formData.email}</p>
              <p><strong>Registration Type:</strong> {formData.registrationType.charAt(0).toUpperCase() + formData.registrationType.slice(1)}</p>
              <p><strong>Amount:</strong> ₹{getAmount()}</p>
            </div>
            <Link to="/login" className="back-home-btn">
              Go to Login →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page">
      <Announcer />
      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <div className="symbol-decoration">◈</div>
            <h1 className="register-title">Join SHACKLES 25-26</h1>
            <p className="register-subtitle">National Level Technical Symposium</p>
            
            <div className="progress-bar">
              <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
                <div className="step-number">1</div>
                <div className="step-label">Personal Details</div>
              </div>
              <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
              <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
                <div className="step-number">2</div>
                <div className="step-label">Payment</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="register-form">
            {/* Step 1: Personal Details */}
            {step === 1 && (
              <div className="form-step">
                <h2 className="step-title">■ Personal Details</h2>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName" className="form-label">First Name</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Enter your first name"
                      className="form-input"
                      maxLength="50"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="lastName" className="form-label">Last Name</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Enter your last name"
                      className="form-input"
                      maxLength="50"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className="form-input"
                    required
                    aria-required="true"
                    aria-describedby="email-hint"
                  />
                  <span id="email-hint" className="sr-only">Enter a valid email address for registration confirmation</span>
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">Mobile Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className="form-input"
                    maxLength="10"
                    required
                    aria-required="true"
                    aria-describedby="phone-hint"
                  />
                  <span id="phone-hint" className="sr-only">Enter your 10-digit mobile number</span>
                </div>

                <div className="form-group">
                  <label htmlFor="college" className="form-label">College Name</label>
                  <input
                    type="text"
                    id="college"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Your college/institution name"
                    className="form-input"
                    maxLength="150"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="collegeLocation" className="form-label">Location of College</label>
                  <input
                    type="text"
                    id="collegeLocation"
                    name="collegeLocation"
                    value={formData.collegeLocation}
                    onChange={handleChange}
                    placeholder="City, State"
                    className="form-input"
                    maxLength="100"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="department" className="form-label">Department</label>
                    <input
                      type="text"
                      id="department"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="e.g., Mechanical Engineering"
                      className="form-input"
                      maxLength="100"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="year" className="form-label">Year of Study</label>
                    <select
                      id="year"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="form-input"
                      required
                    >
                      <option value="">Select Year</option>
                      <option value="1">First Year</option>
                      <option value="2">Second Year</option>
                      <option value="3">Third Year</option>
                      <option value="4">Fourth Year</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="password" className="form-label">Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter password (min 6 characters)"
                        className="form-input"
                        required
                        aria-required="true"
                        aria-describedby="password-hint"
                      />
                      <span id="password-hint" className="sr-only">Password must be at least 6 characters long</span>
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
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

                  <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label">Re-enter Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Re-enter password"
                        className="form-input"
                        required
                        aria-required="true"
                        aria-describedby="confirm-password-hint"
                      />
                      <span id="confirm-password-hint" className="sr-only">Re-enter your password to confirm</span>
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? (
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
                </div>
              </div>
            )}

            {/* Step 2: Payment Section */}
            {step === 2 && (
              <div className="form-step">
                <h2 className="step-title">○ Registration & Payment</h2>
                
                <div className="registration-type-section">
                  <h3 className="section-title">Select Registration Type</h3>
                  <div className="registration-buttons">
                    <button
                      type="button"
                      className={`registration-btn ${formData.registrationType === 'general' ? 'active' : ''}`}
                      onClick={() => handleRegistrationTypeChange('general')}
                    >
                      <span className="btn-icon">■</span>
                      <span className="btn-text">General Registration</span>
                      <span className="btn-price">₹299</span>
                    </button>

                    <button
                      type="button"
                      className={`registration-btn ${formData.registrationType === 'workshop' ? 'active' : ''}`}
                      onClick={() => handleRegistrationTypeChange('workshop')}
                    >
                      <span className="btn-icon">○</span>
                      <span className="btn-text">Workshop Only</span>
                      <span className="btn-price">₹199</span>
                    </button>

                    <button
                      type="button"
                      className={`registration-btn ${formData.registrationType === 'both' ? 'active' : ''}`}
                      onClick={() => handleRegistrationTypeChange('both')}
                    >
                      <span className="btn-icon">◈</span>
                      <span className="btn-text">Both (General + Workshop)</span>
                      <span className="btn-price">₹449</span>
                    </button>
                  </div>

                  {formData.registrationType && (
                    <div className="amount-display">
                      <span className="amount-label">Total Amount:</span>
                      <span className="amount-value">₹{getAmount()}</span>
                    </div>
                  )}
                </div>

                <div className="qr-section">
                  <h3 className="section-title">Payment QR Code</h3>
                  <div className="qr-container">
                    <img 
                      src={getQRCode()} 
                      alt="Payment QR Code" 
                      className="qr-image"
                      onError={(e) => {
                        e.target.onerror = null; // Prevent infinite loop
                        e.target.src = fallbackQR;
                      }}
                    />
                    {!formData.registrationType && (
                      <p className="qr-hint">Select a registration type to view QR code</p>
                    )}
                    {formData.registrationType && (
                      <p className="qr-info">Scan this QR code to pay ₹{getAmount()}</p>
                    )}
                  </div>
                </div>

                <div className="payment-details-section">
                  <h3 className="section-title">Payment Details</h3>
                  
                  <div className="form-group">
                    <label htmlFor="transactionId" className="form-label">Transaction ID / Reference Number</label>
                    <input
                      type="text"
                      id="transactionId"
                      name="transactionId"
                      value={formData.transactionId}
                      onChange={handleChange}
                      placeholder="Enter transaction/reference ID"
                      className="form-input"
                      maxLength="50"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="paymentScreenshot" className="form-label">Upload Payment Screenshot</label>
                    <input
                      type="file"
                      id="paymentScreenshot"
                      name="paymentScreenshot"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="file-input"
                      required
                    />
                    {formData.paymentScreenshot && (
                      <div className="file-preview">
                        ✓ {formData.paymentScreenshot.name}
                      </div>
                    )}
                    <p className="input-hint">Max size: 5MB | Formats: JPG, PNG, JPEG</p>
                  </div>
                </div>

                <div className="terms-section">
                  <label className="terms-checkbox">
                    <input
                      type="checkbox"
                      name="termsAccepted"
                      checked={formData.termsAccepted}
                      onChange={handleChange}
                      required
                    />
                    <span className="checkbox-text">
                      I agree to the <Link to="/terms-and-conditions" target="_blank">terms and conditions</Link> and confirm that all information provided is accurate
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="form-actions">
              {step > 1 && (
                <button type="button" onClick={handleBack} className="back-btn">
                  ← Back
                </button>
              )}
              
              {step < 2 ? (
                <button type="button" onClick={handleNext} className="next-btn">
                  Continue to Payment →
                </button>
              ) : (
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader inline={true} size="small" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Registration</span>
                      <span className="btn-symbol">◈</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          <div className="register-footer">
            <p className="footer-text">
              Already have an account?{' '}
              <Link to="/login" className="login-link">Login here</Link>
            </p>
          </div>
        </div>
      </div>
      
      <ScrollToTop theme="default" />
    </div>
  );
};

export default Register;
