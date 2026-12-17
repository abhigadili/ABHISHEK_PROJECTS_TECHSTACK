import pytest

from app.core.exceptions import InvalidTransitionError
from app.services.booking_service import TRANSITIONS, BookingService


def test_state_machine_has_no_exit_from_terminal_states():
    for terminal in ("REFUNDED", "FAILED", "EXPIRED"):
        assert TRANSITIONS[terminal] == set()


def test_confirmed_can_only_start_cancellation():
    assert TRANSITIONS["CONFIRMED"] == {"CANCEL_REQUESTED"}


def test_invalid_transition_raises(db):
    class B:  # minimal stand-in: transition validates before touching the DB
        status = "CONFIRMED"
        id = 0

    with pytest.raises(InvalidTransitionError):
        BookingService(db).transition(B(), "REFUNDED")
