import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


class Config:
    """Configuration for the CityBus Python Flask + AWS service."""

    FLASK_HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    FLASK_PORT = int(os.getenv("FLASK_PORT", "5001"))
    FLASK_DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:5173")

    # AWS & IAM (on EC2, boto3 automatically uses the attached IAM Instance Profile)
    AWS_REGION = os.getenv("AWS_REGION", "ap-south-1")
    AWS_MODE = os.getenv("AWS_MODE", "local")  # "aws" or "local"

    # DynamoDB
    DYNAMODB_TABLE_BUSES = os.getenv("DYNAMODB_TABLE_BUSES", "citybus-buses")
    DYNAMODB_TABLE_ROUTES = os.getenv("DYNAMODB_TABLE_ROUTES", "citybus-routes")
    DYNAMODB_TABLE_ALERTS = os.getenv("DYNAMODB_TABLE_ALERTS", "citybus-alerts")
    DYNAMODB_ENDPOINT_URL = os.getenv("DYNAMODB_ENDPOINT_URL") or None

    # Amazon SNS
    SNS_TOPIC_ARN = os.getenv("SNS_TOPIC_ARN", "")
