import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from routes.task_routes import task_bp

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))


def create_app():
    """Create and configure the Flask application for TaskFlow."""
    app = Flask(__name__)
    raw_origins = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    cors_origins = [
        origin.strip() for origin in raw_origins.split(",") if origin.strip()
    ]
    CORS(app, resources={r"/api/*": {"origins": cors_origins}})

    app.register_blueprint(task_bp, url_prefix="/api")

    @app.errorhandler(400)
    def handle_bad_request(_error):
        return jsonify({"success": False, "message": "Invalid input"}), 400

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"success": False, "message": "Resource not found"}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_error):
        return jsonify({"success": False, "message": "Method not allowed"}), 405

    @app.errorhandler(500)
    def handle_internal_error(_error):
        return jsonify({"success": False, "message": "Internal server error"}), 500

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "False").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
