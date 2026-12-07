/**
 * Kit Distribution Page
 * Scan QR codes or manually enter participant ID to issue registration kits
 * Ensures only one kit per participant
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QRScanner from '../../components/QRScanner/QRScanner';
import axios from 'axios';
import '../../styles/KitDistribution.css';

const KitDistribution = () => {
  const navigate = useNavigate();
  
  const [mode, setMode] = useState('select'); // 'select', 'scan', 'manual'
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [collectionPoint, setCollectionPoint] = useState('main-desk');
  const [recentIssuances, setRecentIssuances] = useState([]);
  
  // Manual entry state
  const [manualParticipantId, setManualParticipantId] = useState('');
  const [manualError, setManualError] = useState('');
  const [stats, setStats] = useState({
    totalIssued: 0,
    todayIssued: 0,
    pending: 0
  });

  // Fetch statistics on mount
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/qr-scan/kit-stats`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(response.data.data || {
        totalIssued: 0,
        todayIssued: 0,
        pending: 0
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const issueKit = async (participantId) => {
    setProcessing(true);
    setScanResult(null);

    try {
      const token = localStorage.getItem('token');
      
      // Issue kit
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/qr-scan/issue-kit`,
        {
          participantId,
          collectionPoint,
          deviceInfo: {
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log('Kit issuance response:', response.data);

      setScanResult(response.data);

      // Add to recent issuances if new
      if (response.data.success) {
        setRecentIssuances(prev => [
          {
            participant: response.data.participant,
            timestamp: new Date(),
            collectionPoint
          },
          ...prev.slice(0, 9) // Keep last 10
        ]);
        fetchStats(); // Refresh stats
      }

      setProcessing(false);

    } catch (error) {
      console.error('Kit issuance error:', error);
      
      const errorMessage = error.response?.data?.message || 'Kit issuance failed';
      const errorData = error.response?.data || {};
      
      setScanResult({
        success: false,
        error: errorData.error || 'KIT_ISSUANCE_ERROR',
        message: errorMessage,
        participant: errorData.participant
      });
      
      setProcessing(false);
    }
  };

  const handleQRScan = async (qrData) => {
    console.log('QR Scanned:', qrData);
    
    try {
      // Decode QR data to get participant ID
      const participantData = JSON.parse(qrData);
      const participantId = participantData.participantId || participantData.p;

      if (!participantId) {
        setScanResult({
          success: false,
          error: 'INVALID_QR',
          message: 'Invalid QR code format. Participant ID not found.'
        });
        return;
      }

      await issueKit(participantId);

    } catch (error) {
      console.error('QR decode error:', error);
      setScanResult({
        success: false,
        error: 'INVALID_QR',
        message: 'Failed to decode QR code. Please try again.'
      });
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setManualError('');

    // Validate participant ID format
    const participantId = manualParticipantId.trim().toUpperCase();
    
    if (!participantId) {
      setManualError('Please enter a participant ID');
      return;
    }

    // Basic format validation (e.g., SHGN001, SHWK001)
    const idPattern = /^SH(GN|WK)\d{3,}$/;
    if (!idPattern.test(participantId)) {
      setManualError('Invalid participant ID format. Expected format: SHGN001 or SHWK001');
      return;
    }

    await issueKit(participantId);
    setManualParticipantId(''); // Clear input after submission
  };

  const handleClearResult = () => {
    setScanResult(null);
    if (mode === 'scan') {
      setScanning(true);
    }
  };

  const handleStartScanning = () => {
    setMode('scan');
    setScanning(true);
    setScanResult(null);
    setManualError('');
  };

  const handleStartManual = () => {
    setMode('manual');
    setScanning(false);
    setScanResult(null);
    setManualError('');
    setManualParticipantId('');
  };

  const handleBackToSelect = () => {
    setMode('select');
    setScanning(false);
    setScanResult(null);
    setManualError('');
    setManualParticipantId('');
  };

  const getKitItemIcon = (item) => {
    const icons = {
      'ID Card': '🆔',
      'Event Schedule': '📅',
      'Folder': '�',
      'Notepad': '📒',
      'Pen': '🖊️'
    };
    return icons[item] || '�';
  };

  // Standard kit contents - what every participant receives
  const STANDARD_KIT_CONTENTS = [
    { item: 'ID Card', icon: '�', description: 'Official event ID card' },
    { item: 'Event Schedule', icon: '📅', description: 'Complete event timeline' },
    { item: 'Folder', icon: '📁', description: 'Document folder' },
    { item: 'Notepad', icon: '�', description: 'Writing notepad' },
    { item: 'Pen', icon: '🖊️', description: 'Writing pen' }
  ];

  return (
    <div className="kit-distribution-page">
      <main id="main-content">
        <div className="kit-header">
          <button className="back-button" onClick={() => navigate('/admin')}>
            &larr; Back
          </button>
          <div className="header-info">
            <h1>📦 Registration Kit Distribution</h1>
            <p>Scan participant QR codes to issue registration kits</p>
          </div>
        </div>

      <div className="kit-content">
        {/* Kit Contents Information Card */}
        <div className="kit-info-card">
          <h3>📦 Standard Registration Kit Contents</h3>
          <p className="kit-subtitle">Each participant receives the following items:</p>
          <div className="kit-items-display">
            {STANDARD_KIT_CONTENTS.map((item, index) => (
              <div key={index} className="kit-item-info">
                <span className="kit-item-icon">{item.icon}</span>
                <div className="kit-item-details">
                  <span className="kit-item-name">{item.item}</span>
                  <span className="kit-item-description">{item.description}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Statistics Dashboard */}
        <div className="stats-dashboard">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <div className="stat-value">{stats.totalIssued}</div>
              <div className="stat-label">Total Kits Issued</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <div className="stat-value">{stats.todayIssued}</div>
              <div className="stat-label">Issued Today</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pending Distribution</div>
            </div>
          </div>
        </div>

        {/* Collection Point Selector */}
        <div className="settings-card">
          <h3>📍 Collection Point</h3>
          <div className="collection-points">
            <label className={collectionPoint === 'main-desk' ? 'active' : ''}>
              <input
                type="radio"
                name="collection-point"
                value="main-desk"
                checked={collectionPoint === 'main-desk'}
                onChange={(e) => setCollectionPoint(e.target.value)}
                disabled={scanning || processing}
              />
              <span>🏢 Main Desk</span>
            </label>
            <label className={collectionPoint === 'workshop-desk' ? 'active' : ''}>
              <input
                type="radio"
                name="collection-point"
                value="workshop-desk"
                checked={collectionPoint === 'workshop-desk'}
                onChange={(e) => setCollectionPoint(e.target.value)}
                disabled={scanning || processing}
              />
              <span>🛠️ Workshop Desk</span>
            </label>
            <label className={collectionPoint === 'event-venue' ? 'active' : ''}>
              <input
                type="radio"
                name="collection-point"
                value="event-venue"
                checked={collectionPoint === 'event-venue'}
                onChange={(e) => setCollectionPoint(e.target.value)}
                disabled={scanning || processing}
              />
              <span>🎪 Event Venue</span>
            </label>
          </div>
        </div>

        {/* Mode Selection Screen */}
        {mode === 'select' && !scanResult && !processing && (
          <div className="mode-selection-container">
            <div 
              className="mode-card"
              role="button"
              tabIndex={0}
              onClick={handleStartScanning}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleStartScanning();
                }
              }}
            >
              <div className="mode-icon">📱</div>
              <h3>Scan QR Code</h3>
              <p>Scan the participant&apos;s QR code to issue kit automatically</p>
              <button className="mode-button">Start Scanning</button>
            </div>
            <div 
              className="mode-card"
              role="button"
              tabIndex={0}
              onClick={handleStartManual}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleStartManual();
                }
              }}
            >
              <div className="mode-icon">⌨️</div>
              <h3>Manual Entry</h3>
              <p>Enter participant ID manually to issue kit</p>
              <button className="mode-button">Enter Manually</button>
            </div>
          </div>
        )}

        {/* QR Scanner Mode */}
        {mode === 'scan' && scanning && !scanResult && !processing && (
          <div className="scanner-container">
            <div className="scanner-header">
              <button className="back-to-select-button" onClick={handleBackToSelect}>
                &larr; Back to Selection
              </button>
              <h3>Scan Participant QR Code</h3>
            </div>
            <QRScanner 
              onScan={handleQRScan}
              isActive={scanning}
            />
          </div>
        )}

        {/* Manual Entry Mode */}
        {mode === 'manual' && !scanResult && !processing && (
          <div className="manual-entry-container">
            <div className="manual-entry-card">
              <button className="back-to-select-button" onClick={handleBackToSelect}>
                &larr; Back to Selection
              </button>
              <h3>⌨️ Manual Participant ID Entry</h3>
              <p className="manual-subtitle">Enter the participant&apos;s ID to issue registration kit</p>
              
              <form onSubmit={handleManualSubmit} className="manual-form">
                <div className="form-group">
                  <label htmlFor="participantId">Participant ID</label>
                  <input
                    type="text"
                    id="participantId"
                    placeholder="e.g., SHGN001 or SHWK001"
                    value={manualParticipantId}
                    onChange={(e) => setManualParticipantId(e.target.value.toUpperCase())}
                    className={manualError ? 'error' : ''}
                    autoComplete="off"
                  />
                  {manualError && (
                    <div className="error-message">{manualError}</div>
                  )}
                  <div className="input-hint">
                    Format: SHGN001 (General) or SHWK001 (Workshop)
                  </div>
                </div>
                <button type="submit" className="submit-button">
                  Issue Kit
                </button>
              </form>
            </div>
          </div>
        )}

        {processing && (
          <div className="processing-container">
            <div className="processing-card">
              <div className="spinner"></div>
              <h3>Processing...</h3>
              <p>Issuing registration kit</p>
            </div>
          </div>
        )}

        {scanResult && (
          <div className="result-container">
            {scanResult.success && !scanResult.alreadyIssued && (
              <div className="result-card success">
                <div className="result-header">
                  <div className="icon">✅</div>
                  <h2>Kit Issued Successfully!</h2>
                </div>
                
                <div className="kit-details">
                  <div className="id-card-section">
                    <h3>🆔 ID Card Number</h3>
                    <div className="id-card-number">{scanResult.kit?.idCardNumber}</div>
                  </div>

                  <div className="participant-section">
                    <h4>Participant Information</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="label">ID:</span>
                        <span className="value">{scanResult.kit?.participant?.id}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Name:</span>
                        <span className="value">{scanResult.kit?.participant?.name}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">College:</span>
                        <span className="value">{scanResult.kit?.participant?.college}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Type:</span>
                        <span className="value badge">{scanResult.kit?.participant?.registrationType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="kit-contents-section">
                    <h4>📦 Kit Contents</h4>
                    <div className="contents-grid">
                      {scanResult.kit?.contents?.map((item, index) => (
                        <div key={index} className="kit-item">
                          <span className="item-icon">{getKitItemIcon(item.item)}</span>
                          <span className="item-name">{item.item}</span>
                          <span className="item-quantity">×{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="issuance-info">
                    <p>
                      <strong>Issued at:</strong> {new Date(scanResult.kit?.issuedAt).toLocaleString()}
                    </p>
                    <p>
                      <strong>Collection Point:</strong> {collectionPoint.replace('-', ' ').toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="action-buttons">
                  <button className="continue-button" onClick={handleClearResult}>
                    {mode === 'scan' ? 'Scan Next' : mode === 'manual' ? 'Enter Next' : 'Issue Next Kit'}
                  </button>
                  <button className="back-button-secondary" onClick={handleBackToSelect}>
                    Back to Selection
                  </button>
                </div>
              </div>
            )}

            {scanResult.alreadyIssued && (
              <div className="result-card warning">
                <div className="result-header">
                  <div className="icon">⚠️</div>
                  <h2>Kit Already Issued</h2>
                </div>
                
                <div className="kit-details">
                  <div className="id-card-section warning">
                    <h3>🆔 ID Card Number</h3>
                    <div className="id-card-number">{scanResult.kit?.idCardNumber}</div>
                  </div>

                  <div className="warning-message">
                    <p>This participant has already received their registration kit.</p>
                    <div className="previous-issuance">
                      <p><strong>Previously issued at:</strong></p>
                      <p>{new Date(scanResult.kit?.issuedAt).toLocaleString()}</p>
                      <p><strong>By:</strong> {scanResult.kit?.issuedBy?.name}</p>
                    </div>
                  </div>

                  <div className="kit-contents-section">
                    <h4>📦 Kit Contents (Already Issued)</h4>
                    <div className="contents-grid">
                      {scanResult.kit?.contents?.map((item, index) => (
                        <div key={index} className="kit-item">
                          <span className="item-icon">{getKitItemIcon(item.item)}</span>
                          <span className="item-name">{item.item}</span>
                          <span className="item-quantity">×{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="action-buttons">
                  <button className="continue-button" onClick={handleClearResult}>
                    {mode === 'scan' ? 'Scan Next' : mode === 'manual' ? 'Enter Next' : 'Try Again'}
                  </button>
                  <button className="back-button-secondary" onClick={handleBackToSelect}>
                    Back to Selection
                  </button>
                </div>
              </div>
            )}

            {!scanResult.success && !scanResult.alreadyIssued && (
              <div className="result-card error">
                <div className="result-header">
                  <div className="icon">❌</div>
                  <h2>Kit Issuance Failed</h2>
                </div>

                <div className="error-details">
                  <div className="error-message">
                    {scanResult.message}
                  </div>
                  
                  {scanResult.error === 'PAYMENT_NOT_VERIFIED' && (
                    <div className="error-info">
                      <p>⚠️ The participant&apos;s payment has not been verified yet.</p>
                      <p>Please direct them to the registration desk for payment verification.</p>
                    </div>
                  )}
                  
                  {scanResult.error === 'USER_NOT_FOUND' && (
                    <div className="error-info">
                      <p>⚠️ Invalid QR code or participant not found.</p>
                      <p>Please verify the QR code is valid and try again.</p>
                    </div>
                  )}
                </div>

                <div className="action-buttons">
                  <button className="continue-button error" onClick={handleClearResult}>
                    {mode === 'scan' ? 'Scan Again' : mode === 'manual' ? 'Enter Again' : 'Try Again'}
                  </button>
                  <button className="back-button-secondary" onClick={handleBackToSelect}>
                    Back to Selection
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recent Issuances */}
        {recentIssuances.length > 0 && (
          <div className="recent-issuances">
            <h3>Recent Kit Issuances ({recentIssuances.length})</h3>
            <div className="issuances-list">
              {recentIssuances.map((issuance, index) => (
                <div key={index} className="issuance-item">
                  <div className="issuance-icon">📦</div>
                  <div className="issuance-details">
                    <div className="issuance-name">{issuance.participant?.name}</div>
                    <div className="issuance-id">{issuance.participant?.id}</div>
                    <div className="issuance-card">🆔 {issuance.idCardNumber}</div>
                  </div>
                  <div className="issuance-badge">{issuance.participant?.registrationType}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </main>
    </div>
  );
};

export default KitDistribution;
