#!/bin/bash
# Install Nginx
sudo yum update -y
sudo yum install nginx -y

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Create Directory
sudo mkdir -p /var/www/mticket
sudo chown -R ec2-user:ec2-user /var/www/mticket

# Create Nginx Config
sudo bash -c 'cat > /etc/nginx/conf.d/mticket.conf <<EOF
server {
    listen 80;
    server_name _;
    root /var/www/mticket;
    index index.html;

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF'

# Remove default config if it exists
sudo rm -f /etc/nginx/conf.d/default.conf
sudo mv /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
sudo bash -c 'cat > /etc/nginx/nginx.conf <<EOF
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log;
pid /run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    log_format  main  "\$remote_addr - \$remote_user [\$time_local] \"\$request\" "
                      "\$status \$body_bytes_sent \"\$http_referer\" "
                      "\"\$http_user_agent\" \"\$http_x_forwarded_for\"";
    access_log  /var/log/nginx/access.log  main;
    sendfile        on;
    keepalive_timeout  65;
    include /etc/nginx/conf.d/*.conf;
}
EOF'

# Copy artifacts (Requires them to be in home dir first)
# Assumes we SCP dist to /home/ec2-user/frontend_dist
if [ -d "/home/ec2-user/frontend_dist" ]; then
    cp -r /home/ec2-user/frontend_dist/* /var/www/mticket/
fi

# Set Permissions
sudo chmod -R 755 /var/www/mticket

# Restart Nginx
sudo systemctl restart nginx
echo "Frontend Deployment Complete!"
