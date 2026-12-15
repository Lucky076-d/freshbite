-- FreshBite schema (MySQL 8.0.16+, InnoDB, utf8mb4). Times are stored in UTC.
-- Run inside an empty database, e.g.  mysql -u USER -p freshbite < database/schema.sql

-- ---------- Location configuration ----------
CREATE TABLE cities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(80) NOT NULL UNIQUE,
  district VARCHAR(80) NOT NULL,
  state VARCHAR(80) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  center_latitude DECIMAL(9,6) NOT NULL,
  center_longitude DECIMAL(9,6) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (name, district, state, country),
  CHECK (center_latitude BETWEEN -90 AND 90),
  CHECK (center_longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE delivery_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  pincode CHAR(6) NOT NULL,
  center_latitude DECIMAL(9,6),
  center_longitude DECIMAL(9,6),
  radius_km DECIMAL(5,2) NOT NULL DEFAULT 5.00,
  delivery_fee DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (city_id, name),
  FOREIGN KEY (city_id) REFERENCES cities(id),
  CHECK (radius_km > 0),
  CHECK (delivery_fee >= 0)
) ENGINE=InnoDB;

-- ---------- Users and roles ----------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','restaurant_owner','delivery_partner','admin') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  dietary_preference ENUM('any','veg','non_veg','vegan','egg') NOT NULL DEFAULT 'any',
  default_budget DECIMAL(10,2),
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  city_id INT NOT NULL,
  delivery_area_id INT,
  label VARCHAR(30) NOT NULL DEFAULT 'Home',
  address_line VARCHAR(255) NOT NULL,
  landmark VARCHAR(150),
  pincode CHAR(6) NOT NULL,
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (city_id) REFERENCES cities(id),
  FOREIGN KEY (delivery_area_id) REFERENCES delivery_areas(id),
  CHECK (latitude BETWEEN -90 AND 90),
  CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE restaurants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_user_id INT NOT NULL,
  city_id INT NOT NULL,
  delivery_area_id INT,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  phone VARCHAR(15) NOT NULL,
  address_line VARCHAR(255) NOT NULL,
  landmark VARCHAR(150),
  pincode CHAR(6) NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  image_path VARCHAR(255),
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  approval_status ENUM('pending','approved','rejected','suspended') NOT NULL DEFAULT 'pending',
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users(id),
  FOREIGN KEY (city_id) REFERENCES cities(id),
  FOREIGN KEY (delivery_area_id) REFERENCES delivery_areas(id),
  INDEX idx_restaurant_city (city_id, approval_status),
  CHECK (commission_rate BETWEEN 0 AND 100),
  CHECK (latitude BETWEEN -90 AND 90),
  CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE restaurant_hours (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  day_of_week TINYINT NOT NULL,          -- 0 = Monday
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,               -- earlier than opens_at means overnight
  UNIQUE (restaurant_id, day_of_week, opens_at),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
  CHECK (day_of_week BETWEEN 0 AND 6)
) ENGINE=InnoDB;

-- ---------- Menu ----------
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  name VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE (restaurant_id, name),
  UNIQUE (id, restaurant_id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
) ENGINE=InnoDB;

CREATE TABLE food_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  diet_type ENUM('veg','non_veg','vegan','egg') NOT NULL,
  prep_time_minutes SMALLINT NOT NULL DEFAULT 20,
  image_path VARCHAR(255),
  calories DECIMAL(7,2),
  protein_g DECIMAL(6,2),
  carbs_g DECIMAL(6,2),
  fat_g DECIMAL(6,2),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  FOREIGN KEY (category_id, restaurant_id) REFERENCES categories(id, restaurant_id),
  CHECK (price >= 0)
) ENGINE=InnoDB;

