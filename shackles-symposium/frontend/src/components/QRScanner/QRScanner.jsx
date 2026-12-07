/**
 * QR Scanner Component
 * Uses device camera to scan QR codes
 */

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import './QRScanner.css';

const QRScanner = ({ onScan, isActive = true }) => {
  const scannerRef = useRef(null);
  const [scanner, setScanner] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState(null);

  useEffect(() => {
    // Get available cameras
    Html5Qrcode.getCameras()
      .then(devices => {
        if (devices && devices.length) {
          setCameras(devices);
          // Try to find back camera for mobile
          const backCamera = devices.find(device => 
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );
          setSelectedCamera(backCamera ? backCamera.id : devices[0].id);
        } else {
          setError('No cameras found on this device');
        }
      })
      .catch(err => {
        console.error('Error getting cameras:', err);
        setError('Failed to access camera. Please grant camera permissions.');
      });
  }, []);

  useEffect(() => {
    if (!isActive || !selectedCamera || !scannerRef.current) {
      return;
    }

    // Initialize scanner instance
    const html5QrCode = new Html5Qrcode(scannerRef.current.id);

    const config = {
      fps: 10,
      qrbox: (viewfinderWidth, viewfinderHeight) => {
        // Use 70% of the smaller screen dimension for the box
        const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
        const size = Math.floor(minEdge * 0.7);
        return {
          width: size,
          height: size,
        };
      },
      aspectRatio: 1.0,
      disableFlip: false
    };

    // Start scanning
    html5QrCode.start(
      selectedCamera,
      config,
      (decodedText, decodedResult) => {
        // Success callback
        console.log('QR Code scanned:', decodedText);
        setIsScanning(false);
        
        // Pause current scanning
        html5QrCode.pause(true);
        
        // Call parent callback
        if (onScan) {
          onScan(decodedText, decodedResult);
        }
        
        // Resume after 2 seconds
        setTimeout(() => {
          // Check if instance is arguably still valid/running
          // Html5Qrcode doesn't expose a simple getState() like Scanner does in the same way,
          // but we can try resume if not cleared.
          // For simplicity in this flow, we'll just try resume.
          try {
             html5QrCode.resume();
             setIsScanning(true);
          } catch (e) {
             console.log("Submit resume error", e);
          }
        }, 2000);
      },
      (errorMessage) => {
        // Error callback
        // ignore
      }
    ).then(() => {
      setIsScanning(true);
      setScanner(html5QrCode);
    }).catch(err => {
      console.error("Error starting scanner", err);
      setError("Failed to start camera");
    });

    // Cleanup
    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          html5QrCode.clear();
        }).catch(err => console.error("Error stopping scanner", err));
      } else {
          // If never started or already stopped
          html5QrCode.clear().catch(err => console.error("Error clearing scanner", err));
      }
    };
  }, [isActive, selectedCamera, onScan]);

  const handleCameraChange = (e) => {
    const newCameraId = e.target.value;
    setSelectedCamera(newCameraId);
    
    // Clear current scanner
    if (scanner) {
      scanner.stop().then(() => {
          scanner.clear();
          setScanner(null);
      }).catch(console.error);
    }
  };

  const handleResume = () => {
    // With specific instance logic simpler to just let re-mount handle it or just resume
    // But since we use instance ref in effect, effect might re-run on camera change.
    // Ideally we just resume.
    if (scanner) {
        try {
            scanner.resume();
            setIsScanning(true);
        } catch(e) {
             console.log("Resume error", e);
        }
    }
  };

  return (
    <div className="qr-scanner-container">
      {error && (
        <div className="scanner-error">
          <p>⚠️ {error}</p>
        </div>
      )}

      {cameras.length > 1 && (
        <div className="camera-selector">
          <label htmlFor="camera-select">📷 Select Camera:</label>
          <select 
            id="camera-select"
            value={selectedCamera || ''}
            onChange={handleCameraChange}
            disabled={isScanning}
          >
            {cameras.map(camera => (
              <option key={camera.id} value={camera.id}>
                {camera.label || `Camera ${camera.id}`}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="scanner-wrapper">
        <div 
          id="qr-scanner" 
          ref={scannerRef}
          className={isScanning ? 'scanning' : ''}
        />
      </div>

      {!isScanning && scanner && (
        <button 
          className="resume-button"
          onClick={handleResume}
        >
          Resume Scanning
        </button>
      )}

      <div className="scanner-instructions">
        <p>📱 Point your camera at the QR code</p>
        <p>🎯 Keep the QR code within the frame</p>
        <p>💡 Make sure you have good lighting</p>
      </div>
    </div>
  );
};

export default QRScanner;
