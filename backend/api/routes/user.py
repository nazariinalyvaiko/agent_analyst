from fastapi import APIRouter, Cookie, Depends, HTTPException, Header, Response, status
import logging

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from backend.core.auth import create_access_token, verify_token
from backend.core.security import hash_password, verify_password
from backend.db import models
from backend.db.base import get_db
from backend.schemas import schemas
from backend.services.gemini import gemini

router = APIRouter()
logger = logging.getLogger(__name__)



def get_current_user(
    authorization: str | None = Header(default=None, convert_underscores=False),
    access_token: str | None = Cookie(default=None, convert_underscores=False),
    db: Session = Depends(get_db),
) -> models.User:
    token: str | None = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
    elif access_token:
        token = access_token

    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    payload = verify_token(token)
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")

    user = db.get(models.User, int(user_id))
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    return user

@router.post(
    "/users/register",
    response_model=schemas.UserResponse,
    status_code=status.HTTP_201_CREATED,
    description="Registers a new user with email and password."
)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)) -> models.User:
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    hashed_password = hash_password(user.password)
    db_user = models.User(email=user.email, hashed_password=hashed_password)

    try:
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Database error creating user: %s", exc)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Internal server error")

    return db_user


@router.post(
    "/auth/login",
    response_model=schemas.Token,
    description="Authenticates a user and returns a JWT access token."
)
def login(credentials: schemas.UserLogin, response: Response, db: Session = Depends(get_db)) -> schemas.Token:
    db_user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if db_user is None or not verify_password(credentials.password, db_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")

    access_token = create_access_token({"sub": str(db_user.id)})
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
    )
    return schemas.Token(access_token=access_token)


@router.post(
    "/auth/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    description="Clears the authentication cookie to log the user out."
)
def logout(response: Response) -> Response:
    response.delete_cookie(key="access_token", path="/", samesite="lax")
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.get(
    "/users/me",
    response_model=schemas.UserResponse,
    description="Returns the authenticated user's profile."
)
def read_current_user(current_user: models.User = Depends(get_current_user)) -> models.User:
    return current_user


@router.post(
    "/prompt",
    response_model=schemas.PromptResponse,
    status_code=status.HTTP_202_ACCEPTED,
    description="Prompt to generate content from AI agent"
)
def return_prompt(
    prompt: schemas.PromptRequest,
    current_user: models.User = Depends(get_current_user),
) -> schemas.PromptResponse:
    try:
        generated_content = gemini(prompt.prompt)
        return schemas.PromptResponse(response=generated_content)
    except Exception as exc:
        logger.error("Error generating content from AI agent: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate content from AI agent"
        )