CREATE TABLE food_options (                -- customization, e.g. size, extra cheese
  id INT AUTO_INCREMENT PRIMARY KEY,
  food_item_id INT NOT NULL,
  group_name VARCHAR(60) NOT NULL,
  name VARCHAR(80) NOT NULL,
  extra_price DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (food_item_id, group_name, name),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id),
  CHECK (extra_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE tags (                        -- mood, cuisine, taste
  id INT AUTO_INCREMENT PRIMARY KEY,
  tag_type ENUM('mood','cuisine','taste') NOT NULL,
  name VARCHAR(60) NOT NULL,
  UNIQUE (tag_type, name)
) ENGINE=InnoDB;

CREATE TABLE food_item_tags (
  food_item_id INT NOT NULL,
  tag_id INT NOT NULL,
  PRIMARY KEY (food_item_id, tag_id),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE inventory (                   -- ingredient stock per restaurant
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  ingredient_name VARCHAR(100) NOT NULL,
  quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  low_stock_threshold DECIMAL(10,3) NOT NULL DEFAULT 0,
  expiry_date DATE,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (restaurant_id, ingredient_name),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  CHECK (quantity >= 0)
) ENGINE=InnoDB;

CREATE TABLE food_item_ingredients (       -- service layer checks same restaurant
  food_item_id INT NOT NULL,
  inventory_id INT NOT NULL,
  quantity_used DECIMAL(10,3) NOT NULL,
  PRIMARY KEY (food_item_id, inventory_id),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id) ON DELETE CASCADE,
  FOREIGN KEY (inventory_id) REFERENCES inventory(id) ON DELETE CASCADE,
  CHECK (quantity_used > 0)
) ENGINE=InnoDB;

CREATE TABLE allergens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE food_item_allergens (
  food_item_id INT NOT NULL,
  allergen_id INT NOT NULL,
  PRIMARY KEY (food_item_id, allergen_id),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id) ON DELETE CASCADE,
  FOREIGN KEY (allergen_id) REFERENCES allergens(id)
) ENGINE=InnoDB;

CREATE TABLE customer_allergens (
  customer_id INT NOT NULL,
  allergen_id INT NOT NULL,
  PRIMARY KEY (customer_id, allergen_id),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (allergen_id) REFERENCES allergens(id)
) ENGINE=InnoDB;

CREATE TABLE favourites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  restaurant_id INT,
  food_item_id INT,
  UNIQUE (customer_id, restaurant_id),
  UNIQUE (customer_id, food_item_id),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id),
  CHECK ((restaurant_id IS NULL) <> (food_item_id IS NULL))
) ENGINE=InnoDB;

-- ---------- Cart ----------
CREATE TABLE carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL UNIQUE,         -- one active cart
  restaurant_id INT NOT NULL,              -- one restaurant per cart
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
) ENGINE=InnoDB;

CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id INT NOT NULL,
  food_item_id INT NOT NULL,
  quantity SMALLINT NOT NULL,
  note VARCHAR(200),
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (food_item_id) REFERENCES food_items(id),
  CHECK (quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE cart_item_options (
  cart_item_id INT NOT NULL,
  food_option_id INT NOT NULL,
  PRIMARY KEY (cart_item_id, food_option_id),
  FOREIGN KEY (cart_item_id) REFERENCES cart_items(id) ON DELETE CASCADE,
  FOREIGN KEY (food_option_id) REFERENCES food_options(id)
) ENGINE=InnoDB;

-- ---------- Coupons and orders ----------
CREATE TABLE coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT,                       -- NULL = platform-wide
  code VARCHAR(30) NOT NULL UNIQUE,
  discount_type ENUM('percent','flat') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  max_discount DECIMAL(10,2),
  valid_from DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  usage_limit INT,
  per_customer_limit INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  CHECK (discount_value > 0),
  CHECK (valid_until > valid_from)
) ENGINE=InnoDB;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  address_id INT NOT NULL,
  city_id INT NOT NULL,
  coupon_id INT,
  status ENUM('placed','accepted','rejected','preparing','ready','picked_up','delivered','cancelled')
    NOT NULL DEFAULT 'placed',
  subtotal DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  -- address snapshot: never changes after the order is placed
  delivery_address VARCHAR(255) NOT NULL,
  delivery_landmark VARCHAR(150),
  delivery_pincode CHAR(6) NOT NULL,
  delivery_latitude DECIMAL(9,6),
  delivery_longitude DECIMAL(9,6),
  placed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  FOREIGN KEY (address_id) REFERENCES addresses(id),
  FOREIGN KEY (city_id) REFERENCES cities(id),
  FOREIGN KEY (coupon_id) REFERENCES coupons(id),
  INDEX idx_orders_restaurant (restaurant_id, status),
  INDEX idx_orders_customer (customer_id, placed_at),
  CHECK (subtotal >= 0 AND total_amount >= 0)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  food_item_id INT NOT NULL,
  item_name VARCHAR(150) NOT NULL,         -- snapshot
  unit_price DECIMAL(10,2) NOT NULL,       -- snapshot, includes options
  quantity SMALLINT NOT NULL,
  note VARCHAR(200),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (food_item_id) REFERENCES food_items(id),
  CHECK (quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE order_item_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_item_id INT NOT NULL,
  option_name VARCHAR(150) NOT NULL,       -- snapshot
  extra_price DECIMAL(8,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (order_item_id) REFERENCES order_items(id)
) ENGINE=InnoDB;

CREATE TABLE order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status VARCHAR(20) NOT NULL,
  changed_by_user_id INT,
  note VARCHAR(255),
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (changed_by_user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE payments (                    -- several rows allow retries and bill splitting
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  payer_user_id INT NOT NULL,
  method ENUM('cod','upi','card','mock') NOT NULL,
  status ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  amount DECIMAL(10,2) NOT NULL,
  transaction_ref VARCHAR(100) UNIQUE,     -- never store card or UPI secrets
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (payer_user_id) REFERENCES users(id),
  CHECK (amount >= 0)
) ENGINE=InnoDB;

-- ---------- Delivery ----------
CREATE TABLE delivery_partners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  city_id INT NOT NULL,
  vehicle_type ENUM('bicycle','bike','scooter','car') NOT NULL,
  vehicle_number VARCHAR(20),
  max_active_orders TINYINT NOT NULL DEFAULT 1,
  approval_status ENUM('pending','approved','rejected','suspended') NOT NULL DEFAULT 'pending',
  is_online BOOLEAN NOT NULL DEFAULT FALSE,
  current_latitude DECIMAL(9,6),
  current_longitude DECIMAL(9,6),
  location_updated_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (city_id) REFERENCES cities(id),
  INDEX idx_partner_available (city_id, is_online, approval_status),
  CHECK (max_active_orders > 0)
) ENGINE=InnoDB;

CREATE TABLE deliveries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL UNIQUE,
  delivery_partner_id INT,
  status ENUM('unassigned','assigned','picked_up','delivered','failed','cancelled')
    NOT NULL DEFAULT 'unassigned',
  pickup_latitude DECIMAL(9,6) NOT NULL,
  pickup_longitude DECIMAL(9,6) NOT NULL,
  dropoff_latitude DECIMAL(9,6),
  dropoff_longitude DECIMAL(9,6),
  estimated_distance_km DECIMAL(7,2),
  estimated_duration_min SMALLINT,
  partner_earning DECIMAL(10,2) NOT NULL DEFAULT 0,
  assigned_at DATETIME,
  picked_up_at DATETIME,
  delivered_at DATETIME,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
) ENGINE=InnoDB;

CREATE TABLE delivery_requests (           -- offers a partner can accept or reject
  id INT AUTO_INCREMENT PRIMARY KEY,
  delivery_id INT NOT NULL,
  delivery_partner_id INT NOT NULL,
  response ENUM('pending','accepted','rejected','expired') NOT NULL DEFAULT 'pending',
  offered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  responded_at DATETIME,
  FOREIGN KEY (delivery_id) REFERENCES deliveries(id),
  FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
) ENGINE=InnoDB;

CREATE TABLE delivery_routes (             -- used from Phase 6 (multi-stop)
  id INT AUTO_INCREMENT PRIMARY KEY,
  delivery_partner_id INT NOT NULL,
  status ENUM('planned','active','completed','cancelled') NOT NULL DEFAULT 'planned',
  start_latitude DECIMAL(9,6) NOT NULL,
  start_longitude DECIMAL(9,6) NOT NULL,
  total_distance_km DECIMAL(8,2),
  total_duration_min INT,
  algorithm VARCHAR(40),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
) ENGINE=InnoDB;

CREATE TABLE route_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  delivery_id INT NOT NULL,
  stop_type ENUM('pickup','dropoff') NOT NULL,
  sequence_no SMALLINT NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  eta DATETIME,
  completed_at DATETIME,
  UNIQUE (route_id, sequence_no),
  UNIQUE (route_id, delivery_id, stop_type),
  FOREIGN KEY (route_id) REFERENCES delivery_routes(id),
  FOREIGN KEY (delivery_id) REFERENCES deliveries(id)
) ENGINE=InnoDB;

-- ---------- Feedback ----------
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL UNIQUE,            -- customer and restaurant come from the order
  restaurant_rating TINYINT NOT NULL,
  delivery_rating TINYINT,
  comment TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  CHECK (restaurant_rating BETWEEN 1 AND 5),
  CHECK (delivery_rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

CREATE TABLE complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_id INT,
  subject VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
  resolution TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB;
