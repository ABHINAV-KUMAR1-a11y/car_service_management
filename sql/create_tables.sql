-- sql/create_tables.sql
-- Run this file ONCE to create all tables in your PostgreSQL database
-- Command to run: psql -U postgres -d car_service_db -f sql/create_tables.sql


-- ==================== USERS TABLE ====================
-- Stores login accounts for everyone: admin, staff, customer
CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,          -- SERIAL = auto-increment integer
    full_name       VARCHAR(100) NOT NULL,        -- VARCHAR = text with max length
    email           VARCHAR(255) UNIQUE NOT NULL, -- UNIQUE = no duplicate emails
    hashed_password VARCHAR(255) NOT NULL,
    role            VARCHAR(50) DEFAULT 'customer', -- DEFAULT = value if not provided
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== CUSTOMERS TABLE ====================
-- Extra info about users who are customers
CREATE TABLE IF NOT EXISTS customers (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id), -- REFERENCES = foreign key
    phone      VARCHAR(20) NOT NULL,
    address    VARCHAR(500),                          -- No NOT NULL = optional
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== VEHICLES TABLE ====================
CREATE TABLE IF NOT EXISTS vehicles (
    id            SERIAL PRIMARY KEY,
    customer_id   INTEGER NOT NULL REFERENCES customers(id),
    make          VARCHAR(100) NOT NULL,   -- Brand: Toyota, Honda
    model         VARCHAR(100) NOT NULL,  -- Model name: Corolla
    year          INTEGER NOT NULL,
    license_plate VARCHAR(50) UNIQUE NOT NULL,
    color         VARCHAR(50),
    vin_number    VARCHAR(100) UNIQUE,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== SERVICE STATIONS TABLE ====================
CREATE TABLE IF NOT EXISTS service_stations (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    address    VARCHAR(500) NOT NULL,
    city       VARCHAR(100) NOT NULL,
    phone      VARCHAR(20),
    email      VARCHAR(255),
    is_active  BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== STAFF TABLE ====================
-- Mechanics and technicians who do the actual work
CREATE TABLE IF NOT EXISTS staff (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    station_id  INTEGER NOT NULL REFERENCES service_stations(id),
    designation VARCHAR(100),   -- e.g., Senior Mechanic, Wash Specialist
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== SERVICE BOOKINGS TABLE ====================
CREATE TABLE IF NOT EXISTS service_bookings (
    id                SERIAL PRIMARY KEY,
    customer_id       INTEGER NOT NULL REFERENCES customers(id),
    vehicle_id        INTEGER NOT NULL REFERENCES vehicles(id),
    station_id        INTEGER NOT NULL REFERENCES service_stations(id),
    assigned_staff_id INTEGER REFERENCES staff(id),  -- nullable: assigned later by admin
    service_types     TEXT[] NOT NULL,               -- Array: {"wash","maintenance"}
    status            VARCHAR(50) DEFAULT 'pending', -- pending/confirmed/in_progress/completed/cancelled
    scheduled_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    additional_notes  TEXT,
    created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== QUOTES TABLE ====================
CREATE TABLE IF NOT EXISTS quotes (
    id                      SERIAL PRIMARY KEY,
    booking_id              INTEGER NOT NULL REFERENCES service_bookings(id),
    estimated_amount        NUMERIC(10, 2) NOT NULL,  -- NUMERIC = precise decimal for money
    description             TEXT NOT NULL,
    status                  VARCHAR(50) DEFAULT 'draft', -- draft/sent/approved/rejected
    is_approved_by_customer BOOLEAN DEFAULT FALSE,
    customer_notes          TEXT,
    sent_at                 TIMESTAMP WITH TIME ZONE,  -- when email was sent to customer
    responded_at            TIMESTAMP WITH TIME ZONE,  -- when customer approved/rejected
    created_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==================== BILLINGS TABLE ====================
CREATE TABLE IF NOT EXISTS billings (
    id                  SERIAL PRIMARY KEY,
    quote_id            INTEGER NOT NULL REFERENCES quotes(id),
    quote_amount        NUMERIC(10, 2) NOT NULL,  -- original quote amount for reference
    final_amount        NUMERIC(10, 2) NOT NULL,  -- actual billed amount
    discount_percentage NUMERIC(5, 2) DEFAULT 0.00,
    discount_amount     NUMERIC(10, 2) DEFAULT 0.00,
    notes               TEXT,                     -- explains difference if final != quote
    payment_status      VARCHAR(50) DEFAULT 'unpaid', -- unpaid/paid/partially_paid
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);