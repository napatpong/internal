# Ubuntu Deployment Guide

## MS SQL Server Version Checker - Ubuntu Deployment

Complete guide to deploy the MS SQL Server Version Checker application on Ubuntu Server.

## 🔧 Prerequisites

### System Requirements
- Ubuntu 18.04 LTS or newer
- Minimum 1GB RAM
- Node.js 16.x or newer
- Network access to MS SQL Server
- Root or sudo access

### Optional Requirements
- Nginx (for reverse proxy)
- PM2 (for process management)
- Domain name and SSL certificate (for production)

## 🚀 Quick Installation

### Method 1: Automatic Installation

```bash
# Download and run the installation script
wget https://your-repo/install-ubuntu.sh
chmod +x install-ubuntu.sh
./install-ubuntu.sh
```

### Method 2: Manual Installation

1. **Update system and install Node.js:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt-get install -y nodejs build-essential git openssl
   ```

2. **Clone/Copy project files:**
   ```bash
   # If using git
   git clone https://your-repo.git mssql-version-checker
   cd mssql-version-checker
   
   # Or copy files from Windows
   scp -r /path/to/project ubuntu@your-server:/home/ubuntu/mssql-version-checker
   ```

3. **Install dependencies:**
   ```bash
   cd mssql-version-checker
   npm install
   ```

4. **Configure environment:**
   ```bash
   cp .env.ubuntu .env
   nano .env  # Edit with your settings
   ```

5. **Generate SSL certificate:**
   ```bash
   chmod +x generate-ssl.sh
   ./generate-ssl.sh
   ```

6. **Start the application:**
   ```bash
   npm start
   ```

## ⚙️ Configuration

### Environment Variables (.env)

```bash
# Database Configuration
DB_SERVER=172.16.0.3      # Your SQL Server IP
DB_PORT=1433
DB_USER=your_username
DB_PASSWORD=your_password
DB_DATABASE=your_database
DB_ENCRYPT=false

# Server Configuration
PORT=3000
HTTPS_PORT=8443
NODE_ENV=production

# Ubuntu-specific
BEHIND_PROXY=false        # Set true if using nginx
LOG_LEVEL=info
```

### SQL Server Connection

Make sure your SQL Server accepts connections from the Ubuntu server:

1. **Configure SQL Server:**
   ```sql
   -- Enable TCP/IP protocol
   -- Configure firewall to allow port 1433
   -- Create user with appropriate permissions
   ```

2. **Test connection from Ubuntu:**
   ```bash
   telnet your-sql-server 1433
   ```

## 🔄 Process Management

### Option 1: systemd Service

```bash
# Create service file
sudo nano /etc/systemd/system/mssql-version-checker.service

# Start service
sudo systemctl enable mssql-version-checker
sudo systemctl start mssql-version-checker

# Check status
sudo systemctl status mssql-version-checker

# View logs
sudo journalctl -u mssql-version-checker -f
```

### Option 2: PM2 Process Manager

```bash
# Install PM2
sudo npm install -g pm2

# Start application
npm run pm2-start

# Other PM2 commands
pm2 status
pm2 logs mssql-version-checker
pm2 restart mssql-version-checker
pm2 stop mssql-version-checker

# Auto-start on system boot
pm2 startup
pm2 save
```

## 🌐 Reverse Proxy Setup (Optional)

### Install and Configure Nginx

1. **Install Nginx:**
   ```bash
   sudo apt install nginx
   ```

2. **Configure site:**
   ```bash
   sudo cp nginx.conf /etc/nginx/sites-available/mssql-checker
   sudo ln -s /etc/nginx/sites-available/mssql-checker /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

3. **Update firewall:**
   ```bash
   sudo ufw allow 'Nginx Full'
   ```

## 🔐 SSL/TLS Configuration

### Self-Signed Certificate (Development)

The application automatically generates a self-signed certificate. For production, use a valid SSL certificate.

### Let's Encrypt (Production)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

## 🔥 Firewall Configuration

```bash
# Enable UFW
sudo ufw enable

# Allow necessary ports
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw allow 8443/tcp    # Application HTTPS (if direct access needed)

# Check status
sudo ufw status
```

## 📊 Monitoring and Logs

### Application Logs

```bash
# systemd logs
sudo journalctl -u mssql-version-checker -f

# PM2 logs
pm2 logs mssql-version-checker

# Application log files
tail -f logs/combined.log
tail -f logs/err.log
```

### System Monitoring

```bash
# Resource usage
htop
free -h
df -h

# Network connections
netstat -tulpn | grep :8443
ss -tulpn | grep :8443
```

## 🚨 Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   sudo lsof -i :8443
   sudo killall node
   ```

2. **Database connection failed:**
   ```bash
   # Check connectivity
   telnet your-sql-server 1433
   
   # Check firewall
   sudo ufw status
   ```

3. **SSL certificate issues:**
   ```bash
   # Regenerate certificate
   rm -rf ssl/
   ./generate-ssl.sh
   ```

4. **Permission issues:**
   ```bash
   # Fix file permissions
   chmod 600 ssl/server.key
   chmod 644 ssl/server.crt
   chown -R ubuntu:ubuntu /home/ubuntu/mssql-version-checker
   ```

### Health Checks

```bash
# Check application status
curl -k https://localhost:8443/health

# Check database connection
curl -k https://localhost:8443/api/test-connection
```

## 🔄 Updates and Maintenance

### Update Application

```bash
# Stop service
sudo systemctl stop mssql-version-checker

# Update code
git pull origin main  # or copy new files

# Install new dependencies
npm install

# Restart service
sudo systemctl start mssql-version-checker
```

### Backup

```bash
# Backup configuration and certificates
tar -czf backup-$(date +%Y%m%d).tar.gz .env ssl/ logs/

# Restore
tar -xzf backup-20241015.tar.gz
```

## 📈 Performance Optimization

### Node.js Optimization

```bash
# Increase Node.js memory limit
node --max-old-space-size=4096 server.js

# Enable production optimizations
NODE_ENV=production npm start
```

### System Optimization

```bash
# Increase file descriptor limits
echo "* soft nofile 65536" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 65536" | sudo tee -a /etc/security/limits.conf

# Optimize TCP settings
echo "net.core.somaxconn = 65536" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

## 🔒 Security Considerations

1. **Keep system updated:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

2. **Secure SSH:**
   - Use key-based authentication
   - Disable root login
   - Change default SSH port

3. **Configure fail2ban:**
   ```bash
   sudo apt install fail2ban
   sudo systemctl enable fail2ban
   ```

4. **Database security:**
   - Use strong passwords
   - Limit database user permissions
   - Enable SQL Server encryption if needed

## 📞 Support

For issues specific to Ubuntu deployment:

1. Check system logs: `sudo journalctl -xe`
2. Verify network connectivity: `ping your-sql-server`
3. Test application endpoints: `curl -k https://localhost:8443/health`
4. Review configuration files: `.env`, `ecosystem.config.json`

---

**Happy Deploying! 🐧🚀**