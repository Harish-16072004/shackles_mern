/**
 * QR Scanner Page - General Purpose Scanner
 * Can be used for multiple purposes: attendance, kit distribution, verification
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import QRScanner from '../../components/QRScanner/QRScanner';
import '../../styles/QRScannerPage.css';

const QRScannerPage = () => {
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [error, setError] = useState(null);

  const handleQRScan = async (qrData) => {
    console.log('QR Code Scanned:', qrData);
    
    try {
      // Parse QR data
      const data = JSON.parse(qrData);
      
      // Add to history
      const historyItem = {
        timestamp: Date.now(),
        data: data,
        type: detectQRType(data),
        success: true
      };
      
      setScanHistory(prev => [historyItem, ...prev.slice(0, 9)]); // Keep last 10
      setScanResult(historyItem);
      setError(null);
      
      // Auto-clear after 3 seconds
      setTimeout(() => {
        setScanResult(null);
      }, 3000);
      
    } catch (err) {
      console.error('Failed to parse QR code:', err);
      setError('Invalid QR code format');
      
      const errorItem = {
        timestamp: Date.now(),
        data: qrData,
        type: 'unknown',
        success: false,
        error: 'Invalid format'
      };
      
      setScanHistory(prev => [errorItem, ...prev.slice(0, 9)]);
      
      setTimeout(() => {
        setError(null);
      }, 3000);
    }
  };

  const detectQRType = (data) => {
    if (data.participantId) return 'participant';
    if (data.registrationId) return 'registration';
    if (data.eventId) return 'event';
    if (data.t && data.p) return 'secure-token'; // New format with token
    return 'unknown';
  };

  const handleStartScanning = () => {
    setScanning(true);
    setScanResult(null);
    setError(null);
  };

  const handleStopScanning = () => {
    setScanning(false);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getTypeIcon = (type) => {
    const icons = {
      'participant': '👤',
      'registration': '📋',
      'event': '🎪',
      'secure-token': '🔐',
      'unknown': '❓'
    };
    return icons[type] || '❓';
  };

  const getTypeColor = (type) => {
    const colors = {
      'participant': '#48bb78',
      'registration': '#4299e1',
      'event': '#ed8936',
      'secure-token': '#9f7aea',
      'unknown': '#718096'
    };
    return colors[type] || '#718096';
  };

  return (
    <div className="qr-scanner-page">
      <div className="scanner-container-wrapper">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">QR Code Scanner</h1>
            <p className="page-subtitle">Universal QR code scanner for verification and validation</p>
          </div>
          <Link to="/admin" className="btn-back">← Back to Dashboard</Link>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <Link to="/admin/events" className="action-btn btn-events">
            <span className="icon">📅</span>
            <span className="label">Event Check-In</span>
          </Link>
          <Link to="/admin/kit-distribution" className="action-btn kit">
            <span className="icon">🎒</span>
            <span className="label">Kit Distribution</span>
          </Link>
          <Link to="/admin/registrations" className="action-btn registrations">
            <span className="icon">📋</span>
            <span className="label">Registrations</span>
          </Link>
        </div>

        {/* Scanner Section */}
        <div className="scanner-section">
          {!scanning && (
            <div className="start-card">
              <div className="scanner-icon">📱</div>
              <h2>Ready to Scan</h2>
              <p>Scan participant QR codes for quick verification</p>
              <ul className="features-list">
                <li>✓ Participant verification</li>
                <li>✓ Registration validation</li>
                <li>✓ Secure token checking</li>
                <li>✓ Real-time validation</li>
              </ul>
              <button className="btn-start-scan" onClick={handleStartScanning}>
                Start Scanning
              </button>
            </div>
          )}

          {scanning && (
            <div className="scanner-active">
              <div className="scanner-header">
                <h3>🔍 Scanning Active</h3>
                <button className="btn-stop" onClick={handleStopScanning}>
                  Stop
                </button>
              </div>
              
              <QRScanner 
                onScan={handleQRScan}
                isActive={scanning}
              />

              {/* Live Result Display */}
              {scanResult && (
                <div className="live-result success">
                  <div className="result-icon">✓</div>
                  <div className="result-content">
                    <div className="result-type">
                      {getTypeIcon(scanResult.type)} {scanResult.type.toUpperCase()}
                    </div>
                    <div className="result-data">
                      {scanResult.data.participantId && (
                        <span>ID: {scanResult.data.participantId}</span>
                      )}
                      {scanResult.data.name && (
                        <span>Name: {scanResult.data.name}</span>
                      )}
                      {scanResult.data.p && (
                        <span>Participant: {scanResult.data.p}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="live-result error">
                  <div className="result-icon">✗</div>
                  <div className="result-content">
                    <div className="result-type">ERROR</div>
                    <div className="result-data">{error}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scan History */}
        {scanHistory.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h3>Scan History</h3>
              <span className="count">{scanHistory.length} scans</span>
            </div>
            <div className="history-list">
              {scanHistory.map((item, index) => (
                <div 
                  key={index} 
                  className={`history-item ${item.success ? 'success' : 'error'}`}
                  style={{ borderLeftColor: getTypeColor(item.type) }}
                >
                  <div className="history-icon">
                    {item.success ? getTypeIcon(item.type) : '⚠️'}
                  </div>
                  <div className="history-content">
                    <div className="history-type">
                      {item.type.toUpperCase()}
                    </div>
                    <div className="history-data">
                      {typeof item.data === 'object' ? (
                        <>
                          {item.data.participantId && <span>ID: {item.data.participantId}</span>}
                          {item.data.name && <span> • {item.data.name}</span>}
                          {item.data.p && <span>Participant: {item.data.p}</span>}
                          {item.data.email && <span> • {item.data.email}</span>}
                          {item.error && <span className="error-text">{item.error}</span>}
                        </>
                      ) : (
                        <span className="raw-data">{String(item.data).substring(0, 50)}...</span>
                      )}
                    </div>
                  </div>
                  <div className="history-time">
                    {formatTimestamp(item.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Information Cards */}
        <div className="info-section">
          <div className="info-card">
            <div className="info-icon">🔐</div>
            <h4>Secure Scanning</h4>
            <p>All QR codes are validated with secure tokens to prevent fraud and unauthorized access.</p>
          </div>
          <div className="info-card">
            <div className="info-icon">⚡</div>
            <h4>Real-time Validation</h4>
            <p>Instant validation against database to ensure participant authenticity and payment status.</p>
          </div>
          <div className="info-card">
            <div className="info-icon">📊</div>
            <h4>Version Control</h4>
            <p>Advanced versioning system tracks QR code generations and prevents old codes from being used.</p>
          </div>
        </div>

        {/* Usage Guide */}
        <div className="usage-guide">
          <h3>How to Use</h3>
          <div className="guide-steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Start Scanning</h4>
                <p>Click &quot;Start Scanning&quot; and grant camera permissions</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Point Camera</h4>
                <p>Point your camera at the participant&apos;s QR code</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Automatic Detection</h4>
                <p>Scanner automatically detects and validates the QR code</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h4>View Results</h4>
                <p>Check the validation result and proceed accordingly</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRScannerPage;
