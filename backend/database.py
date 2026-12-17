import os
import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))


def get_db_connection():
    """Create and return a MySQL database connection using environment variables."""
    try:
        connection = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", ""),
            database=os.getenv("DB_NAME", "taskflow_db"),
            connection_timeout=10,
        )
        return connection
    except Error as err:
        raise RuntimeError(f"Database connection failed: {err}") from err
