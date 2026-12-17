from fastapi import APIRouter

from app.api.v1.endpoints import admin, auth, bookings, buses, cancellations, catalog, engagement, flights, hotels, orders, payments, trains, users

api_router = APIRouter(prefix="/api/v1")
for module in (auth, users, catalog, trains, buses, flights, hotels, bookings, orders, payments, cancellations, engagement):
    api_router.include_router(module.router)
api_router.include_router(admin.router)
api_router.include_router(admin.reports)
