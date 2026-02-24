from sqlmodel import Session, select
from ..models.user import User, UserCreate
from ..utils.security import SecurityValidator
from passlib.context import CryptContext
from fastapi import HTTPException, status

# Password hashing context
password_hash_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserService:
    """Service class for user-related operations"""

    @staticmethod
    def generate_password_hash(password: str) -> str:
        """Hash a plain text password (bcrypt has 72 byte limit)"""
        # Truncate password to 72 characters to avoid bcrypt error
        truncated_password = password[:72]
        return password_hash_context.hash(truncated_password)

    @staticmethod
    def verify_password_match(plain_password: str, hashed_password: str) -> bool:
        """Verify a plain text password against its hash"""
        # Truncate password to 72 characters to match hashing
        truncated_password = plain_password[:72]
        return password_hash_context.verify(truncated_password, hashed_password)

    @classmethod
    def create_user_account(cls, database_session: Session, user_data: UserCreate) -> User:
        """Create a new user in the database with security validation"""
        # Validate email
        is_valid, error_msg = SecurityValidator.validate_email(user_data.email)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)

        # Validate username
        is_valid, error_msg = SecurityValidator.validate_username(user_data.username)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)

        # Validate password
        is_valid, error_msg = SecurityValidator.validate_password(user_data.password)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)

        # Hash the password
        hashed_password = cls.generate_password_hash(user_data.password)

        # Create user instance
        user_entity = User(
            email=user_data.email.lower().strip(),
            username=user_data.username.strip(),
            password_hash=hashed_password
        )

        database_session.add(user_entity)
        database_session.commit()
        database_session.refresh(user_entity)
        return user_entity

    @classmethod
    def fetch_user_by_email(cls, database_session: Session, email: str) -> User:
        """Retrieve a user by email"""
        query_statement = select(User).where(User.email == email.lower().strip())
        return database_session.exec(query_statement).first()

    @classmethod
    def fetch_user_by_username(cls, database_session: Session, username: str) -> User:
        """Retrieve a user by username"""
        query_statement = select(User).where(User.username == username.strip())
        return database_session.exec(query_statement).first()

    @classmethod
    def fetch_user_by_id(cls, database_session: Session, user_id: str) -> User:
        """Retrieve a user by ID (Better Auth uses string IDs)"""
        # For Better Auth compatibility, we query the Better Auth user table
        # This is a simplified version - in production you'd query the actual Better Auth table
        return None  # Disabled for Better Auth - user verification happens via JWT

    @classmethod
    def authenticate_user_credentials(cls, database_session: Session, email: str, password: str) -> User:
        """Authenticate a user by email and password"""
        user_entity = cls.fetch_user_by_email(database_session, email)
        if not user_entity or not cls.verify_password_match(password, user_entity.password_hash):
            return None
        return user_entity

    @classmethod
    def update_user_account(cls, database_session: Session, user_id: int, user_update_data) -> User:
        """Update user information with validation"""
        user_entity = cls.fetch_user_by_id(database_session, user_id)
        if not user_entity:
            return None

        if user_update_data.email:
            is_valid, error_msg = SecurityValidator.validate_email(user_update_data.email)
            if not is_valid:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)
            user_entity.email = user_update_data.email.lower().strip()

        if user_update_data.username:
            is_valid, error_msg = SecurityValidator.validate_username(user_update_data.username)
            if not is_valid:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)
            user_entity.username = user_update_data.username.strip()

        database_session.add(user_entity)
        database_session.commit()
        database_session.refresh(user_entity)
        return user_entity
