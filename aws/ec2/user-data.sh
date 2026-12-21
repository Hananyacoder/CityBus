#!/bin/bash
# EC2 User Data bootstrap script for CityBus Python Flask + DynamoDB + SNS backend
# Target OS: Amazon Linux 2023 (attach the CityBus EC2 IAM Instance Profile before launching)

set -euo pipefail

dnf update -y
dnf install -y python3 python3-pip nginx git

APP_DIR="/opt/citybus/flask-backend"
mkdir -p /opt/citybus

# If deploying from your repo, clone or copy flask-backend into /opt/citybus/flask-backend
# Example: git clone https://github.com/<your-org>/CityBus.git /opt/citybus

cd "${APP_DIR}"
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# Configure production environment variables (uses EC2 IAM Role — no static AWS keys)
cat << 'EOF' > "${APP_DIR}/.env"
FLASK_HOST=127.0.0.1
FLASK_PORT=5001
FLASK_DEBUG=false
CORS_ORIGIN=http://localhost:5173
AWS_REGION=ap-south-1
AWS_MODE=aws
DYNAMODB_TABLE_BUSES=citybus-buses
DYNAMODB_TABLE_ROUTES=citybus-routes
DYNAMODB_TABLE_ALERTS=citybus-alerts
SNS_TOPIC_ARN=arn:aws:sns:ap-south-1:123456789012:citybus-alerts
EOF

# Install systemd unit and Nginx reverse proxy
cp /opt/citybus/aws/ec2/citybus-flask.service /etc/systemd/system/citybus-flask.service
cp /opt/citybus/aws/ec2/nginx-citybus.conf /etc/nginx/conf.d/citybus.conf

systemctl daemon-reload
systemctl enable --now citybus-flask
systemctl enable --now nginx
