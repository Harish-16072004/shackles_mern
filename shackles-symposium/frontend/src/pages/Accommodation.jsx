import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Accommodation.css';

const Accommodation = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    checkInDate: '',
    checkOutDate: '',
    gender: '',
    agreedToRules: false
  });

  const handleDateChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGenderChange = (e) => {
    setFormData({
      ...formData,
      gender: e.target.value
    });
  };

  const handleCheckboxChange = (e) => {
    setFormData({
      ...formData,
      agreedToRules: e.target.checked
    });
  };

  const handleRegister = () => {
    if (!formData.checkInDate || !formData.checkOutDate || !formData.gender) {
      alert('Please fill all the fields');
      return;
    }

    if (!formData.agreedToRules) {
      alert('Please accept the accommodation rules');
      return;
    }

    // Store accommodation data in session storage to pass to registration
    sessionStorage.setItem('accommodationData', JSON.stringify({
      needsAccommodation: true,
      checkInDate: formData.checkInDate,
      checkOutDate: formData.checkOutDate,
      gender: formData.gender
    }));

    // Navigate to registration page
    navigate('/register');
  };

  return (
    <div className="accommodation">
      <section className="accommodation-hero">
        <h1 className="accommodation-title">ACCOMMODATION</h1>
      </section>

      <section className="accommodation-rules-section">
        <div className="rules-container">
          <h2 className="rules-heading">RULES</h2>
          
          <div className="rules-list">
            <div className="rule-item">
              <span className="rule-number">1.</span>
              <p className="rule-text">
                ALL ACCOMMODATION REQUESTS MUST BE MADE AT THE TIME OF GENERAL REGISTRATION.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">2.</span>
              <p className="rule-text">
                PARTICIPANTS ARE REQUIRED TO COMPLETE THE ONLINE REGISTRATION FORM TO AVAIL ACCOMMODATION FACILITIES.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">3.</span>
              <p className="rule-text">
                ROOMS WILL BE ASSIGNED BY THE HOSPITALITY TEAM BASED ON AVAILABILITY.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">4.</span>
              <p className="rule-text">
                PARTICIPANTS ARE RESPONSIBLE FOR THE SAFETY OF THEIR PERSONAL BELONGINGS THROUGHOUT THEIR STAY.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">5.</span>
              <p className="rule-text">
                ACCOMMODATION WILL BE PROVIDED STRICTLY FOR THE NIGHTS OF OCTOBER 28 AND 29 ONLY. NO EXTENSIONS WILL BE PERMITTED.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">6.</span>
              <p className="rule-text">
                PARTICIPANTS ATTENDING WORKSHOPS SCHEDULED ON OCTOBER 29 WILL BE ELIGIBLE FOR ACCOMMODATION ON THAT DATE.
              </p>
            </div>

            <div className="rule-item">
              <span className="rule-number">7.</span>
              <p className="rule-text">
                HOSTEL RULES AND TIMINGS MUST BE FOLLOWED WITHOUT EXCEPTION.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="accommodation-form-section">
        <div className="form-container">
          <div className="date-selection">
            <button 
              className={`date-btn ${formData.checkInDate === '2025-10-28' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, checkInDate: '2025-10-28' })}
            >
              OCT 28
            </button>
            <button 
              className={`date-btn ${formData.checkOutDate === '2025-10-29' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, checkOutDate: '2025-10-29' })}
            >
              OCT 29
            </button>
          </div>

          <div className="gender-selection">
            <select 
              className="gender-select"
              value={formData.gender}
              onChange={handleGenderChange}
            >
              <option value="">SELECT GENDER</option>
              <option value="male">MALE</option>
              <option value="female">FEMALE</option>
            </select>
          </div>

          <div className="rules-checkbox">
            <input 
              type="checkbox" 
              id="agreeRules"
              checked={formData.agreedToRules}
              onChange={handleCheckboxChange}
            />
            <label htmlFor="agreeRules">
              I have read all the rules mentioned above
            </label>
          </div>

          <button 
            className="register-btn"
            onClick={handleRegister}
            disabled={!formData.agreedToRules || !formData.checkInDate || !formData.checkOutDate || !formData.gender}
          >
            REGISTER
          </button>
        </div>
      </section>
    </div>
  );
};

export default Accommodation;
