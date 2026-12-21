"""
Tools Eva (the Eventify AI assistant) is allowed to call.

Security model
--------------
* The AI never touches the database directly. It can only ask for one of the
  functions below by name; our code decides what actually runs.
* Every tool is READ-ONLY.
* Personal tools (bookings, wallet) always use `request.user` taken from the
  JWT cookie, never an id supplied by the AI or the browser, so a user can
  only ever see their own data. Guests get a "login_required" result.
* Results contain only the fields the assistant needs (no emails, phone
  numbers, payment ids, etc.).
"""
from datetime import date, datetime, timedelta
import uuid

from django.db.models import Q

from booking.models import Booking
from events.models import Event
from wallet.models import OrganizerWallet, Wallet


MAX_SEARCH_RESULTS = 5
MAX_BOOKINGS = 10


class LoginRequired(Exception):
    """Raised when a personal tool is called by a guest."""


# --------------------------------------------------------------------------- #
# Tool definitions sent to the AI model (JSON Schema)
# --------------------------------------------------------------------------- #
TOOL_DEFINITIONS = [
    {
        "name": "search_events",
        "description": (
            "Search upcoming public Eventify events. Use it whenever the user wants to "
            "discover, find or browse events. All filters are optional; pass null for "
            "any you don't need. Returns at most 5 events, soonest first."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": ["string", "null"],
                    "description": "Keywords matched against event title, category and description, e.g. 'music', 'tech meetup'.",
                },
                "city": {
                    "type": ["string", "null"],
                    "description": "City or venue text matched against the event location, e.g. 'Trivandrum'.",
                },
                "date": {
                    "type": ["string", "null"],
                    "description": (
                        "Either an exact date as YYYY-MM-DD, or one of: today, tomorrow, "
                        "this_week, this_weekend, next_week, this_month, next_month."
                    ),
                },
            },
            "required": ["query", "city", "date"],
            "additionalProperties": False,
        },
    },
    {
        "name": "get_event_details",
        "description": "Get full details of one event by its event_id (a UUID returned by search_events or get_my_bookings).",
        "input_schema": {
            "type": "object",
            "properties": {
                "event_id": {"type": "string", "description": "The event's UUID."},
            },
            "required": ["event_id"],
            "additionalProperties": False,
        },
    },
    {
        "name": "get_my_bookings",
        "description": "List the logged-in user's own bookings/tickets (most recent first). Requires login.",
        "input_schema": {"type": "object", "properties": {}, "required": [], "additionalProperties": False},
    },
    {
        "name": "get_wallet_balance",
        "description": "Get the logged-in user's Eventify wallet balance in INR. Requires login.",
        "input_schema": {"type": "object", "properties": {}, "required": [], "additionalProperties": False},
    },
]


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #
def _public_events():
    """Events any visitor may see: upcoming and not on hold (same rule as the events page)."""
    return (
        Event.objects.filter(on_hold=False, date__gte=date.today())
        .select_related("category", "hostedBy")
    )


def _event_card(event):
    tickets_left = max(event.ticketLimit - event.ticketsSold, 0)
    return {
        "event_id": str(event.eventId),
        "title": event.title,
        "date": event.date.isoformat(),
        "time": event.time.strftime("%H:%M") if event.time else None,
        "location": event.location,
        "price": event.pricePerTicket,
        "category": event.category.categoryName if event.category_id else None,
        "tickets_left": tickets_left,
        "sold_out": tickets_left == 0,
        "image": event.posterImage,
        "organizer": event.hostedBy.full_name if event.hostedBy_id else None,
    }


def _date_range(value):
    """Turn the `date` argument into (start, end) dates, or None if unrecognised."""
    if not value:
        return None
    value = value.strip().lower()
    today = date.today()

    try:
        exact = datetime.strptime(value, "%Y-%m-%d").date()
        return exact, exact
    except ValueError:
        pass

    week_start = today - timedelta(days=today.weekday())  # Monday
    if value == "today":
        return today, today
    if value == "tomorrow":
        d = today + timedelta(days=1)
        return d, d
    if value == "this_week":
        return today, week_start + timedelta(days=6)
    if value == "this_weekend":
        saturday = week_start + timedelta(days=5)
        return max(today, saturday), week_start + timedelta(days=6)
    if value == "next_week":
        start = week_start + timedelta(days=7)
        return start, start + timedelta(days=6)
    if value == "this_month":
        next_month = (today.replace(day=1) + timedelta(days=32)).replace(day=1)
        return today, next_month - timedelta(days=1)
    if value == "next_month":
        start = (today.replace(day=1) + timedelta(days=32)).replace(day=1)
        end = (start + timedelta(days=32)).replace(day=1) - timedelta(days=1)
        return start, end
    return None


