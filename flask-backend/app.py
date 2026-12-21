from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
from services.aws_clients import check_iam_identity
from services.dynamodb_service import DynamoDBService
from services.sns_service import SNSService


def create_app(db_service=None, sns_service=None):
    app = Flask(__name__)
    CORS(app, origins=[Config.CORS_ORIGIN, "http://localhost:5173"], supports_credentials=True)

    db = db_service or DynamoDBService()
    sns = sns_service or SNSService()

    @app.get("/api/health")
    def health():
        return jsonify(
            {
                "success": True,
                "service": "CityBus Python Flask AWS API",
                "awsMode": Config.AWS_MODE,
                "region": Config.AWS_REGION,
                "iam": check_iam_identity(),
                "dynamodb": db.health_check(),
                "snsConfigured": bool(Config.SNS_TOPIC_ARN),
            }
        ), 200

    # -------- BUSES (DynamoDB) --------
    @app.get("/api/buses")
    def list_buses():
        buses = db.list_buses(
            city=request.args.get("city"),
            operator=request.args.get("operator"),
            route_id=request.args.get("routeId"),
            status=request.args.get("status"),
        )
        return jsonify({"success": True, "count": len(buses), "buses": buses}), 200

    @app.get("/api/buses/<bus_id>")
    def get_bus(bus_id):
        bus = db.get_bus(bus_id)
        if not bus:
            return jsonify({"success": False, "message": "Bus not found"}), 404
        return jsonify({"success": True, "bus": bus}), 200

    @app.post("/api/buses")
    def create_or_update_bus():
        data = request.get_json(silent=True) or {}
        if not data.get("busNumber") or not data.get("operator"):
            return jsonify({"success": False, "message": "busNumber and operator are required"}), 400
        bus = db.upsert_bus(data)
        return jsonify({"success": True, "bus": bus}), 201

    @app.put("/api/buses/<bus_id>/location")
    def update_bus_location(bus_id):
        data = request.get_json(silent=True) or {}
        if data.get("latitude") is None or data.get("longitude") is None:
            return jsonify({"success": False, "message": "latitude and longitude are required"}), 400

        updated = db.update_bus_location(
            bus_id=bus_id,
            latitude=data["latitude"],
            longitude=data["longitude"],
            speed_kmh=data.get("speedKmh"),
            status=data.get("status"),
            eta=data.get("estimatedArrivalTime"),
        )
        if not updated:
            return jsonify({"success": False, "message": "Bus not found"}), 404
        return jsonify({"success": True, "bus": updated}), 200

    @app.delete("/api/buses/<bus_id>")
    def delete_bus(bus_id):
        removed = db.delete_bus(bus_id)
        if not removed:
            return jsonify({"success": False, "message": "Bus not found"}), 404
        return jsonify({"success": True, "message": "Bus deleted"}), 200

    # -------- ROUTES (DynamoDB) --------
    @app.get("/api/routes")
    def list_routes():
        routes = db.list_routes()
        return jsonify({"success": True, "count": len(routes), "routes": routes}), 200

    @app.post("/api/routes")
    def create_route():
        data = request.get_json(silent=True) or {}
        if not data.get("code") or not data.get("name"):
            return jsonify({"success": False, "message": "code and name are required"}), 400
        route = db.create_route(data)
        return jsonify({"success": True, "route": route}), 201

    # -------- ALERTS (DynamoDB + Amazon SNS) --------
    @app.get("/api/alerts")
    def list_alerts():
        alerts = db.list_alerts()
        return jsonify({"success": True, "count": len(alerts), "alerts": alerts}), 200

    @app.post("/api/alerts")
    def publish_alert():
        data = request.get_json(silent=True) or {}
        title = (data.get("title") or "").strip()
        message = (data.get("message") or "").strip()
        if not title or not message:
            return jsonify({"success": False, "message": "title and message are required"}), 400

        route_code = data.get("routeCode", "ALL")
        severity = data.get("severity", "info")

        sns_result = sns.publish_alert(
            title=title,
            message=message,
            route_code=route_code,
            severity=severity,
        )
        alert = db.save_alert(
            {"title": title, "message": message, "routeCode": route_code, "severity": severity},
            sns_message_id=sns_result.get("messageId"),
        )
        return jsonify({"success": True, "alert": alert, "sns": sns_result}), 201

    @app.post("/api/alerts/subscribe")
    def subscribe_alert():
        data = request.get_json(silent=True) or {}
        protocol = (data.get("protocol") or "email").strip().lower()
        endpoint = (data.get("endpoint") or "").strip()
        if not endpoint:
            return jsonify({"success": False, "message": "endpoint (email or phone) is required"}), 400

        try:
            result = sns.subscribe_endpoint(protocol=protocol, endpoint=endpoint)
            return jsonify({"success": True, "subscription": result}), 201
        except ValueError as exc:
            return jsonify({"success": False, "message": str(exc)}), 400

    @app.errorhandler(404)
    def handle_404(_err):
        return jsonify({"success": False, "message": "Endpoint not found"}), 404

    @app.errorhandler(500)
    def handle_500(err):
        return jsonify({"success": False, "message": str(err)}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)
