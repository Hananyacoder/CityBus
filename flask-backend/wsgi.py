from app import app

# Gunicorn entry point for EC2 systemd deployment:
# gunicorn --workers 3 --bind 127.0.0.1:5001 wsgi:app
if __name__ == "__main__":
    app.run()
