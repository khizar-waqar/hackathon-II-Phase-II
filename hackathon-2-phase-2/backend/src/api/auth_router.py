from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
from slowapi import Limiter
from slowapi.util import get_remote_address
from pydantic import BaseModel
import os
from dotenv import load_dotenv

from ..database import get_db
from ..models.user import UserCreate, UserResponse
from ..services.user_service import UserService
from ..utils.logger import logger, log_error, log_request, log_security_event

load_dotenv()

# JWT Configuration
SECRET_KEY = os.getenv("JWT_SECRET", "your-super-secret-jwt-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

router = APIRouter()
security = HTTPBearer()
limiter = Limiter(key_func=get_remote_address)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Create a new access token
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    """
    Verify and decode a JWT token from Better Auth
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")  # Better Auth uses string IDs
        if user_id is None:
            log_security_event("Invalid token - missing user_id")
            raise HTTPException(status_code=401, detail="Could not validate credentials")
        return user_id  # Return as string
    except JWTError as e:
        log_security_event("JWT verification failed", {"error": str(e)})
        raise HTTPException(status_code=401, detail="Could not validate credentials")

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register(request: Request, user_data: UserCreate, database_session: Session = Depends(get_db)):
    """
    Register a new user
    """
    try:
        log_request("POST", "/auth/register")
        logger.info(f"Registration attempt for email: {user_data.email}")

        # Check if user already exists
        existing_user = UserService.fetch_user_by_email(database_session, user_data.email)
        if existing_user:
            log_security_event("Registration failed - email already exists", {"email": user_data.email})
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered"
            )

        existing_username = UserService.fetch_user_by_username(database_session, user_data.username)
        if existing_username:
            log_security_event("Registration failed - username already taken", {"username": user_data.username})
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username already taken"
            )

        # Create new user
        created_user = UserService.create_user_account(database_session, user_data)
        logger.info(f"User registered successfully: user_id={created_user.id}, email={user_data.email}")
        return created_user
    except HTTPException:
        raise
    except Exception as e:
        log_error(e, "register")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to register user"
        )

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
@limiter.limit("10/minute")
def login(request: Request, login_data: LoginRequest, database_session: Session = Depends(get_db)):
    """
    Authenticate user and return JWT token
    """
    try:
        log_request("POST", "/auth/login")
        logger.info(f"Login attempt for email: {login_data.email}")

        authenticated_user = UserService.authenticate_user_credentials(database_session, login_data.email, login_data.password)
        logger.info(f"Authentication result: {authenticated_user is not None}")

        if not authenticated_user:
            log_security_event("Failed login attempt", {"email": login_data.email})
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )

        logger.info(f"Creating access token for user_id={authenticated_user.id}")
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(authenticated_user.id)}, expires_delta=access_token_expires
        )
        logger.info(f"Access token created successfully")

        logger.info(f"User logged in successfully: user_id={authenticated_user.id}, email={login_data.email}")
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": authenticated_user.id,
            "username": authenticated_user.username
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login exception: {type(e).__name__}: {str(e)}")
        import traceback
        logger.error(f"Traceback: {traceback.format_exc()}")
        log_error(e, "login")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to authenticate user"
        )

@router.get("/me", response_model=UserResponse)
@limiter.limit("60/minute")
def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    database_session: Session = Depends(get_db)
):
    """
    Get current authenticated user
    """
    try:
        user_id = verify_token(credentials.credentials)
        log_request("GET", "/auth/me", user_id)

        user_entity = UserService.fetch_user_by_id(database_session, user_id)
        if not user_entity:
            logger.warning(f"User not found: user_id={user_id}")
            raise HTTPException(status_code=404, detail="User not found")

        logger.info(f"Retrieved current user: user_id={user_id}")
        return user_entity
    except HTTPException:
        raise
    except Exception as e:
        log_error(e, "get_current_user")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve user information"
        )