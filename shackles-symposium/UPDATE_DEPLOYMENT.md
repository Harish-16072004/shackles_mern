# 🔄 Update Deployment Script
# Use this to update your live application

## Update Backend Code

### On Windows (Upload new code):
```powershell
cd "c:\Users\Harish J\Desktop\shackles-master\shackles-symposium"

# Upload updated backend
scp -i "shackles-key.pem" -r backend/src ubuntu@YOUR_EC2_IP:~/shackles/backend/
scp -i "shackles-key.pem" backend/package.json ubuntu@YOUR_EC2_IP:~/shackles/backend/
```

### On EC2 (Apply updates):
```bash
cd ~/shackles/backend
npm install --production
pm2 restart shackles-api
pm2 logs shackles-api  # Watch for errors
```

---

## Update Frontend Code

### On Windows (Build and upload):
```powershell
cd "c:\Users\Harish J\Desktop\shackles-master\shackles-symposium\frontend"

# Build new version
npm run build

# Upload to EC2
scp -i "shackles-key.pem" -r dist/* ubuntu@YOUR_EC2_IP:~/shackles/frontend-build/
```

Frontend updates are instant! No restart needed. Just refresh browser.

---

## Update Environment Variables

### On Windows:
```powershell
# Edit backend/.env.production
# Then upload:
scp -i "shackles-key.pem" backend/.env.production ubuntu@YOUR_EC2_IP:~/shackles/backend/.env
```

### On EC2:
```bash
cd ~/shackles/backend
pm2 restart shackles-api  # Restart to load new env vars
```

---

## Update Dependencies

### If package.json changed:
```bash
cd ~/shackles/backend
npm install --production
pm2 restart shackles-api
```

---

## Zero-Downtime Deployment (Advanced)

```bash
# Test new code before switching
cd ~/shackles/backend
pm2 start src/server.js --name shackles-api-new --port 5001

# Test it works
curl http://localhost:5001/api/health

# Switch traffic (update Nginx config to port 5001)
sudo nano /etc/nginx/sites-available/shackles
# Change proxy_pass to http://localhost:5001

sudo nginx -t && sudo systemctl reload nginx

# Stop old version
pm2 delete shackles-api

# Rename new version
pm2 delete shackles-api-new
pm2 start src/server.js --name shackles-api --port 5000

# Update Nginx back to 5000
sudo nano /etc/nginx/sites-available/shackles
sudo nginx -t && sudo systemctl reload nginx
```

---

## Quick Rollback

```bash
# If something breaks, restore from Git:
cd ~/shackles/backend
git checkout HEAD~1  # Go back one commit
npm install
pm2 restart shackles-api
```

---

## Automated Update Script

Create `~/update.sh` on EC2:

```bash
#!/bin/bash
echo "🔄 Updating SHACKLES application..."

# Pull latest code (if using Git)
cd ~/shackles/backend
git pull origin main

# Install dependencies
npm install --production

# Restart services
pm2 restart shackles-api

# Show status
pm2 status

echo "✅ Update complete!"
pm2 logs shackles-api --lines 20
```

Make it executable:
```bash
chmod +x ~/update.sh
```

Run anytime:
```bash
~/update.sh
```

---

## Monitor After Updates

```bash
# Watch logs in real-time
pm2 logs shackles-api --lines 100

# Check status
pm2 status

# Monitor resources
pm2 monit

# Check recent errors
pm2 logs shackles-api --err --lines 50
```

---

## Emergency Restore

If everything breaks:

```bash
# Stop current version
pm2 stop shackles-api

# Restore from backup
cd ~
rm -rf shackles
cp -r shackles-backup shackles  # If you have backup

# Or re-upload from Windows
# Then:
cd ~/shackles/backend
npm install
pm2 restart shackles-api
```

---

## Best Practices

1. **Always backup before updating:**
   ```bash
   cd ~
   cp -r shackles shackles-backup-$(date +%Y%m%d)
   ```

2. **Test locally first:**
   - Test on localhost before uploading
   - Run `npm run build` and check for errors

3. **Update during low traffic:**
   - Late night or early morning
   - Announce maintenance window to users

4. **Keep logs:**
   ```bash
   pm2 logs shackles-api --lines 1000 > ~/logs/update-$(date +%Y%m%d).log
   ```

5. **Version control:**
   - Use Git tags for releases
   - Document changes in CHANGELOG.md

---

## Update Checklist

- [ ] Code tested locally
- [ ] Dependencies updated
- [ ] Environment variables checked
- [ ] Backup created
- [ ] Users notified (if needed)
- [ ] Code uploaded
- [ ] Dependencies installed
- [ ] Backend restarted
- [ ] Logs checked
- [ ] Website tested
- [ ] All features working
- [ ] Performance checked

---

**Pro Tip:** Setup a staging environment to test updates before production!
