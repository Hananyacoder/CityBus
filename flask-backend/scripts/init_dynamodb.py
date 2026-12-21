"""
Creates the CityBus DynamoDB tables (citybus-buses, citybus-routes, citybus-alerts)
and seeds initial sample data when run against AWS DynamoDB or DynamoDB Local.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from botocore.exceptions import ClientError
from config import Config
from services.aws_clients import get_dynamodb_client
from services.dynamodb_service import DynamoDBService, _LOCAL_STORE


TABLE_DEFINITIONS = [
    (Config.DYNAMODB_TABLE_BUSES, "busId"),
    (Config.DYNAMODB_TABLE_ROUTES, "routeId"),
    (Config.DYNAMODB_TABLE_ALERTS, "alertId"),
]


def ensure_tables():
    client = get_dynamodb_client()
    existing = client.list_tables().get("TableNames", [])

    for table_name, pk in TABLE_DEFINITIONS:
        if table_name in existing:
            print(f"Table already exists: {table_name}")
            continue
        print(f"Creating DynamoDB table: {table_name} (PK={pk})...")
        try:
            client.create_table(
                TableName=table_name,
                KeySchema=[{"AttributeName": pk, "KeyType": "HASH"}],
                AttributeDefinitions=[{"AttributeName": pk, "AttributeType": "S"}],
                BillingMode="PAY_PER_REQUEST",
            )
            waiter = client.get_waiter("table_exists")
            waiter.wait(TableName=table_name)
            print(f"Created and active: {table_name}")
        except ClientError as exc:
            print(f"Failed creating {table_name}: {exc}")
            raise


def seed_initial_data():
    db = DynamoDBService(mode="aws")
    for bus in _LOCAL_STORE["buses"]:
        db.upsert_bus(bus)
    for route in _LOCAL_STORE["routes"]:
        db.create_route(route)
    print("Seeded sample CityBus records into DynamoDB.")


if __name__ == "__main__":
    ensure_tables()
    seed_initial_data()
