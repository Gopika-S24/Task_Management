from datetime import datetime
from flask import Blueprint, current_app, jsonify, request
from mysql.connector import Error

from database import get_db_connection

task_bp = Blueprint("tasks", __name__)

ALLOWED_PRIORITIES = ("Low", "Medium", "High")
ALLOWED_STATUSES = ("Pending", "In Progress", "Completed")
MAX_TITLE_LENGTH = 100


def _serialize_task(row):
    """Convert a database task row into the API response dictionary format."""
    created_at = row.get("created_at")
    if isinstance(created_at, datetime):
        created_at = created_at.strftime("%Y-%m-%d %H:%M:%S")
    elif created_at is not None:
        created_at = str(created_at)

    return {
        "task_id": row["task_id"],
        "title": row["title"],
        "description": row["description"],
        "priority": row["priority"],
        "status": row["status"],
        "created_at": created_at,
    }


def _validate_task_payload(data, partial=False):
    """Validate create or update payload; return (cleaned_data, error_message)."""
    if not isinstance(data, dict) or (partial and len(data) == 0):
        return None, "Invalid request body"

    cleaned = {}

    if not partial or "title" in data:
        title = data.get("title")
        if not isinstance(title, str) or not title.strip():
            return None, "Title is required and must be a non-empty string"
        stripped_title = title.strip()
        if len(stripped_title) > MAX_TITLE_LENGTH:
            return None, f"Title must be at most {MAX_TITLE_LENGTH} characters"
        cleaned["title"] = stripped_title

    if "description" in data:
        description = data.get("description")
        if description is not None and not isinstance(description, str):
            return None, "Description must be a string"
        cleaned["description"] = description
    elif not partial:
        cleaned["description"] = ""

    if not partial or "priority" in data:
        priority = data.get("priority")
        if priority not in ALLOWED_PRIORITIES:
            return None, f"Priority must be one of: {', '.join(ALLOWED_PRIORITIES)}"
        cleaned["priority"] = priority

    if not partial or "status" in data:
        status = data.get("status")
        if status not in ALLOWED_STATUSES:
            return None, f"Status must be one of: {', '.join(ALLOWED_STATUSES)}"
        cleaned["status"] = status

    return cleaned, None


def _close_resources(cursor, conn):
    """Safely close database cursor and connection."""
    if cursor is not None:
        try:
            cursor.close()
        except Error:
            pass
    if conn is not None:
        try:
            conn.close()
        except Error:
            pass


@task_bp.route("/tasks", methods=["GET"])
def get_tasks():
    """Retrieve all tasks."""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT task_id, title, description, priority, status, created_at "
            "FROM tasks ORDER BY task_id ASC"
        )
        rows = cursor.fetchall()
        tasks = [_serialize_task(row) for row in rows]
        return jsonify({"success": True, "tasks": tasks}), 200
    except (Error, RuntimeError) as err:
        current_app.logger.exception("Database error in get_tasks: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    except Exception as err:
        current_app.logger.exception("Unexpected error in get_tasks: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    finally:
        _close_resources(cursor, conn)


@task_bp.route("/tasks", methods=["POST"])
def create_task():
    """Create a new task."""
    data = request.get_json(silent=True)
    cleaned, error_message = _validate_task_payload(data, partial=False)
    if error_message:
        return jsonify({"success": False, "message": error_message}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "INSERT INTO tasks (title, description, priority, status) "
            "VALUES (%s, %s, %s, %s)",
            (
                cleaned["title"],
                cleaned["description"],
                cleaned["priority"],
                cleaned["status"],
            ),
        )
        conn.commit()

        new_task_id = cursor.lastrowid
        cursor.execute(
            "SELECT task_id, title, description, priority, status, created_at "
            "FROM tasks WHERE task_id = %s",
            (new_task_id,),
        )
        created_row = cursor.fetchone()
        return (
            jsonify(
                {
                    "success": True,
                    "message": "Task created successfully",
                    "task": _serialize_task(created_row),
                }
            ),
            201,
        )
    except (Error, RuntimeError) as err:
        if conn is not None:
            try:
                conn.rollback()
            except Error:
                pass
        current_app.logger.exception("Database error in create_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    except Exception as err:
        current_app.logger.exception("Unexpected error in create_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    finally:
        _close_resources(cursor, conn)


@task_bp.route("/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    """Update an existing task by ID."""
    data = request.get_json(silent=True)
    cleaned, error_message = _validate_task_payload(data, partial=True)
    if error_message:
        return jsonify({"success": False, "message": error_message}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT task_id, title, description, priority, status, created_at "
            "FROM tasks WHERE task_id = %s",
            (task_id,),
        )
        existing = cursor.fetchone()
        if existing is None:
            return jsonify({"success": False, "message": "Task not found"}), 404

        updated_title = cleaned.get("title", existing["title"])
        updated_description = cleaned.get("description", existing["description"])
        updated_priority = cleaned.get("priority", existing["priority"])
        updated_status = cleaned.get("status", existing["status"])

        cursor.execute(
            "UPDATE tasks SET title = %s, description = %s, priority = %s, status = %s "
            "WHERE task_id = %s",
            (
                updated_title,
                updated_description,
                updated_priority,
                updated_status,
                task_id,
            ),
        )
        conn.commit()

        cursor.execute(
            "SELECT task_id, title, description, priority, status, created_at "
            "FROM tasks WHERE task_id = %s",
            (task_id,),
        )
        updated_row = cursor.fetchone()
        return (
            jsonify(
                {
                    "success": True,
                    "message": "Task updated successfully",
                    "task": _serialize_task(updated_row),
                }
            ),
            200,
        )
    except (Error, RuntimeError) as err:
        if conn is not None:
            try:
                conn.rollback()
            except Error:
                pass
        current_app.logger.exception("Database error in update_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    except Exception as err:
        current_app.logger.exception("Unexpected error in update_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    finally:
        _close_resources(cursor, conn)


@task_bp.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    """Delete an existing task by ID."""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM tasks WHERE task_id = %s", (task_id,))
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({"success": False, "message": "Task not found"}), 404

        return (
            jsonify({"success": True, "message": "Task deleted successfully"}),
            200,
        )
    except (Error, RuntimeError) as err:
        if conn is not None:
            try:
                conn.rollback()
            except Error:
                pass
        current_app.logger.exception("Database error in delete_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    except Exception as err:
        current_app.logger.exception("Unexpected error in delete_task: %s", err)
        return jsonify({"success": False, "message": "Internal server error"}), 500
    finally:
        _close_resources(cursor, conn)
