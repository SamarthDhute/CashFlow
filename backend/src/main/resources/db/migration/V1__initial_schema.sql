-- =========================================================
-- PennyPilot V1 — Database Schema
-- Version: V1
-- =========================================================

-- Table: categories
CREATE TABLE categories (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(50)  NOT NULL,
    description  VARCHAR(255),
    color_code   VARCHAR(7),
    is_default   BOOLEAN      NOT NULL DEFAULT FALSE,
    is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Case-insensitive uniqueness on category name
CREATE UNIQUE INDEX uk_categories_name_lower ON categories (LOWER(name));

-- Table: expenses
CREATE TABLE expenses (
    id            BIGSERIAL PRIMARY KEY,
    title         VARCHAR(150)   NOT NULL,
    amount        NUMERIC(14,2)  NOT NULL CHECK (amount > 0),
    category_id   BIGINT         NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    expense_date  DATE           NOT NULL,
    description   VARCHAR(500),
    created_at    TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX idx_expenses_category_id  ON expenses (category_id);
CREATE INDEX idx_expenses_expense_date ON expenses (expense_date);

-- Trigger: auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_expenses_updated_at
    BEFORE UPDATE ON expenses
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Seed data: default categories
INSERT INTO categories (name, description, color_code, is_default, is_active) VALUES
    ('Food',          'Groceries, dining out, food delivery',   '#FF6B6B', TRUE, TRUE),
    ('Transport',     'Fuel, public transit, cab rides',        '#4D96FF', TRUE, TRUE),
    ('Shopping',      'Clothing, electronics, general retail',  '#FFB84C', TRUE, TRUE),
    ('Bills',         'Utilities, rent, subscriptions',         '#6BCB77', TRUE, TRUE),
    ('Health',        'Medical, pharmacy, fitness',             '#C780FA', TRUE, TRUE),
    ('Entertainment', 'Movies, games, hobbies',                 '#FF6FB5', TRUE, TRUE),
    ('Other',         'Anything that does not fit elsewhere',   '#A0A0A0', TRUE, TRUE);
