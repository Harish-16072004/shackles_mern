# 🚀 QUICK START DEPLOYMENT - 15 Minutes to Live!

## ⚡ Super Fast Deployment Steps

### 1️⃣ Build Frontend (2 min)
```powershell
cd "c:\Users\Harish J\Desktop\shackles-master\shackles-symposium\frontend"
npm run build
```

### 2️⃣ Launch EC2 (3 min)
- AWS Console → EC2 → Launch Instance
- Ubuntu 22.04 LTS, t2.micro
- Create key pair: `shackles-key.pem` → **SAVE IT!**
- Security: Allow ports 22, 80, 443, 5000
- Launch → Note **Public IP**

### 3️⃣ Connect to EC2 (1 min)
```powershell
ssh -i "shackles-key.pem" ubuntu@YOUR_EC2_IP
```

### 4️⃣ Setup Server (3 min)
```bash
# Copy-paste this entire block:
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && \
sudo apt update && sudo apt install -y nodejs nginx redis-server && \
sudo npm install -g pm2 && \
sudo systemctl start nginx redis-server && \
sudo systemctl enable nginx redis-server && \
mkdir -p ~/shackles
```

### 5️⃣ Upload Files (2 min)
**On Windows:**
```powershell
# Edit backend/.env.production with real credentials first!
# Then upload:
scp -i "shackles-key.pem" -r backend ubuntu@YOUR_EC2_IP:~/shackles/
scp -i "shackles-key.pem" -r frontend/dist ubuntu@YOUR_EC2_IP:~/shackles/frontend-build
```

### 6️⃣ Start Backend (1 min)
**On EC2:**
```bash
cd ~/shackles/backend
npm install --production
pm2 start src/server.js --name shackles-api
pm2 save
pm2 startup
```

### 7️⃣ Configure Nginx (2 min)
```bash
sudo tee /etc/nginx/sites-available/shackles > /dev/null <<'EOF'
server {
    listen 80;
    server_name shackles.online www.shackles.online;
    
    location / {
        root /home/ubuntu/shackles/frontend-build;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    client_max_body_size 10M;
}
EOF

sudo ln -sf /etc/nginx/sites-available/shackles /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

### 8️⃣ Setup DNS (1 min)
- Route 53 → shackles.online → Create Record
- Type: A, Name: (empty), Value: YOUR_EC2_IP
- Type: A, Name: www, Value: YOUR_EC2_IP

### 9️⃣ Install SSL - OPTIONAL (2 min)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d shackles.online -d www.shackles.online
```

### 🎉 DONE! Visit: https://www.shackles.online

---

## 🔍 Quick Checks

```bash
# Check backend
pm2 status
curl http://localhost:5000/api/health

# Check frontend
ls ~/shackles/frontend-build/

# Check Nginx
sudo nginx -t
sudo systemctl status nginx

# View logs
pm2 logs shackles-api
```

---

## ⚠️ MUST DO Before Going Live

1. ✅ Change JWT_SECRET in .env (use random 64+ chars)
2. ✅ Update ADMIN_PASSWORD in .env
3. ✅ Add EC2 IP to MongoDB Atlas whitelist
4. ✅ Use Razorpay LIVE keys (not test)
5. ✅ Setup Gmail app password (not regular password)
6. ✅ Test all features: register, login, payments
7. ✅ Setup S3 bucket and IAM user

---

## 🆘 Emergency Commands

```bash
# Backend crashed? Restart it:
pm2 restart shackles-api

# Nginx error? Check logs:
sudo tail -f /var/log/nginx/error.log

# Out of memory? Check usage:
free -h
pm2 monit

# Need to update code?
cd ~/shackles/backend
git pull  # if using git
pm2 restart shackles-api
```

---

## 📱 Share With Team

**Website:** https://www.shackles.online  
**API:** https://www.shackles.online/api  
**Admin Panel:** https://www.shackles.online/admin  

---

**Total Time:** ~15 minutes  
**Cost:** FREE (12 months AWS Free Tier)  
**SSL:** FREE (Let's Encrypt)  

🎉 **SHACKLES 25-26 IS LIVE!**
