#!/bin/bash

# Update system
sudo yum update -y

# Install Java 21 (Corretto)
sudo yum install java-21-amazon-corretto -y

# Install Nginx
sudo yum install nginx -y

# Create app directory
sudo mkdir -p /var/www/mticket
sudo chown -R ec2-user:ec2-user /var/www/mticket

# Move frontend files
# Assumes frontend_dist was uploaded to /home/ec2-user/frontend_dist
if [ -d "/home/ec2-user/frontend_dist" ]; then
    cp -r /home/ec2-user/frontend_dist/* /var/www/mticket/
fi

# Configure Nginx
cat <<EOF | sudo tee /etc/nginx/conf.d/mticket.conf
server {
    listen 80;
    server_name _;

    root /var/www/mticket;
    index index.html;

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:8081/api/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
EOF

# Fix permissions for Nginx to read the files
sudo chmod -R 755 /var/www/mticket

# Remove default nginx config if it interferes (often in nginx.conf or default.conf)
sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.bak 2>/dev/null

# Start Nginx
sudo systemctl enable nginx
sudo systemctl restart nginx

# Stop existing backend if running
pkill -f backend-0.0.1-SNAPSHOT.jar

# Start Backend
# Using explicit path to java 21 just in case, though it should be default
nohup java -jar /home/ec2-user/backend-0.0.1-SNAPSHOT.jar > /home/ec2-user/app.log 2>&1 &

echo "Deployment Script Completed!"
