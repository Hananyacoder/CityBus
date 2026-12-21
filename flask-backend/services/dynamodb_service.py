from datetime import datetime, timezone
from decimal import Decimal
import uuid
from botocore.exceptions import BotoCoreError, ClientError
from config import Config
from services.aws_clients import get_dynamodb_resource


def _to_dynamodb(value):
    if isinstance(value, float):
        return Decimal(str(value))
    if isinstance(value, dict):
        return {k: _to_dynamodb(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_to_dynamodb(v) for v in value]
    return value


def _from_dynamodb(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    if isinstance(value, dict):
        return {k: _from_dynamodb(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_from_dynamodb(v) for v in value]
    return value


# Local sample store used only when AWS_MODE=local (never disguised as live AWS).
_LOCAL_STORE = {
    "buses": [
        {
            "busId": "sim-bus-104",
            "busNumber": "CB-104",
            "registrationNumber": "AP-04-Z-1042",
            "operator": "APSRTC Kadapa Depot",
            "operatorType": "APSRTC",
            "city": "Kadapa",
            "routeId": "route-r01",
            "routeCode": "R-01",
            "startingPoint": "Kadapa RTC Complex",
            "destination": "Rajampet Bus Stand",
            "status": "Active",
            "latitude": 14.354,
            "longitude": 79.059,
            "speedKmh": 52,
            "estimatedArrivalTime": "03:40 PM",
            "updatedAt": "2026-12-21T08:00:00Z",
            "source": "local-sample",
        },
        {
            "busId": "sim-bus-208",
            "busNumber": "CB-208",
            "registrationNumber": "AP-04-Z-2089",
            "operator": "APSRTC Rajampet Depot",
            "operatorType": "APSRTC",
            "city": "Rajampet",
            "routeId": "route-r02",
            "routeCode": "R-02",
            "startingPoint": "Rajampet Bus Stand",
            "destination": "Kadapa RTC Complex",
            "status": "Delayed",
            "latitude": 14.304,
            "longitude": 79.095,
            "speedKmh": 28,
            "estimatedArrivalTime": "03:38 PM (Delayed +8m)",
            "updatedAt": "2026-12-21T08:00:00Z",
            "source": "local-sample",
        },
        {
            "busId": "sim-bus-312",
            "busNumber": "CB-312",
            "registrationNumber": "AP-04-P-3125",
            "operator": "CityBus Green Shuttle",
            "operatorType": "Private",
            "city": "Proddatur",
            "routeId": "route-r04",
            "routeCode": "R-04",
            "startingPoint": "Kadapa Railway Station",
            "destination": "Proddatur Bus Stand",
            "status": "Active",
            "latitude": 14.658,
            "longitude": 78.618,
            "speedKmh": 56,
            "estimatedArrivalTime": "03:50 PM",
            "updatedAt": "2026-12-21T08:00:00Z",
            "source": "local-sample",
        },
    ],
    "routes": [
        {
            "routeId": "route-r01",
            "code": "R-01",
            "name": "Kadapa - Rajampet Express",
            "city": "Kadapa",
            "operatorType": "APSRTC",
            "operator": "APSRTC Kadapa Depot",
            "startingPoint": "Kadapa RTC Complex",
            "destination": "Rajampet Bus Stand",
            "stops": [
                "Kadapa RTC Complex",
                "Seven Roads Circle",
                "Vontimitta Temple",
                "Nandalur Junction",
                "Rajampet Bus Stand",
            ],
            "status": "Active",
            "source": "local-sample",
        },
        {
            "routeId": "route-r04",
            "code": "R-04",
            "name": "Kadapa - Proddatur Commuter",
            "city": "Proddatur",
            "operatorType": "Private",
            "operator": "CityBus Green Shuttle",
            "startingPoint": "Kadapa Railway Station",
            "destination": "Proddatur Bus Stand",
            "stops": [
                "Kadapa Railway Station",
                "Seven Roads Circle",
                "Kamalapuram",
                "Proddatur Bus Stand",
            ],
            "status": "Active",
            "source": "local-sample",
        },
    ],
    "alerts": [
        {
            "alertId": "alert-sample-1",
            "title": "Route R-02 minor delay",
            "message": "Sample alert: Bus CB-208 delayed by 8 mins near Nandalur Junction.",
            "routeCode": "R-02",
            "severity": "warning",
            "createdAt": "2026-12-21T07:55:00Z",
            "snsMessageId": None,
            "source": "local-sample",
        }
    ],
}


class DynamoDBService:
    """Data access layer for Buses, Routes, and Alerts using Amazon DynamoDB."""

    def __init__(self, mode=None, resource=None):
        self.mode = mode or Config.AWS_MODE
        self._resource = resource

    @property
    def resource(self):
        if self._resource is None:
            self._resource = get_dynamodb_resource()
        return self._resource

    def _table(self, name):
        return self.resource.Table(name)

    def _now_iso(self):
        return datetime.now(timezone.utc).isoformat()

    # ---------- BUSES ----------
    def list_buses(self, city=None, operator=None, route_id=None, status=None):
        if self.mode != "aws":
            items = list(_LOCAL_STORE["buses"])
        else:
            resp = self._table(Config.DYNAMODB_TABLE_BUSES).scan()
            items = [_from_dynamodb(i) for i in resp.get("Items", [])]

        def matches(bus):
            if city and city != "All" and bus.get("city", "").lower() != city.lower():
                return False
            if operator and operator != "All":
                if operator in ("APSRTC", "Private"):
                    if bus.get("operatorType", "").lower() != operator.lower():
                        return False
                elif bus.get("operator", "").lower() != operator.lower():
                    return False
            if route_id and route_id != "All" and bus.get("routeId") != route_id:
                return False
            if status and status != "All" and bus.get("status", "").lower() != status.lower():
                return False
            return True

        return [b for b in items if matches(b)]

    def get_bus(self, bus_id):
        if self.mode != "aws":
            return next((b for b in _LOCAL_STORE["buses"] if b["busId"] == bus_id), None)
        resp = self._table(Config.DYNAMODB_TABLE_BUSES).get_item(Key={"busId": bus_id})
        item = resp.get("Item")
        return _from_dynamodb(item) if item else None

    def upsert_bus(self, payload):
        bus_id = payload.get("busId") or f"bus-{uuid.uuid4().hex[:8]}"
        item = {
            "busId": bus_id,
            "busNumber": payload["busNumber"],
            "registrationNumber": payload.get("registrationNumber", "AP-04-CB-0000"),
            "operator": payload["operator"],
            "operatorType": payload.get("operatorType", "Private"),
            "city": payload.get("city", "Kadapa"),
            "routeId": payload.get("routeId", "route-r01"),
            "routeCode": payload.get("routeCode", "R-01"),
            "startingPoint": payload.get("startingPoint", "Kadapa RTC Complex"),
            "destination": payload.get("destination", "Rajampet Bus Stand"),
            "status": payload.get("status", "Active"),
            "latitude": float(payload.get("latitude", 14.4673)),
            "longitude": float(payload.get("longitude", 78.8242)),
            "speedKmh": float(payload.get("speedKmh", 0)),
            "estimatedArrivalTime": payload.get("estimatedArrivalTime", "Scheduled"),
            "updatedAt": self._now_iso(),
            "source": "dynamodb" if self.mode == "aws" else "local-sample",
        }

        if self.mode != "aws":
            _LOCAL_STORE["buses"] = [b for b in _LOCAL_STORE["buses"] if b["busId"] != bus_id]
            _LOCAL_STORE["buses"].insert(0, item)
            return item

        self._table(Config.DYNAMODB_TABLE_BUSES).put_item(Item=_to_dynamodb(item))
        return item

    def update_bus_location(self, bus_id, latitude, longitude, speed_kmh=None, status=None, eta=None):
        updated_at = self._now_iso()
        if self.mode != "aws":
            for bus in _LOCAL_STORE["buses"]:
                if bus["busId"] == bus_id:
                    bus["latitude"] = float(latitude)
                    bus["longitude"] = float(longitude)
                    if speed_kmh is not None:
                        bus["speedKmh"] = float(speed_kmh)
                    if status:
                        bus["status"] = status
                    if eta:
                        bus["estimatedArrivalTime"] = eta
                    bus["updatedAt"] = updated_at
                    return bus
            return None

        expr_parts = ["latitude = :lat", "longitude = :lng", "updatedAt = :ts"]
        values = {
            ":lat": Decimal(str(latitude)),
            ":lng": Decimal(str(longitude)),
            ":ts": updated_at,
        }
        names = {}

        if speed_kmh is not None:
            expr_parts.append("speedKmh = :spd")
            values[":spd"] = Decimal(str(speed_kmh))
        if status:
            expr_parts.append("#st = :st")
            names["#st"] = "status"
            values[":st"] = status
        if eta:
            expr_parts.append("estimatedArrivalTime = :eta")
            values[":eta"] = eta

        kwargs = {
            "Key": {"busId": bus_id},
            "UpdateExpression": "SET " + ", ".join(expr_parts),
            "ExpressionAttributeValues": values,
            "ReturnValues": "ALL_NEW",
        }
        if names:
            kwargs["ExpressionAttributeNames"] = names

        resp = self._table(Config.DYNAMODB_TABLE_BUSES).update_item(**kwargs)
        attrs = resp.get("Attributes")
        return _from_dynamodb(attrs) if attrs else None

    def delete_bus(self, bus_id):
        if self.mode != "aws":
            before = len(_LOCAL_STORE["buses"])
            _LOCAL_STORE["buses"] = [b for b in _LOCAL_STORE["buses"] if b["busId"] != bus_id]
            return len(_LOCAL_STORE["buses"]) < before

        resp = self._table(Config.DYNAMODB_TABLE_BUSES).delete_item(
            Key={"busId": bus_id},
            ReturnValues="ALL_OLD",
        )
        return bool(resp.get("Attributes"))

    # ---------- ROUTES ----------
    def list_routes(self):
        if self.mode != "aws":
            return list(_LOCAL_STORE["routes"])
        resp = self._table(Config.DYNAMODB_TABLE_ROUTES).scan()
        return [_from_dynamodb(i) for i in resp.get("Items", [])]

    def create_route(self, payload):
        route_id = payload.get("routeId") or f"route-{uuid.uuid4().hex[:8]}"
        item = {
            "routeId": route_id,
            "code": payload["code"],
            "name": payload["name"],
            "city": payload.get("city", "Kadapa"),
            "operatorType": payload.get("operatorType", "APSRTC"),
            "operator": payload.get("operator", "APSRTC Kadapa Depot"),
            "startingPoint": payload.get("startingPoint", ""),
            "destination": payload.get("destination", ""),
            "stops": payload.get("stops", []),
            "status": payload.get("status", "Active"),
            "source": "dynamodb" if self.mode == "aws" else "local-sample",
        }

        if self.mode != "aws":
            _LOCAL_STORE["routes"].insert(0, item)
            return item

        self._table(Config.DYNAMODB_TABLE_ROUTES).put_item(Item=_to_dynamodb(item))
        return item

    # ---------- ALERTS ----------
    def list_alerts(self):
        if self.mode != "aws":
            return list(_LOCAL_STORE["alerts"])
        resp = self._table(Config.DYNAMODB_TABLE_ALERTS).scan()
        items = [_from_dynamodb(i) for i in resp.get("Items", [])]
        return sorted(items, key=lambda x: x.get("createdAt", ""), reverse=True)

    def save_alert(self, payload, sns_message_id=None):
        alert_id = f"alert-{uuid.uuid4().hex[:8]}"
        item = {
            "alertId": alert_id,
            "title": payload["title"],
            "message": payload["message"],
            "routeCode": payload.get("routeCode", "ALL"),
            "severity": payload.get("severity", "info"),
            "createdAt": self._now_iso(),
            "snsMessageId": sns_message_id,
            "source": "dynamodb" if self.mode == "aws" else "local-sample",
        }

        if self.mode != "aws":
            _LOCAL_STORE["alerts"].insert(0, item)
            return item

        self._table(Config.DYNAMODB_TABLE_ALERTS).put_item(Item=_to_dynamodb(item))
        return item

    def health_check(self):
        if self.mode != "aws":
            return {
                "engine": "local-sample-store",
                "connected": True,
                "tables": [
                    Config.DYNAMODB_TABLE_BUSES,
                    Config.DYNAMODB_TABLE_ROUTES,
                    Config.DYNAMODB_TABLE_ALERTS,
                ],
            }
        try:
            self._table(Config.DYNAMODB_TABLE_BUSES).table_status
            return {
                "engine": "aws-dynamodb",
                "connected": True,
                "region": Config.AWS_REGION,
                "table": Config.DYNAMODB_TABLE_BUSES,
            }
        except (BotoCoreError, ClientError) as exc:
            return {
                "engine": "aws-dynamodb",
                "connected": False,
                "error": str(exc),
            }
