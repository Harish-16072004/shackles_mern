#!/bin/bash
# SHACKLES 25-26 - EC2 Server Setup Script
# Run this script after connecting to your EC2 instance

set -e  # Exit on error

echo "🚀 Starting SHACKLES 25-26 Server Setup..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 18 LTS
echo "📦 Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Nginx
echo "📦 Installing Nginx..."
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Install Redis
echo "📦 Installing Redis..."
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Install PM2
echo "📦 Installing PM2 globally..."
sudo npm install -g pm2

# Install Certbot for SSL
echo "📦 Installing Certbot..."
sudo apt install -y certbot python3-certbot-nginx

# Create application directory
echo "📁 Creating application directory..."
mkdir -p ~/shackles
cd ~/shackles

# Install Git (optional, for future updates)
echo "📦 Installing Git..."
sudo apt install -y git

# Configure Firewall (UFW)
echo "🔒 Configuring firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Display versions
echo ""
echo "✅ Installation Complete! Versions:"
echo "-----------------------------------"
node --version
npm --version
nginx -v
redis-server --version
pm2 --version
echo ""

# Display next steps
echo "📋 Next Steps:"
echo "1. Upload your backend folder to ~/shackles/backend"
echo "2. Upload your frontend/dist to ~/shackles/frontend-build"
echo "3. Create .env file in backend directory"
echo "4. Run: cd ~/shackles/backend && npm install --production"
echo "5. Run: pm2 start src/server.js --name shackles-api"
echo "6. Configure Nginx (see deployment guide)"
echo "7. Setup SSL with: sudo certbot --nginx -d shackles.online -d www.shackles.online"
echo ""
echo "🎉 Server is ready for deployment!"
