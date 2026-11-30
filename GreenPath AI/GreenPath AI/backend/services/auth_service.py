"""
GreenPath AI — Authentication Service (MySQL via PyMySQL)
JWT token creation, verification, password hashing, and MySQL user management.
"""

import logging
import os
import secrets
from datetime import datetime, timedelta
from typing import List, Optional

import bcrypt
from jose import JWTError, jwt

from backend.config import settings
from backend.database.connection import get_db_cursor
from backend.database.schemas import UserDocument, UserRole

logger = logging.getLogger(__name__)

_RUNTIME_JWT_SECRET = settings.JWT_SECRET_KEY or settings.SECRET_KEY or secrets.token_hex(32)

# Non-admin Demo User Configuration (Database-free demonstration access)
DEMO_USER_ID = "demo-user"
DEMO_EMAIL = os.environ.get("DEMO_EMAIL", "demo@greenpath.ai").strip().lower()
DEMO_PASSWORD = os.environ.get("DEMO_PASSWORD", "GreenPathDemo2026")
DEMO_NAME = os.environ.get("DEMO_NAME", "GreenPath Demo Researcher")
DEMO_ROLE = UserRole.RESEARCHER


def get_demo_user_document() -> UserDocument:
    """Return the restricted non-admin demo user profile."""
    return UserDocument(
        id=DEMO_USER_ID,
        name=DEMO_NAME,
        email=DEMO_EMAIL,
        role=DEMO_ROLE,
        is_active=True,
        created_at=datetime.utcnow(),
        total_analyses=0,
        total_reports=0,
    )


def authenticate_demo_credentials(email: str, password: str) -> Optional[UserDocument]:
    """
    Authenticate explicit demo credentials without requiring MySQL.
    Returns None for all non-demo emails so real users always use MySQL.
    """
    clean_email = (email or "").strip().lower()
    if clean_email != DEMO_EMAIL:
        return None
    if not DEMO_PASSWORD or password != DEMO_PASSWORD:
        raise ValueError("Invalid email or password.")
    return get_demo_user_document()


def _get_jwt_secret() -> str:
    return settings.JWT_SECRET_KEY or settings.SECRET_KEY or _RUNTIME_JWT_SECRET


def _normalize_role(role_value: Optional[str]) -> UserRole:
    val = (role_value or "researcher").strip().lower()
    if val == "admin":
        return UserRole.ADMIN
    if val == "user":
        return UserRole.USER
    return UserRole.RESEARCHER


def _row_to_user_document(row: dict) -> UserDocument:
    return UserDocument(
        id=str(row["id"]),
        name=row.get("name") or row["email"].split("@")[0],
        email=row["email"],
        role=_normalize_role(row.get("role")),
        is_active=bool(row.get("is_active", 1)),
        created_at=row.get("created_at") or datetime.utcnow(),
        total_analyses=int(row.get("total_analyses") or 0),
        total_reports=int(row.get("total_reports") or 0),
    )


# ================================================================
# PASSWORD UTILITIES
# ================================================================

