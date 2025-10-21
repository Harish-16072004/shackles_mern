# 🚀 AWS Parameter Store Deployment Guide

## ✅ What We've Completed

1. ✅ Created all 20 parameters in AWS Parameter Store
2. ✅ Installed AWS SDK (`@aws-sdk/client-ssm`)
3. ✅ Created `parameterStore.js` service
4. ✅ Updated `server.js` to load secrets from Parameter Store
5. ✅ Created secure `.env.production` (no secrets)
6. ✅ Committed and pushed to GitHub

---

## 📋 Next Steps: Deploy to EC2

### **Phase 1: Create IAM Role** (5 minutes)

#### **1. Go to IAM Console**
```
AWS Console → IAM → Roles → Create role
```

#### **2. Configure Role**
- **Trusted entity**: AWS service
- **Use case**: EC2
- Click "Next"

#### **3. Attach Policies**

**Option A: Quick Setup (Recommended for testing)**
- Search and attach: `AmazonSSMReadOnlyAccess`

**Option B: Secure Setup (Recommended for production)**
- Click "Create policy" → JSON → Paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ssm:GetParameter",
        "ssm:GetParameters",
        "ssm:GetParametersByPath"
      ],
      "Resource": "arn:aws:ssm:ap-south-1:YOUR_ACCOUNT_ID:parameter/shackles/prod/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "kms:Decrypt"
      ],
      "Resource": "*"
    }
  ]
}
```

Replace `YOUR_ACCOUNT_ID` with your AWS account ID.

#### **4. Name the Role**
- Role name: `ShacklesEC2ParameterStoreRole`
- Description: "Allows EC2 to read Parameter Store secrets"
- Click "Create role"

---

### **Phase 2: Launch EC2 Instance** (10 minutes)

#### **1. Go to EC2 Console**
```
AWS Console → EC2 → Launch instance
```

#### **2. Configure Instance**

**Name**: `shackles-production-server`

**Application and OS Images (AMI)**: 
- Ubuntu Server 22.04 LTS (Free tier eligible)

**Instance type**: 
- `t2.medium` (recommended for production - 4GB RAM)
- or `t2.small` (testing - 2GB RAM)

**Key pair**: 
- Create new or use existing `.pem` key
- **IMPORTANT**: Download and save securely!

**Network settings**:
- Create security group allowing:
  - SSH (22) - Your IP only
  - HTTP (80) - Anywhere
  - HTTPS (443) - Anywhere
  - Custom TCP (3001) - Anywhere (backend)
  - Custom TCP (5173) - Anywhere (frontend, temporary)

**Advanced Details** ⭐ **CRITICAL**:
- Scroll down to **IAM instance profile**
- Select **ShacklesEC2ParameterStoreRole**

**Storage**: 
- 20 GB gp3 (Free tier: 30 GB)

#### **3. Launch Instance**
- Click "Launch instance"
- Wait ~2 minutes for instance to start

#### **4. Note Your Instance Details**
- Public IPv4 address: `____.____.____.____`
- Public IPv4 DNS: `ec2-___-___-___-___.ap-south-1.compute.amazonaws.com`

---

### **Phase 3: Connect and Install Dependencies** (15 minutes)

#### **1. Connect via SSH**

**Windows (PowerShell)**:
```powershell
# Set permissions (first time only)
icacls "path\to\your-key.pem" /inheritance:r /grant:r "$($env:USERNAME):(R)"

# Connect
ssh -i "path\to\your-key.pem" ubuntu@your-ec2-public-ip
```

**macOS/Linux**:
```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

#### **2. Update System**
```bash
sudo apt update && sudo apt upgrade -y
```

#### **3. Install Node.js 20.x**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

#### **4. Install Docker & Docker Compose**
```bash
# Install Docker
sudo apt install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify
docker --version
docker-compose --version

# Apply group changes (logout and login, or use newgrp)
newgrp docker
```

#### **5. Install PM2** (Process Manager)
```bash
sudo npm install -g pm2

# Verify
pm2 --version
```

#### **6. Install Nginx** (Web Server)
```bash
sudo apt install -y nginx

# Start and enable
sudo systemctl start nginx
sudo systemctl enable nginx

# Verify
sudo systemctl status nginx
```

---

### **Phase 4: Deploy Application** (20 minutes)

#### **1. Clone Repository**
```bash
cd /home/ubuntu
git clone https://github.com/Harish-16072004/shackles_mern.git
cd shackles_mern/shackles-symposium
```

#### **2. Set Up Backend**

```bash
cd backend

# Install dependencies
npm install

# Copy production environment file
cp .env.production .env

# Test Parameter Store access
NODE_ENV=production node test-parameter-store.js
```

