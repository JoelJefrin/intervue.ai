"""
Auth for the sprint build.

`/auth/dev-login` creates-or-finds a user from a name/email you type in - no
real identity check. It's kept around as a fast local-testing path that
doesn't require a Google Cloud project.

`/auth/google` is the real "Sign in with Google" path: the frontend renders
Google Identity Services' button, which returns a signed credential (JWT).
That credential is verified here with google-auth's
`id_token.verify_oauth2_token(...)` against GOOGLE_CLIENT_ID before we ever
trust the email/name/picture inside it.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests
from app.database import get_db
from app.config import GOOGLE_CLIENT_ID
from app import models, schemas

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/dev-login", response_model=schemas.UserOut)
def dev_login(payload: schemas.DevLoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        user = models.User(name=payload.name, email=payload.email, picture=payload.picture)
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


@router.post("/google", response_model=schemas.UserOut)
def google_login(payload: schemas.GoogleLoginRequest, db: Session = Depends(get_db)):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            500,
            "GOOGLE_CLIENT_ID is not set on the backend. Add it to backend/.env "
            "(see README for how to create one in Google Cloud Console).",
        )

    try:
        idinfo = google_id_token.verify_oauth2_token(
            payload.credential, google_requests.Request(), GOOGLE_CLIENT_ID
        )
    except ValueError:
        raise HTTPException(401, "Invalid or expired Google credential")

    email = idinfo.get("email")
    if not email:
        raise HTTPException(401, "Google account did not return an email")
    if idinfo.get("email_verified") is False:
        raise HTTPException(401, "Google email is not verified")

    name = idinfo.get("name") or email.split("@")[0]
    picture = idinfo.get("picture")

    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        user = models.User(name=name, email=email, picture=picture)
        db.add(user)
        db.commit()
        db.refresh(user)
    elif picture and user.picture != picture:
        user.picture = picture
        db.commit()
        db.refresh(user)
    return user


@router.patch("/users/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, payload: schemas.UpdateUserRequest, db: Session = Depends(get_db)):
    """Used by the Settings panel to let a user update their display name."""
    user = db.query(models.User).get(user_id)
    if not user:
        raise HTTPException(404, "User not found")
    if payload.name is not None:
        cleaned = payload.name.strip()
        if not cleaned:
            raise HTTPException(400, "Name can't be empty")
        user.name = cleaned
    db.commit()
    db.refresh(user)
    return user
