# 🚀 AWS Free Tier Deployment Guide - SHACKLES 25-26
## Simple EC2 Deployment (No Docker)

**Domain:** www.shackles.online  
**Deployment Time:** ~30 minutes  
**Cost:** FREE (AWS Free Tier)

---

## 📋 Prerequisites Checklist

- [x] AWS Account with Free Tier
- [x] Domain in Route 53: shackles.online
- [x] MongoDB Atlas account (free tier)
- [x] Gmail app password for emails
- [x] AWS S3 bucket for file uploads
- [x] Payment gateway credentials (Razorpay)

---

## 🎯 Architecture Overview

```
Internet → Route 53 (shackles.online)
              ↓
         CloudFront (Optional, for HTTPS)
              ↓
         EC2 Instance (t2.micro - Free Tier)
              ↓
         Nginx (Reverse Proxy)
         ├── Frontend (React - Port 80)
         └── Backend (Node.js - Port 5000)
```

---

## 📦 STEP 1: Prepare Your Application

### 1.1 Build Frontend
```powershell
cd "c:\Users\Harish J\Desktop\shackles-master\shackles-symposium\frontend"
npm install
npm run build
```

The build will create a `dist` folder with optimized static files.

### 1.2 Prepare Backend Environment
Create a production `.env` file (we'll upload this to EC2):

**File: `backend/.env.production`**
```bash
NODE_ENV=production
PORT=5000

# MongoDB (Use MongoDB Atlas - FREE)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shackles_db

# JWT
JWT_SECRET=CHANGE_THIS_TO_SUPER_SECRET_64_CHAR_STRING_IN_PRODUCTION
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Frontend URL
FRONTEND_URL=https://www.shackles.online

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=shackles2k25@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
EMAIL_FROM=SHACKLES 25-26 <shackles2k25@gmail.com>

# Razorpay
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
AWS_S3_BUCKET=shackles-uploads-prod

# Redis (We'll install locally on EC2)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=

# Google Sheets (Optional)
GOOGLE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nKEY_HERE\n-----END PRIVATE KEY-----"
GOOGLE_SHEET_ID=your_sheet_id

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf
```

---

## 🖥️ STEP 2: Launch EC2 Instance

### 2.1 Create EC2 Instance
1. Go to **AWS Console** → **EC2** → **Launch Instance**

2. **Name:** `shackles-production-server`

3. **AMI:** Ubuntu Server 22.04 LTS (Free tier eligible)

4. **Instance Type:** `t2.micro` (1 vCPU, 1 GB RAM - FREE)

5. **Key Pair:**
   - Click "Create new key pair"
   - Name: `shackles-key`
   - Type: RSA
   - Format: `.pem`
   - **Download and SAVE the .pem file** (you can't download it again!)

6. **Network Settings:**
   - ✅ Allow SSH (Port 22) from **My IP**
   - ✅ Allow HTTP (Port 80) from **Anywhere (0.0.0.0/0)**
   - ✅ Allow HTTPS (Port 443) from **Anywhere (0.0.0.0/0)**
   - ✅ Allow Custom TCP (Port 5000) from **Anywhere** (for backend API)

7. **Storage:** 30 GB gp3 (Free tier includes 30GB)

8. **Launch Instance** → Wait ~2 minutes

9. **Note down your Public IP:** (e.g., `13.234.56.78`)

---

## 🔐 STEP 3: Connect to EC2

### 3.1 Using Windows PowerShell

```powershell
# Navigate to where you saved the key
cd Downloads

# Set correct permissions
icacls "shackles-key.pem" /inheritance:r
icacls "shackles-key.pem" /grant:r "$($env:USERNAME):(R)"

# Connect to EC2 (Replace with YOUR public IP)
ssh -i "shackles-key.pem" ubuntu@13.234.56.78
```

You should now be inside your EC2 instance!

---

## ⚙️ STEP 4: Setup Server Environment

### 4.1 Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### 4.2 Install Node.js 18 LTS
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Should show v18.x.x
npm --version
```

### 4.3 Install Nginx
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 4.4 Install Redis (for caching)
```bash
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
redis-cli ping  # Should return "PONG"
```

### 4.5 Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

---

## 📤 STEP 5: Upload Your Application

### 5.1 Create Application Directory
```bash
mkdir -p ~/shackles
cd ~/shackles
```

### 5.2 Upload Files from Windows

**Open a NEW PowerShell window** (keep SSH session open):

```powershell
# Navigate to your project
cd "c:\Users\Harish J\Desktop\shackles-master\shackles-symposium"

# Upload Backend
scp -i "C:\Users\Harish J\Downloads\shackles-key.pem" -r backend ubuntu@13.234.56.78:~/shackles/

# Upload Frontend Build
scp -i "C:\Users\Harish J\Downloads\shackles-key.pem" -r frontend/dist ubuntu@13.234.56.78:~/shackles/frontend-build
```

**Alternative: Use WinSCP (GUI Tool)**
1. Download WinSCP: https://winscp.net/eng/download.php
2. Connect using:
   - Host: Your EC2 IP
   - Username: `ubuntu`
   - Private key: `shackles-key.pem`
3. Drag and drop:
   - `backend/` folder → `/home/ubuntu/shackles/backend`
   - `frontend/dist/` folder → `/home/ubuntu/shackles/frontend-build`

---

## 🔧 STEP 6: Configure Backend

### 6.1 Install Dependencies
```bash
cd ~/shackles/backend
npm install --production
```

### 6.2 Upload Environment Variables

**On your Windows machine**, edit `backend/.env.production` with your real credentials, then upload:

```powershell
scp -i "C:\Users\Harish J\Downloads\shackles-key.pem" backend/.env.production ubuntu@13.234.56.78:~/shackles/backend/.env
```

### 6.3 Test Backend
```bash
cd ~/shackles/backend
node src/server.js
```

Press `Ctrl+C` if it starts successfully.

### 6.4 Start Backend with PM2
```bash
cd ~/shackles/backend
pm2 start src/server.js --name shackles-api
pm2 save
pm2 startup  # Copy and run the command it shows
```

### 6.5 Verify Backend
```bash
pm2 status
pm2 logs shackles-api  # Check logs
curl http://localhost:5000/api/health  # Should return success
```

---

## 🌐 STEP 7: Configure Nginx

### 7.1 Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/shackles
```

**Paste this configuration:**

```nginx
server {
    listen 80;
    server_name shackles.online www.shackles.online;

    # Frontend - Serve React Build
    location / {
        root /home/ubuntu/shackles/frontend-build;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API - Reverse Proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeout for file uploads
        proxy_connect_timeout 600s;
        proxy_send_timeout 600s;
        proxy_read_timeout 600s;
    }

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Client body size (for file uploads)
    client_max_body_size 10M;
}
```

**Save:** Press `Ctrl+X`, then `Y`, then `Enter`

### 7.2 Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/shackles /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default  # Remove default site
sudo nginx -t  # Test configuration
sudo systemctl restart nginx
```

---

## 🌍 STEP 8: Configure Route 53 DNS

### 8.1 Get Your EC2 Public IP
```bash
curl http://checkip.amazonaws.com
```
Note this IP (e.g., `13.234.56.78`)

### 8.2 Update DNS Records
1. Go to **AWS Console** → **Route 53** → **Hosted Zones**
2. Click on **shackles.online**
3. **Create Record:**
   - **Record name:** Leave empty (for root domain)
   - **Record type:** A
   - **Value:** Your EC2 IP (e.g., `13.234.56.78`)
   - **TTL:** 300
   - Click **Create records**

4. **Create another record for www:**
   - **Record name:** `www`
   - **Record type:** A
   - **Value:** Your EC2 IP (same as above)
   - **TTL:** 300
   - Click **Create records**

### 8.3 Wait for DNS Propagation (5-30 minutes)
```powershell
# Check DNS from Windows
nslookup shackles.online
nslookup www.shackles.online
```

---

## 🔒 STEP 9: Setup HTTPS (FREE SSL Certificate)

### 9.1 Install Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 9.2 Get SSL Certificate
```bash
sudo certbot --nginx -d shackles.online -d www.shackles.online
```

Follow the prompts:
- Enter your email
- Agree to terms
- Choose: **2** (Redirect HTTP to HTTPS)

### 9.3 Test Auto-Renewal
```bash
sudo certbot renew --dry-run
```

Certificates will auto-renew every 90 days!

---

## ✅ STEP 10: Verify Deployment

### 10.1 Test Your Website
Open browser and visit:
- **http://shackles.online** → Should redirect to HTTPS
- **https://www.shackles.online** → Should load your React app
- **https://www.shackles.online/api/health** → Should return API response

### 10.2 Check Backend Logs
```bash
pm2 logs shackles-api
pm2 monit  # Real-time monitoring
```

### 10.3 Test All Features
- ✅ User Registration
- ✅ Login/Logout
- ✅ Email sending
- ✅ File uploads (QR codes)
- ✅ Payment gateway
- ✅ Admin dashboard

---

## 🛠️ Common Commands (Save These!)

### Backend Management
```bash
pm2 restart shackles-api    # Restart backend
pm2 stop shackles-api        # Stop backend
pm2 logs shackles-api        # View logs
pm2 monit                    # Monitor resources
```

### Nginx Management
```bash
sudo systemctl restart nginx  # Restart Nginx
sudo nginx -t                 # Test config
sudo tail -f /var/log/nginx/error.log  # View errors
```

### Update Application
```bash
# On Windows, upload new files, then on EC2:
cd ~/shackles/backend
npm install
pm2 restart shackles-api

# For frontend updates:
# Upload new dist folder, Nginx will serve it automatically
```

---

## 🔥 Troubleshooting

### Issue: Cannot connect to EC2
**Solution:**
```powershell
# Check Security Group allows your IP
# On AWS Console → EC2 → Security Groups → Edit Inbound Rules
```

### Issue: 502 Bad Gateway
**Solution:**
```bash
# Check backend is running
pm2 status
pm2 logs shackles-api

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log
```

### Issue: Database connection fails
**Solution:**
```bash
# Check MongoDB Atlas IP whitelist
# Add EC2 public IP or 0.0.0.0/0 (allow all)

# Test connection
cd ~/shackles/backend
node -e "require('dotenv').config(); console.log(process.env.MONGODB_URI)"
```

### Issue: Email not sending
**Solution:**
```bash
# Check Gmail app password is correct
# Less secure apps must be OFF
# 2FA must be ON
# Use app-specific password
```

### Issue: File uploads fail
**Solution:**
```bash
# Check AWS S3 credentials
# Check bucket permissions
# Check IAM user has S3 access
```

---

## 📊 Monitoring

### Setup CloudWatch (Optional)
```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb
```

### Simple Monitoring Script
```bash
# Create monitoring script
nano ~/monitor.sh
```

```bash
#!/bin/bash
echo "=== Server Status ==="
echo "CPU Usage: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}')%"
echo "Memory: $(free -h | grep Mem | awk '{print $3 "/" $2}')"
echo "Disk: $(df -h / | tail -1 | awk '{print $3 "/" $2 " (" $5 ")"}')"
echo "Backend Status: $(pm2 status shackles-api | grep online)"
echo "Nginx Status: $(sudo systemctl is-active nginx)"
echo "Redis Status: $(redis-cli ping)"
```

```bash
chmod +x ~/monitor.sh
./monitor.sh  # Run anytime to check status
```

---

## 💰 Cost Optimization

### AWS Free Tier Limits (12 months)
- ✅ EC2: 750 hours/month (t2.micro)
- ✅ EBS: 30 GB storage
- ✅ Data Transfer: 15 GB outbound
- ✅ S3: 5 GB storage, 20,000 GET requests
- ✅ Route 53: 50 queries/month (hosted zone costs $0.50/month)

### Stay Within Free Tier
1. Use only 1 t2.micro instance
2. Store large files in S3 (use signed URLs)
3. Use MongoDB Atlas free tier (512 MB)
4. Enable CloudFront caching (optional)
5. Monitor usage in AWS Billing Dashboard

---

## 🚀 Quick Deployment Checklist

- [ ] EC2 instance launched (t2.micro)
- [ ] Security groups configured (ports 22, 80, 443, 5000)
- [ ] Node.js, Nginx, Redis installed
- [ ] Backend uploaded and running via PM2
- [ ] Frontend build uploaded to Nginx
- [ ] Route 53 DNS records created (A records)
- [ ] SSL certificate installed (Certbot)
- [ ] Environment variables configured
- [ ] MongoDB Atlas connection working
- [ ] Test all features working
- [ ] Monitoring setup

---

## 📞 Post-Deployment

### Share These URLs:
- **Website:** https://www.shackles.online
- **API:** https://www.shackles.online/api
- **Health Check:** https://www.shackles.online/api/health

### Backup Strategy
```bash
# Setup daily database backups
crontab -e
# Add: 0 2 * * * mongodump --uri="$MONGODB_URI" --out=/home/ubuntu/backups/$(date +\%Y\%m\%d)
```

---

## 🎉 You're Live!

Your SHACKLES 25-26 symposium website is now:
- ✅ Live at https://www.shackles.online
- ✅ Running on AWS Free Tier
- ✅ Secured with HTTPS
- ✅ Monitored via PM2
- ✅ Auto-scaling ready

**Total Time:** ~30-45 minutes  
**Total Cost:** ~$0.50/month (Route 53 hosted zone only)

---

## 📚 Additional Resources

- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt (Certbot)](https://certbot.eff.org/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

---

**Need Help?** 
- Check PM2 logs: `pm2 logs`
- Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- Monitor resources: `pm2 monit`
- Test backend: `curl http://localhost:5000/api/health`

**Happy Deploying! 🚀**
