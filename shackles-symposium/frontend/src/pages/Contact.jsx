import { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO/SEO';
import '../styles/Contact.css';
import ScrollToTop from '../components/common/ScrollToTop';
import api from '../services/api';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [formStatus, setFormStatus] = useState('');
  const [errors, setErrors] = useState({});

  const validateName = (name) => {
    // Only allow letters and spaces
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!name.trim()) {
      return 'Name is required';
    }
    if (!nameRegex.test(name)) {
      return 'Name should only contain letters and spaces';
    }
    if (name.trim().length < 2) {
      return 'Name must be at least 2 characters';
    }
    if (name.trim().length > 100) {
      return 'Name must not exceed 100 characters';
    }
    return '';
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email.trim()) {
      return 'Email is required';
    }
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    if (email.length > 100) {
      return 'Email must not exceed 100 characters';
    }
    return '';
  };

  const validatePhone = (phone) => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');
    
    if (!digitsOnly) {
      return 'Phone number is required';
    }
    if (digitsOnly.length !== 10) {
      return 'Phone number must be exactly 10 digits';
    }
    // Check if phone starts with valid Indian mobile digits (6-9)
    if (!['6', '7', '8', '9'].includes(digitsOnly[0])) {
      return 'Phone number must start with 6, 7, 8, or 9';
    }
    return '';
  };

  const validateSubject = (subject) => {
    if (!subject.trim()) {
      return 'Subject is required';
    }
    if (subject.trim().length < 3) {
      return 'Subject must be at least 3 characters';
    }
    if (subject.trim().length > 200) {
      return 'Subject must not exceed 200 characters';
    }
    return '';
  };

  const validateMessage = (message) => {
    if (!message.trim()) {
      return 'Message is required';
    }
    if (message.trim().length < 10) {
      return 'Message must be at least 10 characters';
    }
    if (message.trim().length > 1000) {
      return 'Message must not exceed 1000 characters';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
    let error = '';

    // Apply field-specific validation and filtering
    if (name === 'name') {
      // Only allow letters and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, '');
      if (newValue.length <= 100) {
        error = validateName(newValue);
      }
    } else if (name === 'phone') {
      // Only allow digits, limit to 10 digits
      newValue = value.replace(/\D/g, '').slice(0, 10);
      error = validatePhone(newValue);
    } else if (name === 'email') {
      // Trim spaces and limit length
      newValue = value.trim().slice(0, 100);
      error = validateEmail(newValue);
    } else if (name === 'subject') {
      // Limit subject length
      newValue = value.slice(0, 200);
      error = validateSubject(newValue);
    } else if (name === 'message') {
      // Limit message length
      newValue = value.slice(0, 1000);
      error = validateMessage(newValue);
    }

    setFormData({
      ...formData,
      [name]: newValue,
    });

    setErrors({
      ...errors,
      [name]: error,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields before submission
    const nameError = validateName(formData.name);
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);
    const subjectError = validateSubject(formData.subject);
    const messageError = validateMessage(formData.message);
    
    // Collect all errors
    const newErrors = {
      name: nameError,
      email: emailError,
      phone: phoneError,
      subject: subjectError,
      message: messageError,
    };
    
    setErrors(newErrors);
    
    // Check if any errors exist
    if (nameError || emailError || phoneError || subjectError || messageError) {
      setFormStatus('error');
      return;
    }
    
    setFormStatus('sending');
    
    try {
      // Send to backend API
      const response = await api.post('/contact', formData);
      
      if (response.data.success) {
        setFormStatus('success');
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
        });
        setErrors({});
        
        // Reset success message after 5 seconds
        setTimeout(() => {
          setFormStatus('');
        }, 5000);
      } else {
        setFormStatus('error');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setFormStatus('error');
    }
  };

  const contactInfo = [
    {
      title: 'General Queries',
      items: [
        {
          label: 'Killivalavan S',
          value: '+91 6382853181',
          link: 'tel:+916382853181',
        },
        {
          label: 'Abirami N',
          value: '+91 6369234314',
          link: 'tel:+916369234314',
        },
      ],
    },
    {
      title: 'Event Queries',
      items: [
        {
          label: 'Sakthivel K',
          value: '+91 9342034079',
          link: 'tel:+919342034079',
        },
        {
          label: 'Prabuvelsundar S R',
          value: '+91 9600463229',
          link: 'tel:+919600463229',
        },
      ],
    },
    {
      title: 'Email',
      items: [
        {
          label: 'Official Email',
          value: 'shackles2k25@gmail.com',
          link: 'mailto:shackles2k25@gmail.com',
        },
      ],
    },
    {
      title: 'Registration Support',
      items: [
        {
          label: 'Harish J',
          value: '+91 7305432775',
          link: 'tel:+917305432775',
        },
      ],
    },
  ];

  return (
    <div className="contact">
      <SEO 
        title="Contact Us - Shackles | ACGCET"
        description="Get in touch with Team Shackles. Contact us for queries, sponsorships, or collaborations. Located at ACGCET, Karaikudi, Tamil Nadu."
        keywords="contact shackles, ACGCET contact, karaikudi, event queries, sponsorship"
        url="https://www.shackles.online/contact"
      />
      <main id="main-content">
        <section className="contact-hero">
          <h1 className="contact-title">Contact Us</h1>
          <p className="contact-subtitle">Get in Touch with Team SHACKLES 25-26</p>
        </section>

      <section className="contact-info-section">
        <div className="contact-container">
          <div className="contact-cards">
            {contactInfo.map((info, index) => (
              <div key={index} className="contact-card">
                <div className="contact-icon">{info.icon}</div>
                <h3 className="contact-card-title">{info.title}</h3>
                {info.items.map((item, idx) => (
                  <div key={idx} className="contact-item">
                    <p className="contact-label">{item.label}</p>
                    <a 
                      href={item.link} 
                      className="contact-value"
                      target={item.link.startsWith('http') ? '_blank' : undefined}
                      rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      {item.value}
                    </a>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-map">
        <div className="map-container">
          <h2>Find Us</h2>
          <div className="map-wrapper">
             <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3928.1104180374587!2d78.79213707487264!3d10.090037990019967!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0067a028f8a8f9%3A0x9c2484c6df0fb26!2sAlagappa%20Chettiar%20Government%20College%20of%20Engineering%20%26%20Technology.!5e0!3m2!1sen!2sin!4v1759495426123!5m2!1sen!2sin"
              width="100%"
              height="450"
              style={{ border: 0, borderRadius: '20px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="ACGCET Location"
            ></iframe>
          </div>
          <div className="map-info">
            <p className="map-address">
              <strong>Alagappa Chettiar Government College of Engineering & Technology</strong><br />
              Karaikudi - 630003<br />
              Sivaganga District, Tamil Nadu, India
            </p>
          </div>
        </div>
      </section>

      <section className="contact-form-section">
        <div className="form-container">
          <h2>Send Us a Message</h2>
          <p className="form-desc">Have a question? Drop us a message and we&apos;ll get back to you soon!</p>
          
          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Your Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                  maxLength="100"
                  className={errors.name ? 'input-error' : ''}
                  aria-required="true"
                  aria-invalid={errors.name ? 'true' : 'false'}
                  aria-describedby="name-hint"
                />
                <span id="name-hint" className="sr-only">Enter your full name (maximum 100 characters)</span>
                {errors.name && <span className="error-message">{errors.name}</span>}
                <span className="char-count">{formData.name.length}/100</span>
              </div>
              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your.email@example.com"
                  maxLength="100"
                  className={errors.email ? 'input-error' : ''}
                  aria-required="true"
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby="email-hint"
                />
                <span id="email-hint" className="sr-only">Enter a valid email address</span>
                {errors.email && <span className="error-message">{errors.email}</span>}
                <span className="char-count">{formData.email.length}/100</span>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">Phone Number *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="10 digit mobile number"
                  maxLength="10"
                  pattern="[0-9]{10}"
                  className={errors.phone ? 'input-error' : ''}
                  aria-required="true"
                  aria-invalid={errors.phone ? 'true' : 'false'}
                  aria-describedby="phone-hint"
                />
                <span id="phone-hint" className="sr-only">Enter your 10-digit mobile number</span>
                {errors.phone && <span className="error-message">{errors.phone}</span>}
                <span className="char-count">{formData.phone.length}/10</span>
              </div>
              <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What is this about?"
                  maxLength="200"
                  className={errors.subject ? 'input-error' : ''}
                  aria-required="true"
                  aria-invalid={errors.subject ? 'true' : 'false'}
                  aria-describedby="subject-hint"
                />
                <span id="subject-hint" className="sr-only">Enter the subject of your message (maximum 200 characters)</span>
                {errors.subject && <span className="error-message">{errors.subject}</span>}
                <span className="char-count">{formData.subject.length}/200</span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="message">Message *</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="6"
                placeholder="Write your message here... (minimum 10 characters)"
                maxLength="1000"
                className={errors.message ? 'input-error' : ''}
              ></textarea>
              {errors.message && <span className="error-message">{errors.message}</span>}
              <span className="char-count">{formData.message.length}/1000</span>
            </div>

            <button 
              type="submit" 
              className="btn-submit"
              disabled={formStatus === 'sending'}
            >
              {formStatus === 'sending' ? 'Sending...' : 'Send Message'}
            </button>

            {formStatus === 'success' && (
              <p className="form-message success">✓ Message sent successfully! We&apos;ll get back to you soon.</p>
            )}
            {formStatus === 'error' && (
              <p className="form-message error">✗ Failed to send message. Please try again or contact us directly.</p>
            )}
          </form>
        </div>
      </section>

      <section className="contact-social">
        <div className="social-container">
          <h2>Connect With Us</h2>
          <div className="social-links">
            <a 
              href="https://www.instagram.com/mechasso_acgcet"
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link instagram"
              title="Follow us on Instagram"
            >
              <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            
            <a 
              href="https://www.linkedin.com/company/mechanical-engineering-association-of-acgcet" 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link linkedin"
              title="Connect on LinkedIn"
            >
              <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>

            <a 
              href="https://x.com/MechAsso_ACGCET?t=W00Z0T8bQQOGbInXQBHkUA&s=08"
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link twitter"
              title="Follow us on Twitter/X"
            >
              <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>

            <a 
              href="https://wa.me/917305432775" 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link whatsapp"
              title="Chat on WhatsApp"
            >
              <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>

            <a 
              href="mailto:shackles2k25@gmail.com" 
              className="social-link email"
              title="Send us an email"
            >
              <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
            </a>
          </div>
        </div>
      </section>

      <section className="contact-cta">
        <h2>Ready to Join SHACKLES 25-26?</h2>
        <p>Register now and be part of an amazing experience</p>
        <Link to="/register" className="btn-register-contact">
          Register Now
        </Link>
      </section>
      </main>
      
      <ScrollToTop theme="contact" />
    </div>
  );
};

export default Contact;
