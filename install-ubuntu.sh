#!/bin/bash

# MS SQL Server Version Checker - Ubuntu Installation Script

echo "🐧 Installing MS SQL Server Version Checker on Ubuntu..."
echo "=================================================="

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js (using NodeSource repository for latest LTS)
echo "📦 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install additional dependencies
echo "📦 Installing additional dependencies..."
sudo apt-get install -y build-essential git curl wget unzip

# Install OpenSSL (usually pre-installed but ensure it's available)
echo "🔐 Checking OpenSSL installation..."
if ! command -v openssl &> /dev/null; then
    echo "Installing OpenSSL..."
    sudo apt-get install -y openssl
else
    echo "OpenSSL is already installed"
fi

# Install PM2 for process management (optional but recommended for production)
echo "🔧 Installing PM2 process manager..."
sudo npm install -g pm2

# Check Node.js version
echo "✅ Node.js version:"
node --version
npm --version

echo ""
echo "🎉 Installation completed!"
echo ""
echo "Next steps:"
echo "1. Clone or copy your project files to Ubuntu"
echo "2. Navigate to project directory"
echo "3. Run: npm install"
echo "4. Copy .env.example to .env and configure your settings"
echo "5. Run: npm start"
echo ""
echo "For production deployment, consider using:"
echo "- pm2 start server.js --name mssql-checker"
echo "- Setup nginx reverse proxy"
echo "- Configure firewall (ufw)"
echo ""