**Expected output**:
```
🧪 Testing AWS Parameter Store Access
══════════════════════════════════════════════════════════════════════
Test 1: Loading all parameters from /shackles/prod...
🔐 Loading secrets from AWS Parameter Store...
✅ Successfully loaded 20 parameters from Parameter Store

Test 2: Verifying key parameters exist...
  ✅ MONGODB_URI: Found (151 characters)
  ✅ JWT_SECRET: Found (128 characters)
  ✅ EMAIL_PASSWORD: Found (16 characters)
  ✅ AWS_ACCESS_KEY_ID: Found (20 characters)
  ✅ AWS_SECRET_ACCESS_KEY: Found (40 characters)
  ✅ REDIS_PASSWORD: Found (28 characters)
  ✅ GOOGLE_PRIVATE_KEY: Found (1704 characters)

✅ All required parameters loaded successfully!
🎉 Parameter Store is configured correctly!
```

If you see errors, check:
- IAM role attached to EC2
- Parameters created in correct region (ap-south-1)
- Parameter names match `/shackles/prod/parameter-name`

#### **3. Start Redis with Docker**

```bash
cd /home/ubuntu/shackles_mern/shackles-symposium

# Start Redis container
docker-compose -f docker/docker-compose.yml up -d redis

# Verify Redis is running
docker ps
docker logs shackles-redis
```

#### **4. Start Backend with PM2**

```bash
cd /home/ubuntu/shackles_mern/shackles-symposium/backend

# Start in production mode
NODE_ENV=production pm2 start src/server.js --name shackles-backend

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Run the command it outputs (starts with 'sudo env...')

# Check logs
pm2 logs shackles-backend
```

**Expected logs**:
```
🔐 Production mode detected - loading secrets from AWS Parameter Store...
🔐 Loading secrets from AWS Parameter Store...
✅ Successfully loaded 20 parameters from Parameter Store
✅ Secrets loaded successfully

🚀 SHACKLES 25-26 BACKEND SERVER
══════════════════════════════════════════════════════════════════════
  ⚡ Server:      http://localhost:5000
  🌍 Environment: production
  📊 Database:    Connected
  🔒 CORS:        https://shackles.online,https://www.shackles.online
```

#### **5. Set Up Frontend**

```bash
cd /home/ubuntu/shackles_mern/shackles-symposium/frontend

# Install dependencies
npm install

# Update backend URL for production
cat > .env.production << EOF
VITE_API_URL=http://your-ec2-ip:5000
EOF

# Build for production
npm run build

# Serve with PM2
pm2 serve dist 5173 --name shackles-frontend --spa
pm2 save

# Check status
pm2 status
```

---

### **Phase 5: Configure Nginx** (10 minutes)

#### **1. Create Nginx Configuration**

```bash
sudo nano /etc/nginx/sites-available/shackles
```

**Paste this configuration**:

```nginx
server {
    listen 80;
    server_name your-ec2-ip your-domain.com;  # Replace with your values

    # Frontend - Serve React app
    location / {
        root /home/ubuntu/shackles_mern/shackles-symposium/frontend/dist;
        try_files $uri $uri/ /index.html;
        
        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }

    # Backend API - Proxy to Express server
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
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # File uploads
    client_max_body_size 10M;
}
```

#### **2. Enable Site**

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/shackles /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### **3. Test Your Application**

Open in browser:
```
http://your-ec2-ip
```

You should see your Shackles application! 🎉

---

### **Phase 6: Set Up Domain (Optional)** (15 minutes)

#### **1. Point Domain to EC2**

In your domain registrar (GoDaddy, Namecheap, etc.):

**A Records**:
```
Type: A
Name: @
Value: your-ec2-ip
TTL: 300

Type: A
Name: www
Value: your-ec2-ip
TTL: 300
```

#### **2. Install SSL Certificate (Let's Encrypt)**

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# - Enter email
# - Agree to terms
# - Redirect HTTP to HTTPS (choose option 2)

# Test auto-renewal
sudo certbot renew --dry-run
```

Your site is now live with HTTPS! 🔒

---

## 🔧 Management Commands

### **Check Application Status**
```bash
pm2 status
pm2 logs shackles-backend
pm2 logs shackles-frontend
```

### **Restart Application**
```bash
pm2 restart shackles-backend
pm2 restart shackles-frontend
```

### **Update Code**
```bash
cd /home/ubuntu/shackles_mern/shackles-symposium
git pull origin master

# Backend
cd backend
npm install
pm2 restart shackles-backend