def hash_password(plain_password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    pw_bytes = plain_password.encode("utf-8")[:72]
    return bcrypt.hashpw(pw_bytes, bcrypt.gensalt(12)).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against a bcrypt hash."""
    if not hashed_password:
        return False
    try:
        pw_bytes = plain_password.encode("utf-8")[:72]
        return bcrypt.checkpw(pw_bytes, hashed_password.encode("utf-8"))
    except Exception:
        return False


# ================================================================
# JWT TOKEN UTILITIES
# ================================================================

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a signed JWT access token."""
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, _get_jwt_secret(), algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(data: dict) -> str:
    """Create a signed JWT refresh token (longer expiry)."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, _get_jwt_secret(), algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token. Returns payload or None."""
    try:
        payload = jwt.decode(
            token,
            _get_jwt_secret(),
            algorithms=[settings.JWT_ALGORITHM],
        )
        return payload
    except JWTError as e:
        logger.warning(f"JWT decode error: {e}")
        return None


# ================================================================
# USER CRUD HELPERS (PyMySQL)
# ================================================================

_USER_SELECT_SQL = """
    SELECT u.id, u.email, u.password_hash, u.is_active, u.created_at,
           p.full_name AS name, r.name AS role
    FROM users u
    LEFT JOIN user_profiles p ON u.id = p.user_id
    LEFT JOIN user_roles ur ON u.id = ur.user_id
    LEFT JOIN roles r ON ur.role_id = r.id
"""


async def get_user_by_email(email: str) -> Optional[UserDocument]:
    """Fetch a user from MySQL by email address."""
    clean_email = (email or "").strip().lower()
    if not clean_email:
        return None
    with get_db_cursor(commit_on_success=False) as cursor:
        cursor.execute(f"{_USER_SELECT_SQL} WHERE u.email = %s LIMIT 1", (clean_email,))
        row = cursor.fetchone()
    return _row_to_user_document(row) if row else None


async def get_user_by_id(user_id: str) -> Optional[UserDocument]:
    """Fetch a user from MySQL by numeric user ID."""
    try:
        uid = int(user_id)
    except (TypeError, ValueError):
        return None
    with get_db_cursor(commit_on_success=False) as cursor:
        cursor.execute(f"{_USER_SELECT_SQL} WHERE u.id = %s LIMIT 1", (uid,))
        row = cursor.fetchone()
    return _row_to_user_document(row) if row else None


async def list_all_users() -> List[UserDocument]:
    """List all users from MySQL."""
    with get_db_cursor(commit_on_success=False) as cursor:
        cursor.execute(f"{_USER_SELECT_SQL} ORDER BY u.id DESC")
        rows = cursor.fetchall()
    return [_row_to_user_document(row) for row in rows]


async def create_user(
    name: str,
    email: str,
    password: str,
    role: UserRole = UserRole.RESEARCHER,
) -> UserDocument:
    """Create and persist a new user in MySQL."""
    clean_email = (email or "").strip().lower()
    clean_name = (name or "").strip() or clean_email.split("@")[0]
    role_title = "Admin" if role == UserRole.ADMIN else "Researcher"

    with get_db_cursor(commit_on_success=True) as cursor:
        cursor.execute("SELECT id FROM users WHERE email = %s LIMIT 1", (clean_email,))
        if cursor.fetchone():
            raise ValueError(f"User with email '{clean_email}' already exists.")

        hashed = hash_password(password)
        now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute(
            "INSERT INTO users (email, password_hash, is_active, created_at) VALUES (%s, %s, 1, %s)",
            (clean_email, hashed, now_str),
        )
        user_id = cursor.lastrowid

        cursor.execute("SELECT id FROM roles WHERE LOWER(name) = LOWER(%s) LIMIT 1", (role_title,))
        role_row = cursor.fetchone()
        if not role_row:
            cursor.execute(
                "INSERT INTO roles (name, description) VALUES (%s, %s)",
                (role_title, f"{role_title} role"),
            )
            role_id = cursor.lastrowid
        else:
            role_id = role_row["id"]

        cursor.execute(
            "INSERT INTO user_roles (user_id, role_id) VALUES (%s, %s)",
            (user_id, role_id),
        )
        cursor.execute(
            "INSERT INTO user_profiles (user_id, full_name, account_created_date) VALUES (%s, %s, %s)",
            (user_id, clean_name, now_str),
        )

    logger.info(f"✅ Created MySQL user: {clean_email} (id={user_id}, role={role})")
    return await get_user_by_id(str(user_id))


async def authenticate_user(email: str, password: str) -> Optional[UserDocument]:
    """
    Authenticate a user against MySQL by email + password.
    Returns UserDocument on success, None on failure.
    """
    clean_email = (email or "").strip().lower()
    if not clean_email or not password:
        return None

    with get_db_cursor(commit_on_success=True) as cursor:
        cursor.execute(f"{_USER_SELECT_SQL} WHERE u.email = %s LIMIT 1", (clean_email,))
        row = cursor.fetchone()
        if not row:
            return None
        if not bool(row.get("is_active", 1)):
            return None
        if not verify_password(password, row.get("password_hash", "")):
            return None

        now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute(
            "UPDATE user_profiles SET last_login_at = %s WHERE user_id = %s",
            (now_str, row["id"]),
        )

    return _row_to_user_document(row)


async def deactivate_user_by_id(user_id: str) -> bool:
    """Soft-deactivate a user in MySQL."""
    uid = int(user_id)
    with get_db_cursor(commit_on_success=True) as cursor:
        cursor.execute("UPDATE users SET is_active = 0 WHERE id = %s", (uid,))
        return cursor.rowcount > 0


async def bootstrap_admin() -> None:
    """
    Create the default admin user on startup if it doesn't exist.
    Uses credentials from .env / settings.
    """
    if not settings.ADMIN_PASSWORD:
        logger.info("ADMIN_PASSWORD not configured — skipping admin bootstrap.")
        return
    existing = await get_user_by_email(settings.ADMIN_EMAIL)
    if not existing:
        await create_user(
            name=settings.ADMIN_NAME,
            email=settings.ADMIN_EMAIL,
            password=settings.ADMIN_PASSWORD,
            role=UserRole.ADMIN,
        )
        logger.info(f"🔑 Admin user bootstrapped: {settings.ADMIN_EMAIL}")
    else:
        logger.info("👤 Admin user already exists — skipping bootstrap.")
