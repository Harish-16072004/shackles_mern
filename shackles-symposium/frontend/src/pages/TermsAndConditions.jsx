import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/TermsAndConditions.css';

const TermsAndConditions = () => {
  return (
    <div className="terms-container">
      <div className="terms-content">
        <Link to="/" className="back-button">
          <span>←</span> Back to Home
        </Link>
        
        <h1 className="terms-title">TERMS AND CONDITIONS</h1>
        
        <div className="terms-list">
          <div className="term-item">
            <div className="term-number">1</div>
            <div className="term-text">
              OPEN TO ALL UNDERGRADUATE ENGINEERING STUDENTS WITH VALID ID.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">2</div>
            <div className="term-text">
              REGISTRATION MUST BE COMPLETED BEFORE THE DEADLINE.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">3</div>
            <div className="term-text">
              REGISTRATION FEES ARE NON-REFUNDABLE.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">4</div>
            <div className="term-text">
              PARTICIPANTS CAN JOIN MULTIPLE EVENTS IF SCHEDULES DON'T CLASH. JUDGES' DECISIONS ARE FINAL.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">5</div>
            <div className="term-text">
              DISCIPLINE AND PROFESSIONAL CONDUCT ARE EXPECTED; PLAGIARISM, RAGGING, OR MISBEHAVIOR WILL LEAD TO DISQUALIFICATION.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">6</div>
            <div className="term-text">
              ALL SUBMISSIONS MUST BE ORIGINAL. BY REGISTERING, YOU CONSENT TO EVENT
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">7</div>
            <div className="term-text">
              PHOTOS/VIDEOS BEING USED FOR PROMOTION.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">8</div>
            <div className="term-text">
              CERTIFICATES AND PRIZES WILL BE AWARDED AS PER EVENT RULES.
            </div>
          </div>

          <div className="term-item">
            <div className="term-number">9</div>
            <div className="term-text">
              ORGANIZERS RESERVE THE RIGHT TO MODIFY OR CANCEL EVENTS IF REQUIRED.
            </div>
          </div>
        </div>

        <div className="terms-footer">
          <p className="terms-warning">
            ⚠️ By registering for SHACKLES 25-26, you acknowledge that you have read, understood, and agree to abide by these terms and conditions.
          </p>
          <Link to="/register" className="btn-accept">
            I Accept - Proceed to Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
