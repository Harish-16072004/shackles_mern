# Browser Cache Fix Guide

## Problem
Your JSX files have the correct content, but the browser is showing old/cached content.

## Solutions (Try in Order)

### 1. Hard Refresh Browser (Quickest)
**Chrome/Edge:**
- Windows: `Ctrl + Shift + R` or `Ctrl + F5`
- Mac: `Cmd + Shift + R`

**Firefox:**
- Windows: `Ctrl + Shift + R` or `Ctrl + F5`
- Mac: `Cmd + Shift + R`

**Safari:**
- Mac: `Cmd + Option + R`

### 2. Clear Browser Cache Completely
**Chrome/Edge:**
1. Press `Ctrl + Shift + Delete` (Windows) or `Cmd + Shift + Delete` (Mac)
2. Select "Cached images and files"
3. Time range: "All time"
4. Click "Clear data"

**Firefox:**
1. Press `Ctrl + Shift + Delete` (Windows) or `Cmd + Shift + Delete` (Mac)
2. Select "Cache"
3. Time range: "Everything"
4. Click "Clear Now"

### 3. Open in Incognito/Private Mode
**Chrome/Edge:**
- Windows: `Ctrl + Shift + N`
- Mac: `Cmd + Shift + N`

**Firefox:**
- Windows: `Ctrl + Shift + P`
- Mac: `Cmd + Shift + P`

Navigate to: `http://localhost:3001/events/technical`

### 4. Clear Vite Cache and Restart
```bash
# Stop the dev server (Ctrl + C)
cd frontend
rm -rf node_modules/.vite
npm run dev
```

### 5. Clear All Caches (Nuclear Option)
```bash
cd frontend

# Delete cache directories
rm -rf node_modules/.vite
rm -rf dist
rm -rf .vite

# Clear npm cache
npm cache clean --force

# Reinstall and restart
npm install
npm run dev
```

### 6. Add Cache-Busting to Vite Config
Edit `frontend/vite.config.js`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    // Add these cache-busting options
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  },
  build: {
    // Add version to build files
    rollupOptions: {
      output: {
        entryFileNames: `assets/[name].[hash].js`,
        chunkFileNames: `assets/[name].[hash].js`,
        assetFileNames: `assets/[name].[hash].[ext]`
      }
    }
  }
})
```

### 7. Check Browser DevTools
1. Open DevTools: `F12`
2. Go to "Network" tab
3. Check "Disable cache" checkbox
4. Keep DevTools open while testing
5. Reload the page

### 8. Verify Correct Port
Make sure you're accessing the correct URL:
- Check terminal output for the actual port
- If it says "Port 3001", use: `http://localhost:3001/events/technical`
- NOT `http://localhost:3000`

## Current Server Info
✅ Your dev server is running on: **http://localhost:3001**
✅ Technical Events URL: **http://localhost:3001/events/technical**

## Quick Test
After trying the fixes above:
1. Open: `http://localhost:3001/events/technical`
2. Check if coordinators show:
   - ✅ Shobith (+91 8098726547)
   - ✅ Jeffery Shakil (+91 8778531340)
   - ✅ Praveen (+91 9514585887)

## Still Not Working?

### Check if Static Fallback is Being Used
Your code uses fallback events when API fails. Check browser console (F12):
- Look for: "⚠️ No events in database, using static fallback"
- If you see this, the issue is with the backend, not caching

### Verify Backend is Running
```bash
cd backend
npm start
```

Backend should be on: `http://localhost:5000`

### Check API Response
1. Open: `http://localhost:5000/api/events?category=technical`
2. Verify the coordinator data in the response
3. If wrong data shows here, update the database (not a cache issue)

## Prevention Tips
1. Always use Hard Refresh when testing changes
2. Keep browser DevTools open with "Disable cache" checked
3. Use Incognito mode for clean testing
4. Clear Vite cache regularly during development
5. Use version hashing in production builds

---

**Current Status:** Dev server restarted on port 3001 ✅
**Next Step:** Try Hard Refresh (`Ctrl + Shift + R`) in your browser
