# Airbnb India Clone (`airbnb.co.in`)

A full-stack, pixel-accurate clone of **Airbnb India (`https://www.airbnb.co.in`)** built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **FastAPI (SQLAlchemy 2.0, Pydantic v2, SQLite)**.

---

## 1. Project Overview & Live Links

| Service | URL |
| :--- | :--- |
| **Frontend (Vercel)** | `https://your-airbnb-india-app.vercel.app` *(placeholder)* |
| **Backend API (Render / Railway)** | `https://your-airbnb-india-api.onrender.com` *(placeholder)* |
| **Interactive API Docs (Swagger)** | `https://your-airbnb-india-api.onrender.com/docs` *(local: `http://localhost:8000/docs`)* |

---

## 2. Tech Stack

- **Frontend (`frontend/`)**:
  - **Next.js 16 (App Router)** + **TypeScript** + **Tailwind CSS v4**
  - **Google Font**: `Plus Jakarta Sans` (`next/font/google`)
  - **Icons & Notifications**: `lucide-react`, `sonner`
  - **Date Picker**: `react-day-picker` + `date-fns` (with `excludeDisabled` availability blocking)
  - **Interactive Maps**: `leaflet` + `react-leaflet` (OpenStreetMap tiles, zero API key required, dynamically loaded with `ssr: false`)
- **Backend (`backend/`)**:
  - **Python 3.11+** + **FastAPI** + **Uvicorn**
  - **SQLAlchemy 2.0** + **SQLite (`airbnb.db`)** with `PRAGMA foreign_keys=ON`
  - **Pydantic v2** for strict request/response validation
  - **Auth**: `PyJWT` (HS256 bearer tokens) + `bcrypt` password hashing

---

## 3. Key Features

- **Airbnb India Explore Page (`/`)**:
  - Sticky scroll-shrinking navbar with `All / Homes / Experiences / Services` 3D mode tabs, segmented `Where | When | Who` popovers (`Adults / Children / Infants / Pets`, `Dates / Flexible`), and a 1-click **Light / Dark mode** toggle.
  - Curated horizontal destination carousels, 3-card discovery promo strip, horizontal scrollable **Category Bar**, **Filters Modal**, and **Split-Screen Search Results** (cards on left + sticky Leaflet map with INR price pins on right + quick amenity toggle pills).
  - Responsive 1–5 column listing grid with inline hover-arrow/dot photo carousels, `Guest favourite` / `Superhost` badges, optimistic Wishlist heart toggles, and numbered pagination.
  - Floating **`Show map` / `Show list`** toggle displaying an interactive Leaflet map with custom INR price pill markers (`₹8,450`) and clickable listing preview popups.
- **Listing Detail Page (`/listings/[id]`)**:
  - 5-photo mosaic grid with `"Show all photos"` fullscreen gallery modal and mobile carousel.
  - Property capacity summary, Host card (`Superhost` badge, bio, `Contact Host`), expandable description, icon-mapped amenities, embedded Leaflet location map, and availability calendar synced with the sticky **Booking Card**.
  - Live INR price breakdown (`₹price × N nights`, cleaning fee, 12% Airbnb service fee, total before taxes).
  - Overall rating, 6-category progress bars (`Cleanliness`, `Accuracy`, `Check-in`, `Communication`, `Location`, `Value`), review cards, and logged-in **Leave a Review** form.
- **Booking Flow & Overlap Protection**:
  - Mocked **Confirm and Pay** checkout modal (UPI / Card / Net Banking).
  - Strict backend overlap validation rejecting overlapping confirmed dates (`existing.check_in < new_check_out AND existing.check_out > new_check_in`) with **HTTP `409 Conflict`**.
- **My Trips (`/trips`) & Wishlists (`/wishlists`)**:
  - **My Trips**: `Upcoming`, `Past`, and `Cancelled` tabs with a confirmation dialog to cancel upcoming reservations and immediately release blocked dates.
  - **Wishlists**: Saved properties grid with instant one-click unsaving.
- **Host Dashboard Full CRUD (`/host`)**:
  - Summary metrics (`Total Listings`, `Total Reservations`, `Total Earnings` in INR).
  - **My Listings** (`View`, `Edit`, `Delete` with confirmation modal) and **Incoming Reservations** table.
  - Reusable **Create / Edit Listing** modal with Indian city coordinate presets, amenities selection, and multi-photo URL previews + cover selection.
