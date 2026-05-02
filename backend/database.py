"""
CivicAI Platform - Database Connection
Supabase client initialization and helpers
"""
from supabase import create_client, Client
from config import get_settings

_supabase_client: Client | None = None
_supabase_admin_client: Client | None = None


def get_supabase() -> Client:
    """Get Supabase client with anon key (respects RLS)"""
    global _supabase_client
    if _supabase_client is None:
        settings = get_settings()
        _supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    return _supabase_client


def get_supabase_admin() -> Client:
    """Get Supabase client with service role key (bypasses RLS)"""
    global _supabase_admin_client
    if _supabase_admin_client is None:
        settings = get_settings()
        if settings.SUPABASE_SERVICE_ROLE_KEY and settings.SUPABASE_SERVICE_ROLE_KEY != "your_service_role_key_here":
            _supabase_admin_client = create_client(
                settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
            )
        else:
            # Fallback to anon client if no service role key
            _supabase_admin_client = get_supabase()
    return _supabase_admin_client
