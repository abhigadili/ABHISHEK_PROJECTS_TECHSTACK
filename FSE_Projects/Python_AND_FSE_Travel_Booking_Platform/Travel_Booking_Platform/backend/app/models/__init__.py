"""Importing this package registers every table on Base.metadata (needed by Alembic and the tests)."""
from app.models.audit_log import AppSetting, AuditLog  # noqa: F401
from app.models.booking import (  # noqa: F401
    Booking, BookingPassenger, BookingStatusHistory, BusBooking, FlightBooking, HotelBooking, Reservation, TrainBooking,
)
from app.models.bus import Bus, BusOperator, BusRoute, BusSchedule, BusSchedulePoint, BusSeat, BusStation, BusTrip  # noqa: F401
from app.models.cancellation import Cancellation, CancellationItem, CancellationPolicy, CancellationPolicyRule  # noqa: F401
from app.models.flight import Airline, Airport, Flight, FlightFare, FlightSchedule, FlightSeat  # noqa: F401
from app.models.hotel import (  # noqa: F401
    Amenity, Hotel, HotelAmenity, HotelImage, HotelRoom, HotelRoomInventory, HotelRoomReservation,
)
from app.models.notification import Notification, SearchHistory, Wishlist  # noqa: F401
from app.models.offer import Coupon, CouponRedemption, Offer  # noqa: F401
from app.models.order import Order, OrderItem  # noqa: F401
from app.models.payment import Payment, PaymentIdempotencyKey, PaymentTransaction, PaymentWebhookEvent  # noqa: F401
from app.models.refund import Refund, RefundTransaction  # noqa: F401
from app.models.review import Review  # noqa: F401
from app.models.role import Permission, Role, RolePermission, UserRole  # noqa: F401
from app.models.train import Train, TrainClass, TrainRun, TrainSeat, TrainStation, TrainStop  # noqa: F401
from app.models.user import RefreshToken, SavedPassenger, User, UserProfile, UserToken  # noqa: F401
