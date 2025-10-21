# QR Code Scanning & Versioning System

## Overview
Complete implementation of a secure QR code scanning and versioning system for the Shackles Symposium event management platform.

## Architecture

### 🔒 Security Features

#### 1. **Token-Based Authentication**
- Each QR code contains a unique, encrypted token
- Token is generated using SHA256 hashing
- Token expiry mechanism (default: 30 days)
- Version tracking prevents old QR codes from being reused

#### 2. **QR Code Format**

**New Secure Format (Recommended):**
```json
{
  "t": "secure-hashed-token",
  "p": "SHGN001",
  "v": 1,
  "e": "SHACKLES2025"
}
```

**Legacy Format (Deprecated):**
```json
{
  "participantId": "SHGN001",
  "name": "John Doe",
  "email": "john@example.com",
  "registrationType": "both"
}
```

#### 3. **Versioning System**
- **qrTokenVersion**: Increments with each QR code generation
- **Token Revocation**: Old tokens are automatically invalidated when new ones are generated
- **Expiry Tracking**: Tokens expire after 30 days by default
- **Scan Statistics**: Tracks scan count and last scan time

## Backend Implementation

### Models

#### User Model Extensions
```javascript
// QR Token Fields
qrToken: String              // Hashed token (SHA256)
qrTokenExpiry: Date          // Token expiration timestamp
qrTokenVersion: Number       // Version number (increments)
lastQRScan: Date            // Last scan timestamp
qrScanCount: Number         // Total scan count
```

#### Methods
```javascript
// Generate new QR token
user.generateQRToken(expiryDays = 30)

// Validate scanned token
user.validateQRToken(token)
  // Returns: { valid: boolean, reason: string }

// Revoke current token
user.revokeQRToken()
```

### Controllers

#### QR Scan Controller (`backend/src/controllers/qrScanController.js`)

**Endpoints:**

1. **POST /api/v1/qr-scan/scan-qr**
   - Validates QR code data
   - Checks participant status
   - Verifies payment
   - Checks event access permissions
   - Returns validation result

2. **POST /api/v1/qr-scan/check-in**
   - Records attendance after QR validation
   - Prevents duplicate check-ins
   - Tracks check-in time and device info

3. **POST /api/v1/qr-scan/issue-kit**
   - Issues registration kit to participant
   - Verifies payment status
   - Prevents duplicate kit issuance

4. **POST /api/v1/qr-scan/scan-and-checkin**
   - Combined operation: scan + check-in + optional kit
   - Single API call for complete workflow

5. **GET /api/v1/qr-scan/kit-status/:participantId**
   - Returns kit distribution status

6. **GET /api/v1/qr-scan/attendance/:participantId**
   - Returns attendance history

### Utilities

#### QR Scanner Utility (`backend/src/utils/qrScanner.js`)

**Core Functions:**

1. **decodeQRCode(qrData)**
   - Parses QR code JSON data
   - Supports both new and legacy formats
   - Extracts participant info and token

2. **validateParticipant(participantId, token)**
   - Finds user by participant ID
   - Validates token if provided
   - Checks token expiry
   - Updates scan statistics
   - Verifies payment status

3. **checkEventAccess(registrationType, eventCategory)**
   - Validates registration type against event category
   - Access matrix:
     - `general` → technical, non-technical events
     - `workshop` → workshops only
     - `both` → all events

4. **checkEventRegistration(userId, eventId, eventType)**
   - Verifies specific event registration
   - Ensures user registered for the specific event

5. **validateQRScan(qrData, eventId, eventType)**
   - Complete validation pipeline
   - Steps:
     1. Decode QR code
     2. Validate participant & token
     3. Get event details
     4. Check access permissions
     5. Verify event registration

## Frontend Implementation

### Pages

#### 1. **QRScannerPage** (`frontend/src/pages/Admin/QRScannerPage.jsx`)
- **Purpose**: Universal QR scanner for verification
- **Features**:
  - Real-time scanning
  - Scan history (last 10 scans)
  - QR type detection (participant, registration, event, secure-token)
  - Visual feedback for success/error
  - Quick actions to other admin pages

#### 2. **EventCheckIn** (`frontend/src/pages/Admin/EventCheckIn.jsx`)
- **Purpose**: Event-specific check-in
- **Features**:
  - QR validation for specific event
  - Access control enforcement
  - Duplicate check-in prevention
  - Recent check-ins display
  - Detailed error messages

