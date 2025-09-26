#!/bin/bash

# Generate SSL Certificate for Ubuntu/Linux

echo "🔐 Generating SSL Certificate for HTTPS..."

# Create ssl directory if it doesn't exist
mkdir -p ssl

# Generate self-signed certificate using OpenSSL
echo "Generating self-signed certificate..."
openssl req -x509 -newkey rsa:4096 -keyout ssl/server.key -out ssl/server.crt -days 365 -nodes \
    -subj "/C=TH/ST=Bangkok/L=Bangkok/O=Development/OU=IT/CN=localhost" \
    -addext "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1"

if [ $? -eq 0 ]; then
    echo "✅ SSL certificate generated successfully!"
    echo ""
    echo "Certificate files created:"
    echo "- ssl/server.key (private key)"
    echo "- ssl/server.crt (certificate)"
    echo ""
    echo "Set proper permissions..."
    chmod 600 ssl/server.key
    chmod 644 ssl/server.crt
    echo "✅ Permissions set correctly"
else
    echo "❌ Failed to generate SSL certificate"
    exit 1
fi