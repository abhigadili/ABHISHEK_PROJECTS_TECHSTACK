from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import Money, ORMModel


class SeriesPoint(BaseModel):
    label: str
    value: float


class DashboardOut(BaseModel):
    total_users: int
    new_users_7d: int
    total_bookings: int
    bookings_today: int
    confirmed_bookings: int
    cancelled_bookings: int
    gross_revenue: Money
    refunded_amount: Money
    net_revenue: Money
    pending_refunds: int
    failed_payments_7d: int
    active_holds: int
    bookings_by_category: dict[str, int]
    bookings_by_status: dict[str, int]
    revenue_by_category: dict[str, float]
    revenue_trend: list[SeriesPoint]
    bookings_trend: list[SeriesPoint]
    top_routes: list[SeriesPoint]
    inventory_source: str = "SIMULATED_LOCAL_INVENTORY"


class AdminUserOut(ORMModel):
    id: int
    email: str
    full_name: str
    phone: str | None
    is_active: bool
    is_email_verified: bool
    roles: list[str]
    last_login_at: datetime | None
    created_at: datetime


class RoleOut(BaseModel):
    name: str
    description: str
    permissions: list[str]


class SettingIn(BaseModel):
    value: str = Field(max_length=500)


class SettingOut(ORMModel):
    key: str
    value: str
    description: str | None


class AuditLogOut(ORMModel):
    id: int
    actor_user_id: int | None
    action: str
    entity_type: str
    entity_id: int | None
    details: dict
    ip_address: str | None
    created_at: datetime


class AdminBookingRow(BaseModel):
    id: int
    booking_ref: str
    category: str
    status: str
    summary: str
    customer: str
    customer_email: str
    total_amount: Money
    refunded_amount: Money
    travel_start: datetime | None
    created_at: datetime
