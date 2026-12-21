import boto3
from botocore.exceptions import BotoCoreError, NoCredentialsError
from config import Config


def get_dynamodb_resource():
    """Return a boto3 DynamoDB resource using EC2 IAM role or local endpoint."""
    kwargs = {"region_name": Config.AWS_REGION}
    if Config.DYNAMODB_ENDPOINT_URL:
        kwargs["endpoint_url"] = Config.DYNAMODB_ENDPOINT_URL
    return boto3.resource("dynamodb", **kwargs)


def get_dynamodb_client():
    """Return a boto3 DynamoDB low-level client."""
    kwargs = {"region_name": Config.AWS_REGION}
    if Config.DYNAMODB_ENDPOINT_URL:
        kwargs["endpoint_url"] = Config.DYNAMODB_ENDPOINT_URL
    return boto3.client("dynamodb", **kwargs)


def get_sns_client():
    """Return a boto3 SNS client using EC2 IAM instance profile credentials."""
    return boto3.client("sns", region_name=Config.AWS_REGION)


def check_iam_identity():
    """Verify whether AWS IAM credentials / EC2 instance role are available."""
    if Config.AWS_MODE != "aws":
        return {
            "mode": "local",
            "iamAuthenticated": False,
            "note": "Running in local sample mode (set AWS_MODE=aws on EC2 with an IAM role).",
        }

    try:
        sts = boto3.client("sts", region_name=Config.AWS_REGION)
        identity = sts.get_caller_identity()
        return {
            "mode": "aws",
            "iamAuthenticated": True,
            "account": identity.get("Account"),
            "arn": identity.get("Arn"),
        }
    except (NoCredentialsError, BotoCoreError) as exc:
        return {
            "mode": "aws",
            "iamAuthenticated": False,
            "error": str(exc),
        }
