import sys
from pathlib import Path
import unittest
from unittest.mock import MagicMock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from services.dynamodb_service import DynamoDBService
from services.sns_service import SNSService


class CityBusFlaskTestCase(unittest.TestCase):
    def setUp(self):
        self.db = DynamoDBService(mode="local")
        self.mock_sns_client = MagicMock()
        self.mock_sns_client.publish.return_value = {"MessageId": "sns-test-msg-001"}
        self.mock_sns_client.subscribe.return_value = {"SubscriptionArn": "pending confirmation"}
        self.sns = SNSService(mode="aws", client=self.mock_sns_client)
        # Provide a fake topic ARN for SNS publish test
        import config
        config.Config.SNS_TOPIC_ARN = "arn:aws:sns:ap-south-1:123456789012:citybus-alerts"

        self.app = create_app(db_service=self.db, sns_service=self.sns)
        self.client = self.app.test_client()

    def test_health_endpoint(self):
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["success"])
        self.assertIn("dynamodb", data)
        self.assertIn("iam", data)

    def test_list_and_filter_buses(self):
        resp = self.client.get("/api/buses?operator=APSRTC")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["success"])
        self.assertGreaterEqual(data["count"], 1)
        for bus in data["buses"]:
            self.assertEqual(bus["operatorType"], "APSRTC")

    def test_create_update_location_and_delete_bus(self):
        create_resp = self.client.post(
            "/api/buses",
            json={
                "busId": "test-bus-999",
                "busNumber": "CB-999",
                "operator": "CityBus Test Express",
                "operatorType": "Private",
                "city": "Kadapa",
            },
        )
        self.assertEqual(create_resp.status_code, 201)

        loc_resp = self.client.put(
            "/api/buses/test-bus-999/location",
            json={"latitude": 14.48, "longitude": 78.83, "speedKmh": 45, "status": "Active"},
        )
        self.assertEqual(loc_resp.status_code, 200)
        self.assertEqual(loc_resp.get_json()["bus"]["latitude"], 14.48)

        del_resp = self.client.delete("/api/buses/test-bus-999")
        self.assertEqual(del_resp.status_code, 200)

    def test_publish_alert_and_subscribe_sns(self):
        resp = self.client.post(
            "/api/alerts",
            json={
                "title": "Test Delay Notice",
                "message": "Bus CB-104 delayed by 5 mins.",
                "routeCode": "R-01",
                "severity": "warning",
            },
        )
        self.assertEqual(resp.status_code, 201)
        data = resp.get_json()
        self.assertTrue(data["sns"]["published"])
        self.assertEqual(data["sns"]["messageId"], "sns-test-msg-001")
        self.mock_sns_client.publish.assert_called_once()

        sub_resp = self.client.post(
            "/api/alerts/subscribe",
            json={"protocol": "email", "endpoint": "passenger@example.com"},
        )
        self.assertEqual(sub_resp.status_code, 201)
        self.assertTrue(sub_resp.get_json()["subscription"]["subscribed"])


if __name__ == "__main__":
    unittest.main()
