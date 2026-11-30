from fastapi import Header, HTTPException, status
from typing import Optional

_ANALYTICS_ROLES = frozenset({"FINANCE", "PROCUREMENT_MANAGER"})


def require_analytics_role(x_user_role: Optional[str] = Header(None)):
    role = (x_user_role or "").strip().upper()
    if role not in _ANALYTICS_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Role '{x_user_role}' is not permitted to access analytics",
        )
    return role