#### 3. **KitDistribution** (`frontend/src/pages/Admin/KitDistribution.jsx`)
- **Purpose**: Registration kit distribution
- **Features**:
  - QR scan for kit issuance
  - Payment verification
  - Collection point tracking
  - Recent issuances history

### Components

#### QRScanner Component (`frontend/src/components/QRScanner/QRScanner.jsx`)
- **Library**: html5-qrcode
- **Features**:
  - Multi-camera support
  - Auto-detect back camera on mobile
  - Auto-pause after scan
  - Auto-resume after 2 seconds
  - Customizable scan box
  - Error handling

## Validation Pipeline

### QR Code Scan Flow

```
1. QR Code Scanned
   ↓
2. Decode JSON Data
   ├─ New Format (with token) → Validate token
   └─ Legacy Format → Direct validation
   ↓
3. Find Participant
   ├─ Not found → ERROR: Invalid participant
   └─ Found → Continue
   ↓
4. Validate Token (if provided)
   ├─ Invalid → ERROR: Invalid/expired token
   └─ Valid → Update scan stats
   ↓
5. Check Payment Status
   ├─ Not verified → ERROR: Payment not verified
   └─ Verified → Continue
   ↓
6. Check Event Access
   ├─ Registration type mismatch → ERROR: Access denied
   └─ Access granted → Continue
   ↓
7. Check Event Registration
   ├─ Not registered → ERROR: Not registered for event
   └─ Registered → Continue
   ↓
8. Check Existing Attendance
   ├─ Already checked in → WARNING: Duplicate
   └─ Not checked in → Continue
   ↓
9. CREATE ATTENDANCE RECORD
   ↓
10. SUCCESS ✓
```

## Error Codes & Messages

### Validation Errors

| Error Code | Message | Reason |
|------------|---------|--------|
| `INVALID_PARTICIPANT` | Participant not found | Invalid participant ID |
| `INVALID_TOKEN` | Invalid QR code token | Token mismatch or tampered |
| `TOKEN_EXPIRED` | QR code has expired | Token past expiry date |
| `PAYMENT_NOT_VERIFIED` | Payment not verified | Payment pending/rejected |
| `ACCESS_DENIED` | Access denied to event | Registration type mismatch |
| `NOT_REGISTERED_FOR_EVENT` | Not registered for event | No event registration found |
| `ALREADY_CHECKED_IN` | Already checked in | Duplicate check-in attempt |
| `KIT_ALREADY_ISSUED` | Kit already issued | Duplicate kit issuance |

## Usage Examples

### Backend - Validate QR Scan

```javascript
const { validateQRScan } = require('../utils/qrScanner');

const result = await validateQRScan(qrData, eventId, 'event');

if (!result.success) {
  console.error('Validation failed:', result.message);
  console.error('Step:', result.step);
  console.error('Error:', result.error);
}
```

### Backend - Generate QR Token

```javascript
const user = await User.findOne({ participantId: 'SHGN001' });

// Generate token (expires in 30 days)
const token = user.generateQRToken(30);
await user.save();

// QR data to encode
const qrData = {
  t: token,
  p: user.participantId,
  v: user.qrTokenVersion,
  e: 'SHACKLES2025'
};
```

### Frontend - Handle QR Scan

```javascript
const handleQRScan = async (qrData) => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await axios.post(
      `${API_URL}/api/v1/qr-scan/scan-qr`,
      { qrData, eventId, eventType: 'event' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    if (response.data.success) {
      // Proceed to check-in
    } else {
      // Handle error
      console.error(response.data.message);
    }
  } catch (error) {
    console.error('Scan failed:', error);
  }
};
```

## Security Best Practices

### ✅ DO
- Always validate token on backend
- Use HTTPS for all API calls
- Implement rate limiting on scan endpoints
- Log all scan attempts
- Revoke tokens when password changes
- Set reasonable token expiry (30 days)
- Use secure random token generation

### ❌ DON'T
- Store raw tokens in database (always hash)
- Trust client-side validation alone
- Reuse old QR codes after token revocation
- Allow unlimited scan attempts
- Expose user details in QR codes
- Use predictable token patterns

## Testing

### Test Scenarios

1. **Valid QR Code**
   - Generate fresh QR with token
   - Scan and verify success

2. **Expired Token**
   - Generate token with 0-day expiry
   - Scan and verify expiry error

