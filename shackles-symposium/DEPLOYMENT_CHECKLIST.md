# 📋 Pre-Deployment Checklist - SHACKLES 25-26

## ✅ Complete This Before Deployment

### 🔐 1. Security & Credentials

- [ ] **JWT Secret Generated**
  ```powershell
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```
  Copy output to `.env.production` → `JWT_SECRET`

- [ ] **Admin Password Changed**
  - Edit `.env.production` → `ADMIN_PASSWORD`
  - Use strong password (min 12 chars, mixed case, numbers, symbols)

- [ ] **SSH Key Saved**
  - Download `shackles-key.pem` from AWS
  - Store securely (you cannot download it again!)
  - Location: `_______________________________`

---

### 📧 2. Email Configuration

- [ ] **Gmail App Password Created**
  1. Go to: https://myaccount.google.com/apppasswords
  2. Enable 2FA first if not enabled
  3. Create app password for "Mail"
  4. Copy 16-char password to `.env.production` → `EMAIL_PASSWORD`
  
- [ ] **Test Email Address:** `_______________________________`

---

### 💳 3. Payment Gateway

- [ ] **Razorpay Account Created**
  - Website: https://dashboard.razorpay.com

- [ ] **Live API Keys Obtained**
  - [ ] Key ID (starts with `rzp_live_`): `_______________________________`
  - [ ] Key Secret: `_______________________________`
  - Add to `.env.production`

- [ ] **Webhook URL Configured**
  - URL: `https://www.shackles.online/api/payments/webhook`
  - Secret: (Generate in Razorpay dashboard)

- [ ] **Test Payment Mode**
  - [ ] Use test keys for initial testing
  - [ ] Switch to live keys before actual launch

---

### 🗄️ 4. Database Setup

- [ ] **MongoDB Atlas Account Created**
  - Website: https://cloud.mongodb.com

- [ ] **Free Cluster Created**
  - Region: Mumbai (ap-south-1) - closest to your EC2
  - Tier: M0 (FREE)

- [ ] **Database User Created**
  - Username: `_______________________________`
  - Password: `_______________________________`
  - Role: Read & Write to any database

- [ ] **Network Access Configured**
  - Add IP: `0.0.0.0/0` (allow from anywhere)
  - OR add specific EC2 IP after launch

- [ ] **Connection String Copied**
  - Format: `mongodb+srv://user:pass@cluster.mongodb.net/shackles_prod`
  - Add to `.env.production` → `MONGODB_URI`

---

### ☁️ 5. AWS S3 Setup

- [ ] **S3 Bucket Created**
  - Name: `shackles-uploads-prod`
  - Region: `ap-south-1` (Mumbai)
  - Public access: Block all (use signed URLs)

- [ ] **IAM User Created**
  - Name: `shackles-s3-user`
  - Policy: AmazonS3FullAccess

- [ ] **Access Keys Generated**
  - Access Key ID: `_______________________________`
  - Secret Access Key: `_______________________________`
  - Add to `.env.production`

- [ ] **Bucket Policy Set** (Optional for public uploads):
  ```json
  {
    "Version": "2012-10-17",
    "Statement": [{
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::shackles-uploads-prod/*"
    }]
  }
  ```

---

### 🌐 6. Domain & DNS

- [ ] **Domain Registered in Route 53**
  - Domain: `shackles.online` ✅
  - Cost: ~$12/year + $0.50/month hosting

- [ ] **Hosted Zone Exists**
  - Check at: AWS Console → Route 53 → Hosted Zones
  - Zone ID: `_______________________________`

- [ ] **Nameservers Configured** (if domain bought elsewhere)
  - Point domain to Route 53 nameservers

---

### 🖥️ 7. AWS EC2 Ready

- [ ] **AWS Account Has Free Tier**
  - Check at: AWS Billing Dashboard
  - Free tier valid for 12 months from signup

- [ ] **Region Selected**
  - Recommended: `ap-south-1` (Mumbai)
  - Reason: Closest to India

- [ ] **Know Your Public IP Range**
  - Find yours: https://whatismyipaddress.com
  - IP: `_______________________________`
  - Needed for SSH security group

---

### 📦 8. Application Ready

- [ ] **Frontend Builds Successfully**
  ```powershell
  cd frontend
  npm install
  npm run build
  ```
  - No errors? ✅

- [ ] **Backend Dependencies Installed**
  ```powershell
  cd backend
  npm install
  ```
  - No errors? ✅

- [ ] **Environment File Complete**
  - File: `backend/.env.production`
  - All values filled (no `YOUR_XXX_HERE` placeholders)

- [ ] **Test Locally First**
  ```powershell
  # Backend
  cd backend
  npm start
  
  # Frontend (new terminal)
  cd frontend
  npm run dev
  ```
  - Everything works? ✅

---

### 📝 9. Documentation

- [ ] **Deployment Guide Read**
  - File: `AWS_DEPLOYMENT_GUIDE.md`
  - Understand all steps

