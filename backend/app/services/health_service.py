import httpx

from app.core.config import settings


class HealthService:
    async def check_supabase(self) -> dict[str, object]:
        checks: dict[str, object] = {
            "configured": bool(settings.supabase_url and settings.supabase_publishable_key),
            "rest_api": {"ok": False},
            "jwks": {"ok": False},
        }

        if not settings.supabase_url or not settings.supabase_publishable_key:
            return checks

        async with httpx.AsyncClient(timeout=8) as client:
            rest_response = await client.get(
                f"{settings.supabase_url.rstrip('/')}/rest/v1/",
                headers={
                    "apikey": settings.supabase_publishable_key,
                    "Authorization": f"Bearer {settings.supabase_publishable_key}",
                },
            )
            checks["rest_api"] = {
                "ok": rest_response.status_code < 500,
                "status_code": rest_response.status_code,
            }

            if settings.supabase_jwks_url:
                jwks_response = await client.get(settings.supabase_jwks_url)
                checks["jwks"] = {
                    "ok": jwks_response.status_code == 200,
                    "status_code": jwks_response.status_code,
                }

        return checks
