from botocore.exceptions import BotoCoreError, ClientError
from config import Config
from services.aws_clients import get_sns_client


class SNSService:
    """Publishes CityBus alerts and manages passenger subscriptions via Amazon SNS."""

    def __init__(self, mode=None, client=None):
        self.mode = mode or Config.AWS_MODE
        self._client = client

    @property
    def client(self):
        if self._client is None:
            self._client = get_sns_client()
        return self._client

    def publish_alert(self, title, message, route_code="ALL", severity="info"):
        if self.mode != "aws" or not Config.SNS_TOPIC_ARN:
            return {
                "published": False,
                "mode": "local-simulated",
                "messageId": None,
                "note": "SNS simulated locally. Set AWS_MODE=aws and SNS_TOPIC_ARN to publish via Amazon SNS.",
            }

        try:
            response = self.client.publish(
                TopicArn=Config.SNS_TOPIC_ARN,
                Subject=f"[CityBus {severity.upper()}] {title}"[:100],
                Message=f"Route: {route_code}\nSeverity: {severity}\n\n{message}",
                MessageAttributes={
                    "routeCode": {"DataType": "String", "StringValue": route_code},
                    "severity": {"DataType": "String", "StringValue": severity},
                },
            )
            return {
                "published": True,
                "mode": "aws-sns",
                "messageId": response.get("MessageId"),
                "topicArn": Config.SNS_TOPIC_ARN,
            }
        except (BotoCoreError, ClientError) as exc:
            return {
                "published": False,
                "mode": "aws-sns",
                "error": str(exc),
            }

    def subscribe_endpoint(self, protocol, endpoint):
        if protocol not in ("email", "sms"):
            raise ValueError("Protocol must be 'email' or 'sms'.")

        if self.mode != "aws" or not Config.SNS_TOPIC_ARN:
            return {
                "subscribed": False,
                "mode": "local-simulated",
                "protocol": protocol,
                "endpoint": endpoint,
                "note": "Subscription recorded in preview mode. Connect AWS SNS topic to send confirmation.",
            }

        response = self.client.subscribe(
            TopicArn=Config.SNS_TOPIC_ARN,
            Protocol=protocol,
            Endpoint=endpoint,
        )
        return {
            "subscribed": True,
            "mode": "aws-sns",
            "subscriptionArn": response.get("SubscriptionArn"),
            "protocol": protocol,
            "endpoint": endpoint,
        }