def _require_login(user):
    if not user or not user.is_authenticated:
        raise LoginRequired()


# --------------------------------------------------------------------------- #
# Tool implementations
# --------------------------------------------------------------------------- #
def search_events(user, query=None, city=None, date=None):
    qs = _public_events()

    if query:
        words = [w for w in query.split() if len(w) > 1][:5]
        for word in words:
            qs = qs.filter(
                Q(title__icontains=word)
                | Q(category__categoryName__icontains=word)
                | Q(description__icontains=word)
            )
    if city:
        qs = qs.filter(location__icontains=city.strip())

    note = None
    if date:
        rng = _date_range(date)
        if rng:
            qs = qs.filter(date__range=rng)
        else:
            note = f"Unrecognised date '{date}', so it was ignored."

    total = qs.count()
    events = [_event_card(e) for e in qs.order_by("date", "time")[:MAX_SEARCH_RESULTS]]
    result = {"total_matches": total, "events": events}
    if note:
        result["note"] = note
    return result


def get_event_details(user, event_id):
    try:
        event_uuid = uuid.UUID(str(event_id))
    except ValueError:
        return {"error": "invalid_event_id", "message": "That is not a valid event id."}

    event = (
        Event.objects.filter(eventId=event_uuid, on_hold=False)
        .select_related("category", "hostedBy")
        .first()
    )
    if not event:
        return {"error": "not_found", "message": "No public event exists with that id."}

    details = _event_card(event)
    details.update({
        "description": (event.description or "")[:1200],
        "cancellation_available": event.cancellationAvailable,
        "is_past": event.date < date.today(),
        "is_completed": event.is_completed,
    })
    return details


def get_my_bookings(user):
    _require_login(user)
    bookings = (
        Booking.objects.filter(user=user)
        .select_related("event")
        .order_by("-booking_date")[:MAX_BOOKINGS]
    )
    return {
        "bookings": [
            {
                "booking_ref": str(b.booking_id)[:8].upper(),
                "event_id": str(b.event.eventId),
                "event_title": b.event.title,
                "event_date": b.event.date.isoformat(),
                "event_location": b.event.location,
                "ticket_holder": b.booking_name,
                "total_price": b.total_price,
                "payment_status": b.payment_status,
                "cancelled": b.is_booking_cancelled,
                "booked_on": b.booking_date.date().isoformat(),
            }
            for b in bookings
        ],
        "total_bookings": Booking.objects.filter(user=user).count(),
    }


def get_wallet_balance(user):
    _require_login(user)
    wallet = Wallet.objects.filter(user=user).first()
    result = {"currency": "INR", "balance": wallet.balance if wallet else 0, "has_wallet": bool(wallet)}
    if getattr(user, "role", None) == "organizer":
        org_wallet = OrganizerWallet.objects.filter(user=user).first()
        result["organizer_earnings_balance"] = org_wallet.balance if org_wallet else 0
    return result


TOOL_FUNCTIONS = {
    "search_events": search_events,
    "get_event_details": get_event_details,
    "get_my_bookings": get_my_bookings,
    "get_wallet_balance": get_wallet_balance,
}


def run_tool(name, tool_input, user):
    """Execute a tool by name. Returns (result_dict, is_error)."""
    func = TOOL_FUNCTIONS.get(name)
    if not func:
        return {"error": "unknown_tool", "message": f"No tool named {name}."}, True
    if not isinstance(tool_input, dict):
        return {"error": "invalid_input", "message": "Tool input must be an object."}, True

    allowed = {"search_events": {"query", "city", "date"}, "get_event_details": {"event_id"}}.get(name, set())
    kwargs = {k: v for k, v in tool_input.items() if k in allowed and (v is None or isinstance(v, str))}
    if name == "get_event_details" and not kwargs.get("event_id"):
        return {"error": "invalid_input", "message": "event_id is required."}, True

    try:
        return func(user, **kwargs), False
    except LoginRequired:
        return {
            "error": "login_required",
            "message": "The user is not logged in. Ask them to log in to see this.",
        }, True