- **1-Click Demo Account Switcher**:
  - Instant **Demo Guest** (`guest@airbnb.co.in`) and **Demo Host** (`host@airbnb.co.in`) switching right inside the User Menu and Auth Modal, alongside full email/password registration and login.

---

## 4. Architecture Overview

```text
airbnb-india/
├── backend/
│   ├── main.py               # FastAPI entry point, lifespan auto-seeding, CORS, router registration
│   ├── database.py           # SQLAlchemy 2.0 engine, SQLite foreign-key pragma, SessionLocal
│   ├── models.py             # ORM models & constraints (User, Listing, ListingImage, Booking, Review, Wishlist)
│   ├── schemas.py            # Pydantic v2 validation & serialization schemas
│   ├── auth.py               # bcrypt hashing, PyJWT token helpers, FastAPI auth dependencies
│   ├── serializers.py        # Shared listing, rating breakdown, availability, booking & review serializers
│   ├── seed.py               # Auto-seeds 4 demo users, 20 stays (5 photos each), bookings, reviews, wishlists
│   ├── requirements.txt      # Python dependencies
│   └── routers/
│       ├── auth.py           # /api/auth/* (register, login, demo-switch, become-host, me)
│       ├── listings.py       # /api/listings/* (search/filter/pagination, detail, host dashboard, CRUD)
│       ├── bookings.py       # /api/bookings/* (availability, create with 409 overlap check, my-trips, cancel)
│       ├── reviews.py        # /api/reviews/* (list + breakdown, create, delete)
│       └── wishlists.py      # /api/wishlists/* (list, toggle, delete)
├── frontend/
│   ├── app/
│   │   ├── layout.tsx        # Root layout, Plus Jakarta Sans font, AuthProvider, Navbar, Modals, Toaster
│   │   ├── page.tsx          # Explore grid, URL-synced filters, Pagination, Show Map toggle
│   │   ├── listings/[id]/    # Listing Detail, 5-photo mosaic, availability calendar, booking card, reviews
│   │   ├── trips/            # My Trips (Upcoming / Past / Cancelled + Cancel reservation)
│   │   ├── wishlists/        # Saved Wishlists grid
│   │   └── host/             # Host Dashboard (metrics, My Listings CRUD, Incoming Reservations)
│   ├── components/           # Modular UI (Navbar, CategoryBar, FiltersModal, ListingCard, MapView, etc.)
│   ├── context/              # AuthContext (JWT session, optimistic wishlists, demo switcher)
│   ├── lib/                  # Centralized API client (api.ts) & INR formatting helpers (utils.ts)
│   └── types/                # TypeScript interfaces matching FastAPI schemas
└── README.md
```

**Request Flow**:
1. Next.js Client Components call `lib/api.ts`, which attaches the JWT Bearer token from `localStorage` and targets `NEXT_PUBLIC_API_URL`.
2. FastAPI routers validate payloads via Pydantic v2, enforce auth/RBAC dependencies (`get_current_user` / `require_host`), execute SQLAlchemy 2.0 queries against SQLite (`airbnb.db`), and return typed JSON responses.

---

## 5. Database Schema (SQLite + SQLAlchemy)

```mermaid
erDiagram
    USERS ||--o{ LISTINGS : hosts
    USERS ||--o{ BOOKINGS : books
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WISHLISTS : saves
    LISTINGS ||--o{ LISTING_IMAGES : has
    LISTINGS ||--o{ BOOKINGS : receives
    LISTINGS ||--o{ REVIEWS : receives
    LISTINGS ||--o{ WISHLISTS : saved_in

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        string avatar_url
        bool is_superhost
        text bio
        datetime created_at
    }

    LISTINGS {
        int id PK
        int host_id FK
        string title
        text description
        string category
        string property_type
        string city
        string state
        string country
        string address
        float latitude
        float longitude
        int price_per_night
        int cleaning_fee
        int max_guests
        int bedrooms
        int beds
        float bathrooms
        json amenities
        bool is_active
        datetime created_at
        datetime updated_at
    }

    LISTING_IMAGES {
        int id PK
        int listing_id FK
        string url
        int display_order
        bool is_cover
    }

    BOOKINGS {
        int id PK
        int listing_id FK
        int guest_id FK
        date check_in
        date check_out
        int guests_count
        int nightly_rate
        int nights
        int cleaning_fee
        int service_fee
        int total_price
        string status
        string payment_method
        datetime created_at
    }

    REVIEWS {
        int id PK
        int listing_id FK
        int user_id FK
        float rating
        int cleanliness
        int accuracy
        int checkin
        int communication
        int location
        int value
        text comment
        datetime created_at
    }

    WISHLISTS {
        int id PK
        int user_id FK
        int listing_id FK
        datetime created_at
    }
```

