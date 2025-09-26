# MS SQL Server Version Checker

A Node.js web application to connect to Microsoft SQL Server and display version information with support for self-signed certificates.

## Features

- 🔗 **Database Connection Testing** - Test connectivity to MS SQL Server
- 📊 **Version Information** - Display detailed SQL Server version and configuration
- 🗃️ **Database Listing** - Show all user databases with metadata
- ⚡ **Server Health Check** - Monitor Node.js application health
- 🔒 **Self-Signed Certificate Support** - Works with SSL/TLS self-signed certificates
- 🎨 **Modern Web Interface** - Responsive design with real-time updates

## Requirements

### Windows
- Node.js 16.0 or higher
- MS SQL Server (any version)
- Network access to SQL Server

### Ubuntu/Linux
- Ubuntu 18.04 LTS or newer
- Node.js 16.x or newer
- OpenSSL (usually pre-installed)
- Network access to SQL Server
- See [Ubuntu Deployment Guide](README-Ubuntu.md) for detailed instructions

## Installation

1. **Clone or download the project files**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure database connection:**
   - Copy `.env.example` to `.env`
   - Edit `.env` with your SQL Server details:
   ```
   DB_SERVER=your-sql-server
   DB_PORT=1433
   DB_USER=your-username
   DB_PASSWORD=your-password
   DB_DATABASE=master
   DB_ENCRYPT=true
   PORT=3000
   ```

4. **Start the application:**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `https://localhost:8443` (HTTPS) or `http://localhost:3000` (redirects to HTTPS)

## Ubuntu/Linux Installation

For Ubuntu Server deployment, see the comprehensive [Ubuntu Deployment Guide](README-Ubuntu.md).

**Quick Ubuntu setup:**
```bash
# Run installation script
wget https://your-repo/install-ubuntu.sh
chmod +x install-ubuntu.sh && ./install-ubuntu.sh

# Deploy application
chmod +x deploy-ubuntu.sh && ./deploy-ubuntu.sh
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_SERVER` | SQL Server hostname/IP | `localhost` |
| `DB_PORT` | SQL Server port | `1433` |
| `DB_USER` | Database username | `sa` |
| `DB_PASSWORD` | Database password | _(empty)_ |
| `DB_DATABASE` | Initial database | `master` |
| `DB_ENCRYPT` | Enable SSL/TLS encryption | `false` |
| `PORT` | HTTP server port (redirects to HTTPS) | `3000` |
| `HTTPS_PORT` | HTTPS server port | `8443` |
| `NODE_ENV` | Environment mode | `production` |

### Self-Signed Certificate Support

The application is configured to trust self-signed certificates by default:

```javascript
options: {
    encrypt: true,                    // Enable encryption
    trustServerCertificate: true,    // Trust self-signed certificates
    enableArithAbort: true
}
```

## API Endpoints

| Endpoint | Method | Description |
|----------|---------|-------------|
| `/` | GET | Web interface |
| `/api/version` | GET | SQL Server version information |
| `/api/test-connection` | GET | Test database connection |
| `/api/databases` | GET | List user databases |
| `/health` | GET | Application health status |

### Example API Response

**GET /api/version:**
```json
{
  "success": true,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "data": {
    "FullVersion": "Microsoft SQL Server 2019...",
    "ProductVersion": "15.0.4073.23",
    "ProductLevel": "RTM",
    "Edition": "Developer Edition (64-bit)",
    "ServerName": "MYSERVER\\SQLEXPRESS",
    "MachineName": "MYSERVER",
    "InstanceName": "SQLEXPRESS",
    "Collation": "SQL_Latin1_General_CP1_CI_AS",
    "CurrentDateTime": "2024-01-15T10:30:00.000Z"
  }
}
```

## SQL Server Configuration

### For SQL Server Authentication:

1. **Enable SQL Server Authentication:**
   - SQL Server Management Studio → Security → Logins
   - Enable "SQL Server and Windows Authentication mode"

2. **Create/Configure SQL User:**
   ```sql
   CREATE LOGIN your_user WITH PASSWORD = 'YourStrongPassword123!';
   GRANT VIEW SERVER STATE TO your_user;
   GRANT VIEW ANY DATABASE TO your_user;
   ```

### For Windows Authentication:

Update the configuration to use Windows Authentication:
```javascript
const config = {
    server: 'your-server',
    database: 'master',
    options: {
        encrypt: true,
        trustServerCertificate: true,
        trustedConnection: true  // Use Windows Authentication
    }
};
```

## SSL/TLS Configuration

### HTTPS Support

The application now supports HTTPS with automatic SSL certificate generation:

- **HTTPS Port:** 3443 (configurable via `HTTPS_PORT`)
- **HTTP Redirect:** All HTTP traffic is redirected to HTTPS
- **Self-Signed Certificate:** Automatically generated on first run

### SSL Certificate Generation

The application will automatically:
1. Check for existing SSL certificates in `ssl/` folder
2. Generate new self-signed certificate if none exists
3. Use OpenSSL if available, fallback to Node.js crypto if not

To manually generate certificates:
```bash
npm run generate-ssl
```

### Self-Signed Certificates

The application automatically trusts self-signed certificates for database connections. For the web interface, browsers will show a security warning for self-signed certificates - this is normal for development.

### Production SSL Certificates

For production environments with valid SSL certificates:

```javascript
options: {
    encrypt: true,
    trustServerCertificate: false,  // Validate certificate chain
    enableArithAbort: true
}
```

## Troubleshooting

### Common Connection Issues

1. **"Login failed" Error:**
   - Verify username and password
   - Check SQL Server authentication mode
   - Ensure user has necessary permissions

2. **"Network-related error":**
   - Verify server name and port
   - Check firewall settings
   - Ensure SQL Server Browser service is running

3. **SSL/Certificate Errors:**
   - Set `trustServerCertificate: true` for self-signed certificates
   - Verify SSL configuration on SQL Server

4. **Timeout Errors:**
   - Increase `connectTimeout` and `requestTimeout` values
   - Check network latency and stability

### Debug Mode

Enable detailed logging by setting environment variable:
```bash
DEBUG=mssql* npm start
```

## Development

### Project Structure
```
├── server.js              # Main application server
├── package.json           # Dependencies and scripts
├── .env.example          # Environment configuration template
├── .env                  # Your environment configuration
└── public/
    └── index.html        # Web interface
```

### Adding New Features

1. **New API Endpoints:** Add routes in `server.js`
2. **Frontend Features:** Modify `public/index.html`
3. **Database Queries:** Use the `mssql` library with connection pool

### Testing

Test individual components:

```bash
# Test connection
curl http://localhost:3000/api/test-connection

# Get version info
curl http://localhost:3000/api/version

# Check health
curl http://localhost:3000/health
```

## Security Considerations

- 🔐 **Never commit `.env` files** with real credentials
- 🛡️ **Use strong passwords** for SQL Server accounts
- 🔒 **Enable SSL/TLS** in production environments
- 🚫 **Limit database permissions** to minimum required
- 🔍 **Monitor connection logs** for suspicious activity

## License

MIT License - Feel free to use and modify as needed.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review SQL Server logs
3. Check Node.js console output
4. Verify network connectivity and firewall settings