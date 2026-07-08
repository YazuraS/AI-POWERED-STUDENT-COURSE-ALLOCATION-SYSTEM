from fastapi import HTTPException, status


def not_implemented(feature: str) -> None:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=f"{feature} service logic will be implemented in the next phase.",
    )

