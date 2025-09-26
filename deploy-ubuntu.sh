#!/bin/bash

# MS SQL Server Version Checker - Ubuntu Deployment Script

echo "🚀 Deploying MS SQL Server Version Checker on Ubuntu..."
echo "======================================================"

# Set variables
APP_NAME="mssql-version-checker"
APP_USER="ubuntu"
APP_DIR="/home/$APP_USER/$APP_NAME"

# Create application directory
echo "📁 Creating application directory..."
sudo mkdir -p $APP_DIR
sudo chown $APP_USER:$APP_USER $APP_DIR

# Navigate to app directory
cd $APP_DIR

# Install dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Create logs directory
echo "📋 Creating logs directory..."
mkdir -p logs

# Copy environment configuration
echo "⚙️  Setting up environment configuration..."
if [ ! -f .env ]; then
    cp .env.ubuntu .env
    echo "Please edit .env file with your database configuration:"
    echo "nano .env"
fi

# Generate SSL certificate if not exists
echo "🔐 Setting up SSL certificate..."
if [ ! -f ssl/server.crt ] || [ ! -f ssl/server.key ]; then
    chmod +x generate-ssl.sh
    ./generate-ssl.sh
fi

# Set up systemd service (alternative to PM2)
echo "🔧 Setting up systemd service..."
sudo tee /etc/systemd/system/$APP_NAME.service > /dev/null <<EOF
[Unit]
Description=MS SQL Server Version Checker
Documentation=https://github.com/your-repo
After=network.target

[Service]
Type=simple
User=$APP_USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=$APP_NAME
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

# Enable and start the service
echo "▶️  Starting the service..."
sudo systemctl daemon-reload
sudo systemctl enable $APP_NAME
sudo systemctl start $APP_NAME

# Check service status
echo "🔍 Checking service status..."
sudo systemctl status $APP_NAME

# Set up UFW firewall rules
echo "🔥 Setting up firewall rules..."
sudo ufw allow 22/tcp       # SSH
sudo ufw allow 80/tcp       # HTTP
sudo ufw allow 443/tcp      # HTTPS
sudo ufw allow 3000/tcp     # Node.js HTTP (optional, for direct access)
sudo ufw allow 8443/tcp     # Node.js HTTPS (optional, for direct access)

echo ""
echo "🎉 Deployment completed!"
echo ""
echo "Next steps:"
echo "1. Edit .env file: nano .env"
echo "2. Restart service: sudo systemctl restart $APP_NAME"
echo "3. Check logs: sudo journalctl -u $APP_NAME -f"
echo "4. Access application: https://your-server-ip:8443"
echo ""
echo "Useful commands:"
echo "- Start:   sudo systemctl start $APP_NAME"
echo "- Stop:    sudo systemctl stop $APP_NAME"
echo "- Status:  sudo systemctl status $APP_NAME"
echo "- Logs:    sudo journalctl -u $APP_NAME -f"
echo ""