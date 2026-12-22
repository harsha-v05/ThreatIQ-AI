from fastapi import Header, HTTPException, status
from firebase_admin import auth
from firebase_admin.exceptions import FirebaseError

from backend.firebase_admin_config import firebase_admin


async def verify_firebase_token(
    authorization: str | None = Header(default=None)
):
    """
    Verify Firebase ID token sent by the frontend.
    """

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization format"
        )

    token = authorization.split("Bearer ")[1]

    try:
        decoded_token = auth.verify_id_token(
    token,
    check_revoked=True
)

        return {
            "uid": decoded_token["uid"],
            "email": decoded_token.get("email")
        }

    except (ValueError, FirebaseError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token"
        )