- [ ] **Commands Ready**
  - PowerShell ready (not CMD)
  - SSH client available

- [ ] **Backup Plan**
  - Know how to rollback if needed
  - Keep old code until new version stable

---

### 👥 10. Team Communication

- [ ] **Team Notified About Deployment**
  - Date: `_______________________________`
  - Time: `_______________________________`
  - Expected downtime: ~10-15 minutes

- [ ] **Support Email Ready**
  - For user issues after launch
  - Email: `_______________________________`

- [ ] **Announcement Prepared**
  - Social media posts ready
  - Email to registered users
  - Website banner/popup

---

### 🧪 11. Testing Checklist (After Deployment)

Prepare test scenarios:
- [ ] User Registration Flow
  - Test email: `_______________________________`
  - Test phone: `_______________________________`

- [ ] Login/Logout
- [ ] Password Reset
- [ ] Event Registration
- [ ] Payment Gateway (test mode first!)
- [ ] File Upload (screenshots)
- [ ] Admin Dashboard
- [ ] QR Code Generation
- [ ] Email Notifications
- [ ] Mobile Responsiveness

---

### 💰 12. Cost Monitoring

- [ ] **AWS Budget Alert Set**
  1. AWS Console → Billing → Budgets
  2. Create budget: $5/month
  3. Alert at 80% threshold
  4. Email: `_______________________________`

- [ ] **Free Tier Usage Dashboard**
  - Check daily at: AWS Console → Billing → Free Tier

- [ ] **Expected Costs**
  - EC2 (t2.micro): $0 (free tier)
  - EBS (30GB): $0 (free tier)
  - Route 53 Hosted Zone: $0.50/month
  - S3 Storage: $0 (free tier 5GB)
  - **Total: ~$0.50/month** ✅

---

### 🚨 13. Emergency Contacts

- [ ] **AWS Support** (if needed)
  - Plan: Basic (free)
  - Response: 24 hours

- [ ] **Domain Registrar Support**
- [ ] **Razorpay Support:** support@razorpay.com
- [ ] **MongoDB Atlas Support:** support@mongodb.com

- [ ] **Your Tech Team:**
  - Developer: `_______________________________`
  - Phone: `_______________________________`
  - Backup: `_______________________________`

---

### 📱 14. Monitoring Setup

- [ ] **PM2 Monitoring**
  - Email for alerts: `_______________________________`

- [ ] **UptimeRobot** (Optional - FREE)
  - Website: https://uptimerobot.com
  - Monitor: https://www.shackles.online
  - Alert if site down > 5 minutes

- [ ] **Google Analytics** (Optional)
  - Track visitor stats
  - ID: `_______________________________`

---

### ⏰ 15. Deployment Day Schedule

**Recommended Deployment Time:** Late night / Early morning (low traffic)

```
11:00 PM - Start deployment
11:05 PM - EC2 launched
11:15 PM - Server setup complete
11:20 PM - Application deployed
11:25 PM - DNS configured
11:30 PM - SSL installed
11:35 PM - Testing begins
12:00 AM - Go Live!
12:15 AM - Monitor for issues
01:00 AM - All clear / Sleep!
```

Your chosen time: `_______________________________`

---

## 🎯 Final Verification

Before you start deployment, confirm:

1. ✅ All credentials are correct and saved
2. ✅ `.env.production` file is complete
3. ✅ Frontend builds without errors
4. ✅ Backend runs without errors
5. ✅ MongoDB Atlas cluster is accessible
6. ✅ AWS account has payment method attached
7. ✅ Team is notified
8. ✅ You have at least 1 hour of uninterrupted time
9. ✅ Backup of current code exists
10. ✅ Coffee/tea ready ☕

---

## 🚀 Ready to Deploy?

If all above items are checked, proceed to:

1. **Quick Deploy:** `QUICK_DEPLOY.md` (15 min)
2. **Full Guide:** `AWS_DEPLOYMENT_GUIDE.md` (45 min)

---

## 📞 Need Help?

If stuck at any point:
1. Check `AWS_DEPLOYMENT_GUIDE.md` → Troubleshooting section
2. View PM2 logs: `pm2 logs shackles-api`
3. View Nginx logs: `sudo tail -f /var/log/nginx/error.log`
4. Search error message online
5. Ask in developer community

---

**Remember:** 
- Take your time
- Read error messages carefully
- Don't panic if something fails
- You can always start over
- Keep this checklist handy

**Good luck! 🎉**

---

## 📝 Notes Section

Use this space for important notes during deployment:

```
_______________________________________________________________

_______________________________________________________________

_______________________________________________________________

_______________________________________________________________

_______________________________________________________________

_______________________________________________________________
```

---

**Deployment Date:** `_______________________________`  
**Deployed By:** `_______________________________`  
**Status:** `_______________________________`  
**Live URL:** https://www.shackles.online