# Frontend
cd ../frontend
npm install
npm run build
pm2 restart shackles-frontend
```

### **Check Redis**
```bash
docker ps
docker logs shackles-redis
```

### **Update Parameters in Parameter Store**
```
AWS Console → Systems Manager → Parameter Store
→ Select parameter → Actions → Edit
→ Update value → Save changes
```

Then restart backend:
```bash
pm2 restart shackles-backend
```

---

## 🔒 Security Best Practices

### **1. Rotate Secrets** (IMPORTANT!)

Since your secrets were exposed in Git, **rotate them now**:

#### **MongoDB Password**
```
MongoDB Atlas → Database Access → Edit user → Change password
→ Update in Parameter Store: /shackles/prod/mongodb-uri
```

#### **AWS Access Keys**
```
AWS IAM → Users → Your user → Security credentials
→ Create new access key → Deactivate old key
→ Update in Parameter Store:
  - /shackles/prod/aws-access-key-id
  - /shackles/prod/aws-secret-access-key
```

#### **JWT Secret**
```bash
# Generate new secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Update in Parameter Store: /shackles/prod/jwt-secret
```

#### **Email Password**
```
Google Account → Security → App Passwords
→ Create new app password
→ Update in Parameter Store: /shackles/prod/email-password
```

After updating, restart backend:
```bash
pm2 restart shackles-backend
```

### **2. Restrict Security Group**

Update EC2 security group to allow SSH only from your IP:
```
EC2 → Security Groups → Select your group
→ Edit inbound rules
→ SSH (22): Change "Anywhere" to "My IP"
```

### **3. Enable CloudWatch Logs**

Monitor your application:
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

---

## 📊 Cost Breakdown

### **Free Tier (First 12 months)**
- EC2 t2.micro: FREE (750 hours/month)
- Parameter Store: FREE (10,000 API calls/month)
- Data transfer: FREE (first 15 GB/month)

### **After Free Tier**
- EC2 t2.medium: ~$33/month (Mumbai region)
- Parameter Store: $0 (within free tier)
- MongoDB Atlas: $0 (Free tier M0)
- Domain + SSL: $0 (Let's Encrypt)

**Total**: ~$33/month

---

## 🐛 Troubleshooting

### **Backend won't start**
```bash
# Check logs
pm2 logs shackles-backend --lines 50

# Common issues:
# 1. Parameter Store access denied
#    → Check IAM role attached to EC2
# 2. MongoDB connection failed
#    → Check MongoDB Atlas allows EC2 IP
# 3. Redis not available
#    → Check docker ps, start with: docker-compose up -d redis
```

### **Cannot access Parameter Store**
```bash
# Test IAM role
aws sts get-caller-identity

# Should show:
# "Arn": "arn:aws:sts:::assumed-role/ShacklesEC2ParameterStoreRole/..."

# If not, check:
# 1. IAM role attached to EC2 instance
# 2. Region is correct (ap-south-1)
```

### **Frontend shows 404**
```bash
# Check Nginx
sudo nginx -t
sudo systemctl status nginx

# Check frontend build
ls -la /home/ubuntu/shackles_mern/shackles-symposium/frontend/dist

# Rebuild if needed
cd /home/ubuntu/shackles_mern/shackles-symposium/frontend
npm run build
pm2 restart shackles-frontend
```

---

## ✅ Final Checklist

- [ ] IAM role created and attached to EC2
- [ ] All 20 parameters created in Parameter Store
- [ ] EC2 instance launched with correct security group
- [ ] Dependencies installed (Node.js, Docker, PM2, Nginx)
- [ ] Repository cloned
- [ ] Parameter Store test passed
- [ ] Redis running in Docker
- [ ] Backend started with PM2
- [ ] Frontend built and served
- [ ] Nginx configured and running
- [ ] Application accessible via browser
- [ ] Domain configured (optional)
- [ ] SSL certificate installed (optional)
- [ ] Secrets rotated (CRITICAL!)

---

## 🎉 Success!

Your SHACKLES application is now:
- ✅ Running on AWS EC2
- ✅ Using Parameter Store for secure secrets management
- ✅ Serving via Nginx
- ✅ Auto-starting on reboot (PM2)
- ✅ Production-ready!

**Test your application**: `http://your-ec2-ip` or `https://yourdomain.com`

---

## 📞 Need Help?

If you encounter issues:
1. Check the troubleshooting section above
2. Review PM2 logs: `pm2 logs`
3. Check system logs: `sudo journalctl -u nginx -n 50`
4. Verify Parameter Store access: `node test-parameter-store.js`

**Happy Deploying! 🚀**