---

## 6. API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health & DB connectivity check | No |
| `POST` | `/api/auth/register` | Register a new Guest or Host account | No |
| `POST` | `/api/auth/login` | Authenticate with email & password | No |
| `POST` | `/api/auth/demo-switch` | 1-click JWT login as Demo Guest or Demo Host | No |
| `POST` | `/api/auth/become-host` | Switch current user role to `host` | Yes (Bearer) |
| `POST` | `/api/auth/become-guest` | Switch current user role back to `guest` | Yes (Bearer) |
| `GET` | `/api/auth/me` | Get current authenticated user profile | Yes (Bearer) |
| `GET` | `/api/listings` | Search, filter (category, dates, guests, price, rooms, amenities) & paginate listings | Optional |
| `GET` | `/api/listings/{id}` | Get full listing detail, photos, rating breakdown & booked ranges | Optional |
| `GET` | `/api/listings/host/dashboard` | Get host metrics, owned listings & incoming bookings | Yes (`host`) |
| `POST` | `/api/listings` | Create a new property listing | Yes (`host`) |
| `PUT` | `/api/listings/{id}` | Update an owned listing | Yes (`host` owner) |
| `DELETE` | `/api/listings/{id}` | Delete an owned listing (cascades images & bookings) | Yes (`host` owner) |
| `GET` | `/api/bookings/availability/{id}` | Get confirmed booked ranges & unavailable ISO dates | No |
| `POST` | `/api/bookings` | Create booking with strict `409` overlap validation | Yes (Bearer) |
| `GET` | `/api/bookings/my-trips` | List current user's bookings | Yes (Bearer) |
| `PATCH` | `/api/bookings/{id}/cancel` | Cancel a booking and release blocked dates | Yes (Guest/Host) |
| `GET` | `/api/reviews/listing/{id}` | Get reviews and 6-category rating breakdown | No |
| `POST` | `/api/reviews/listing/{id}` | Publish a new review for a listing | Yes (Bearer) |
| `DELETE` | `/api/reviews/{id}` | Delete own review | Yes (Author) |
| `GET` | `/api/wishlists` | List saved wishlist listings for current user | Yes (Bearer) |
| `POST` | `/api/wishlists/toggle/{id}` | Add or remove a listing from wishlists | Yes (Bearer) |

---

## 7. Local Setup Instructions

### Backend (FastAPI + SQLite)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Start FastAPI server (auto-creates airbnb.db and seeds demo data on startup)
uvicorn main:app --reload --port 8000
```
- API Docs: `http://localhost:8000/docs`
- Production run command (Render / Railway): `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Frontend (Next.js App Router)
```bash
cd frontend
npm install

# Optional: configure custom backend URL in .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev -- --port 3000
```
- App URL: `http://localhost:3000`

### Demo Accounts (Auto-Seeded)
| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Superhost** | Ananya Sharma | `host@airbnb.co.in` | `password123` |
| **Host** | Vikramaditya Rathore | `vikram.host@airbnb.co.in` | `password123` |
| **Guest** | Aarav Mehta | `guest@airbnb.co.in` | `password123` |
| **Guest** | Priya Nair | `priya.guest@airbnb.co.in` | `password123` |

*(You can also switch between Demo Guest and Demo Host in 1 click from the top-right User Menu.)*

---

## 8. Assumptions & Mocked Features

- **Mocked Checkout**: The "Confirm and pay" modal simulates UPI, Credit/Debit Card, and Net Banking without integrating a live payment gateway; confirming persists the reservation in SQLite and blocks the dates immediately.
- **Placeholder Coming Soon Features**: Guest–Host Messaging (`Contact Host` / `Messages`) and Identity Verification open clean Coming Soon modals as specified.
- **SQLite Auto-Seeding**: On first startup when `users` is empty, `backend/seed.py` populates 4 demo users, 20 curated stays (primarily across Indian destinations alongside 2 international stays) with 5 Unsplash image URLs each, pre-existing past/upcoming/cancelled bookings, multi-category reviews, and wishlists.
- **Pricing Calculation**: Total booking cost is computed authoritatively on the backend as `(price_per_night × nights) + cleaning_fee + round(subtotal × 0.12)`.