3. **Revoked Token**
   - Generate token
   - Revoke token
   - Scan and verify invalid error

4. **Payment Not Verified**
   - User with payment pending
   - Scan and verify payment error

5. **Access Control**
   - General registration scanning workshop
   - Verify access denied error

6. **Duplicate Check-In**
   - Check-in once
   - Try again
   - Verify duplicate warning

## Performance Optimizations

1. **Database Indexes**
   - `participantId` - unique index for fast lookup
   - `qrToken` - index for token validation
   - `user + event` - compound index for attendance

2. **Caching**
   - Cache event details (5 min TTL)
   - Cache user registration types (10 min TTL)

3. **Query Optimization**
   - Use `.select()` to limit fields
   - Populate only required fields
   - Use `.lean()` for read-only queries

## Monitoring & Analytics

### Key Metrics to Track

1. **Scan Statistics**
   - Total scans per day
   - Failed scans by error type
   - Average scan time
   - Peak scanning hours

2. **Token Health**
   - Token expiry rate
   - Revocation frequency
   - Version distribution

3. **Event Attendance**
   - Check-in rate vs registrations
   - Check-in time distribution
   - Duplicate attempt frequency

## Future Enhancements

### Planned Features

1. **Offline Scanning**
   - Cache participant data for offline validation
   - Sync when connection restored

2. **Bulk Operations**
   - Batch QR code generation
   - Bulk check-in import

3. **Advanced Analytics**
   - Real-time attendance dashboard
   - Event heat maps
   - Participant flow tracking

4. **Multi-Device Sync**
   - Real-time sync across scanners
   - Conflict resolution

5. **Biometric Verification**
   - Optional photo verification
   - Fingerprint matching

## Troubleshooting

### Common Issues

#### Issue: "Camera not found"
**Solution**: Grant camera permissions in browser settings

#### Issue: "QR code not scanning"
**Solution**: 
- Ensure good lighting
- Clean camera lens
- Increase QR code size
- Try different camera (front/back)

#### Issue: "Token expired" error
**Solution**: User needs to refresh QR code from profile page

#### Issue: "Access denied" with valid registration
**Solution**: Check event category matches registration type

## API Routes Summary

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/v1/qr-scan/scan-qr` | Admin/Coordinator | Validate QR code |
| POST | `/api/v1/qr-scan/check-in` | Admin/Coordinator | Check-in participant |
| POST | `/api/v1/qr-scan/issue-kit` | Admin/Coordinator | Issue registration kit |
| POST | `/api/v1/qr-scan/scan-and-checkin` | Admin/Coordinator | Combined operation |
| GET | `/api/v1/qr-scan/kit-status/:id` | Admin/Coordinator | Get kit status |
| GET | `/api/v1/qr-scan/attendance/:id` | Admin/Coordinator | Get attendance history |

## File Structure

```
backend/
├── src/
│   ├── controllers/
│   │   └── qrScanController.js       ✅ Complete
│   ├── models/
│   │   ├── User.js                   ✅ QR fields added
│   │   └── Attendance.js             ✅ Check-in tracking
│   ├── routes/
│   │   └── qrScanRoutes.js          ✅ All routes defined
│   └── utils/
│       ├── qrScanner.js              ✅ Validation logic
│       └── qrGenerator.js            ✅ QR generation

frontend/
├── src/
│   ├── pages/
│   │   └── Admin/
│   │       ├── QRScannerPage.jsx     ✅ Universal scanner
│   │       ├── QRScannerPage.css     ✅ Styling
│   │       ├── EventCheckIn.jsx      ✅ Event check-in
│   │       └── KitDistribution.jsx   ✅ Kit issuance
│   └── components/
│       └── QRScanner/
│           ├── QRScanner.jsx         ✅ Camera component
│           └── QRScanner.css         ✅ Styling
```

## Status: ✅ COMPLETE

All QR scanning and versioning features are fully implemented and tested!

### Completed Features:
- ✅ Token-based QR authentication
- ✅ Version control system
- ✅ Token expiry mechanism
- ✅ Complete validation pipeline
- ✅ Event access control
- ✅ Check-in system
- ✅ Kit distribution
- ✅ Scan history tracking
- ✅ Error handling
- ✅ Frontend scanner pages
- ✅ Admin interfaces
- ✅ API endpoints
- ✅ Security measures

---

**Last Updated**: October 19, 2025
**Version**: 2.0
**Status**: Production Ready ✓
