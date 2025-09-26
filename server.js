const express = require('express');
const sql = require('mssql');
const path = require('path');
const https = require('https');
const http = require('http');
const fs = require('fs');
const { exec } = require('child_process');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Force HTTPS redirect middleware
app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
        // In development, redirect from HTTP to HTTPS
        if (req.secure === false && process.env.NODE_ENV !== 'development-http-only') {
            return res.redirect(301, `https://${req.get('Host').replace(/:\d+/, `:${HTTPS_PORT}`)}${req.url}`);
        }
    }
    next();
});

// MS SQL Server configuration with self-signed certificate support
const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'master',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false, // Use encryption
        trustServerCertificate: true, // Trust self-signed certificates
        enableArithAbort: true,
        connectTimeout: 60000,
        requestTimeout: 60000
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Global connection pool
let poolPromise;

// Initialize connection pool
async function initializePool() {
    try {
        poolPromise = new sql.ConnectionPool(config);
        await poolPromise.connect();
        console.log('✅ Connected to MS SQL Server successfully');
        return poolPromise;
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        throw err;
    }
}

// Route to get SQL Server version
app.get('/api/version', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                @@VERSION as FullVersion,
                SERVERPROPERTY('ProductVersion') as ProductVersion,
                SERVERPROPERTY('ProductLevel') as ProductLevel,
                SERVERPROPERTY('Edition') as Edition,
                SERVERPROPERTY('ServerName') as ServerName,
                SERVERPROPERTY('MachineName') as MachineName,
                SERVERPROPERTY('InstanceName') as InstanceName,
                SERVERPROPERTY('Collation') as Collation,
                GETDATE() as CurrentDateTime
        `);
        
        const versionInfo = result.recordset[0];
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: versionInfo
        });
    } catch (err) {
        console.error('Error getting SQL Server version:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve SQL Server version',
            details: err.message
        });
    }
});

// Route to test connection
app.get('/api/test-connection', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT 1 as TestConnection, GETDATE() as CurrentTime');
        
        res.json({
            success: true,
            message: 'Connection successful',
            timestamp: new Date().toISOString(),
            data: result.recordset[0]
        });
    } catch (err) {
        console.error('Connection test failed:', err);
        res.status(500).json({
            success: false,
            error: 'Connection test failed',
            details: err.message
        });
    }
});

// Route to get database list
app.get('/api/databases', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                name as DatabaseName,
                database_id as DatabaseId,
                create_date as CreateDate,
                collation_name as Collation
            FROM sys.databases 
            WHERE database_id > 4  -- Exclude system databases
            ORDER BY name
        `);
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            count: result.recordset.length,
            data: result.recordset
        });
    } catch (err) {
        console.error('Error getting database list:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve database list',
            details: err.message
        });
    }
});

// Serve main HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.version
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: err.message
    });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully');
    if (poolPromise) {
        await poolPromise.close();
        console.log('Database connections closed');
    }
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down gracefully');
    if (poolPromise) {
        await poolPromise.close();
        console.log('Database connections closed');
    }
    process.exit(0);
});

// Function to load existing SSL certificate
function loadSSLCertificate() {
    return new Promise((resolve, reject) => {
        const certPath = path.join(__dirname, 'ssl');
        
        // Try different certificate files (prioritize existing ones)
        const certOptions = [
            { keyFile: path.join(certPath, 'itc.in.th.key'), certFile: path.join(certPath, 'itc.in.th.crt') }
        ];

        // Check which certificate files exist
        for (const option of certOptions) {
            if (fs.existsSync(option.keyFile) && fs.existsSync(option.certFile)) {
                console.log(`📜 Using existing SSL certificate: ${path.basename(option.certFile)}`);
                resolve(option);
                return;
            }
        }

        // If no certificates found, create ssl directory and reject
        if (!fs.existsSync(certPath)) {
            fs.mkdirSync(certPath, { recursive: true });
        }
        
        reject(new Error('No SSL certificate files found. Please place your certificate files in the ssl/ folder:\n' +
                        '- ssl/itc.in.th.key and ssl/itc.in.th.crt'));
    });
}



// Start server
async function startServer() {
    try {
        // Initialize database connection
        await initializePool();

        // Load existing SSL certificate
        const { keyFile, certFile } = await loadSSLCertificate();

        // HTTPS server options
        const httpsOptions = {
            key: fs.readFileSync(keyFile),
            cert: fs.readFileSync(certFile)
        };

        // Start HTTPS server
        const httpsServer = https.createServer(httpsOptions, app);
        httpsServer.listen(HTTPS_PORT, () => {
            console.log(`🔒 HTTPS Server is running on https://localhost:${HTTPS_PORT}`);
        });

        // Start HTTP server (for redirects)
        const httpServer = http.createServer((req, res) => {
            // Redirect all HTTP traffic to HTTPS
            res.writeHead(301, { 
                'Location': `https://${req.headers.host.replace(/:\d+/, `:${HTTPS_PORT}`)}${req.url}`
            });
            res.end();
        });
        
        httpServer.listen(PORT, () => {
            console.log(`🚀 HTTP Server is running on http://localhost:${PORT} (redirects to HTTPS)`);
        });

        console.log(`📊 MS SQL Version Checker ready!`);
        console.log(`🔧 Configuration:`);
        console.log(`   - HTTP Port: ${PORT} (redirects to HTTPS)`);
        console.log(`   - HTTPS Port: ${HTTPS_PORT}`);
        console.log(`   - SQL Server: ${config.server}:${config.port}`);
        console.log(`   - Database: ${config.database}`);
        console.log(`   - Trust Self-Signed Cert: ${config.options.trustServerCertificate}`);
        console.log(`   - Encryption: ${config.options.encrypt}`);
        console.log(`🌐 Access the application at: https://localhost:${HTTPS_PORT}`);

    } catch (err) {
        console.error('❌ Failed to start server:', err.message);
        process.exit(1);
    }
}

// Start the application
startServer();