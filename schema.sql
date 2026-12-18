-- ============================================================================
-- Agrofy — Complete MySQL Database Schema (54+ Tamil Nadu Vegetables Seeded)
-- Agriculture Logistics & Trade Platform connecting Farmers, Drivers & Buyers
-- ============================================================================

CREATE DATABASE IF NOT EXISTS agrofy_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE agrofy_db;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(15) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Farmer', 'Driver', 'Buyer', 'Admin') NOT NULL DEFAULT 'Farmer',
  pickup_address TEXT NULL,
  delivery_address TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone_number),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ----------------------------------------------------------------------------
-- 2. FARMER_PRODUCTS TABLE (STORES ALL 54 VEGETABLES)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_products (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  category VARCHAR(50) DEFAULT 'Vegetables',
  quantity_available DECIMAL(10, 2) NOT NULL DEFAULT 1000.00,
  unit VARCHAR(20) DEFAULT 'kg',
  price_per_unit DECIMAL(10, 2) NOT NULL,
  retail_min_price DECIMAL(10, 2) NULL,
  retail_max_price DECIMAL(10, 2) NULL,
  district VARCHAR(100) DEFAULT 'Dindigul',
  quality_score VARCHAR(50) DEFAULT '98% Grade A',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_farmer_product_user FOREIGN KEY (farmer_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_farmer (farmer_id),
  INDEX idx_product_name (product_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ----------------------------------------------------------------------------
-- 3. DRIVER_TRANSPORT TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS driver_transport (
  vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
  driver_id INT NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  vehicle_number VARCHAR(30) NOT NULL UNIQUE,
  max_load_capacity DECIMAL(10, 2) NOT NULL,
  price_per_km DECIMAL(10, 2) NOT NULL,
  reefer_temperature VARCHAR(20) DEFAULT '+4.2°C',
  status ENUM('Available', 'On Trip', 'Maintenance') NOT NULL DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_driver_transport_user FOREIGN KEY (driver_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_driver (driver_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ----------------------------------------------------------------------------
-- 4. ORDERS TABLE (THE CONNECTING LINK)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id INT NOT NULL,
  farmer_id INT NOT NULL,
  driver_id INT NULL,
  product_id INT NOT NULL,
  quantity_ordered DECIMAL(10, 2) DEFAULT 100.00,
  total_product_cost DECIMAL(12, 2) NOT NULL,
  total_shipping DECIMAL(12, 2) NOT NULL,
  total_amount DECIMAL(12, 2) GENERATED ALWAYS AS (total_product_cost + total_shipping) STORED,
  distance_km DECIMAL(10, 2) NOT NULL DEFAULT 395.00,
  order_status ENUM('Pending', 'Confirmed', 'In Transit', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  payment_status ENUM('Unpaid', 'Escrow Locked', 'Paid to Farmer', 'Refunded') NOT NULL DEFAULT 'Escrow Locked',
  pickup_otp VARCHAR(6) DEFAULT '4928',
  delivery_eta VARCHAR(50) DEFAULT '2 Hours 15 Mins',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_id) REFERENCES users(user_id),
  CONSTRAINT fk_orders_farmer FOREIGN KEY (farmer_id) REFERENCES users(user_id),
  CONSTRAINT fk_orders_driver FOREIGN KEY (driver_id) REFERENCES users(user_id) ON DELETE SET NULL,
  CONSTRAINT fk_orders_product FOREIGN KEY (product_id) REFERENCES farmer_products(product_id),
  INDEX idx_order_buyer (buyer_id),
  INDEX idx_order_farmer (farmer_id),
  INDEX idx_order_driver (driver_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ----------------------------------------------------------------------------
-- 5. COMPLAINTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaints (
  complaint_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_id INT NULL,
  complaint_text TEXT NOT NULL,
  status ENUM('Open', 'Investigating', 'Resolved') NOT NULL DEFAULT 'Open',
  resolution_notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_complaints_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE SET NULL,
  INDEX idx_complaint_user (user_id),
  INDEX idx_complaint_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ----------------------------------------------------------------------------
-- 6. CHAT_HISTORY TABLE (GEMINI MULTILINGUAL VOICE TRANSCRIPTS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_history (
  chat_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_transcript TEXT NULL,
  assistant_reply TEXT NOT NULL,
  language_detected VARCHAR(10) DEFAULT 'ta',
  interaction_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chat_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_chat_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================================
-- DEMO USER & DRIVER SEED DATA
-- ============================================================================

INSERT INTO users (name, phone_number, password_hash, role, pickup_address, delivery_address) VALUES
('A. Murugesan', '9443188204', '$2b$12$hash1', 'Farmer', 'Palani Main Road, Ottanchatram, Dindigul', NULL),
('S. Karuppasamy', '9789211045', '$2b$12$hash2', 'Driver', 'NH-44 Bypass, Dindigul', NULL),
('Rajesh Kumar (FreshPicks)', '9840122910', '$2b$12$hash3', 'Buyer', NULL, 'Gate 4, Koyambedu Wholesale Market, Chennai');

INSERT INTO driver_transport (driver_id, vehicle_type, vehicle_number, max_load_capacity, price_per_km, reefer_temperature, status) VALUES
(2, 'Eicher 14-ft Cold Reefer Van', 'TN-57-AB-4092', 5000.00, 9.50, '+4.2°C', 'On Trip');


-- ============================================================================
-- 54 TAMIL NADU VEGETABLES DATASET FOR VOICE ASSISTANCE & MARKET INTELLIGENCE
-- ============================================================================

INSERT INTO farmer_products (farmer_id, product_name, category, quantity_available, unit, price_per_unit, retail_min_price, retail_max_price, district, quality_score) VALUES
(1, 'Onion Big (பெரிய வெங்காயம்)', 'Vegetables', 2500.00, 'kg', 34.00, 37.00, 44.00, 'Perambalur', '98% Grade A'),
(1, 'Onion Small (சின்ன வெங்காயம்)', 'Vegetables', 3000.00, 'kg', 62.00, 68.00, 81.00, 'Dindigul', '98% Grade A'),
(1, 'Tomato (தக்காளி)', 'Vegetables', 4500.00, 'kg', 20.00, 22.00, 26.00, 'Ottanchatram', '98% Grade A'),
(1, 'Green Chilli (பச்சை மிளகாய்)', 'Vegetables', 1200.00, 'kg', 59.00, 65.00, 77.00, 'Ramanathapuram', '98% Grade A'),
(1, 'Beetroot (பீட்ரூட்)', 'Vegetables', 1500.00, 'kg', 41.00, 45.00, 53.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Potato (உருளைக்கிழங்கு)', 'Vegetables', 4000.00, 'kg', 23.00, 25.00, 30.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Raw Banana (Plantain) (வாழைக்காய்)', 'Vegetables', 2000.00, 'kg', 10.00, 11.00, 13.00, 'Trichy', '98% Grade A'),
(1, 'Amaranth Leaves (சிறு கீரை)', 'Vegetables', 500.00, 'kg', 9.00, 10.00, 12.00, 'Hosur', 'Fresh Harvest'),
(1, 'Amla (நெல்லிக்காய்)', 'Vegetables', 1000.00, 'kg', 80.00, 88.00, 104.00, 'Dindigul', '98% Grade A'),
(1, 'Ash gourd (சாம்பல் பூசணிக்காய்)', 'Vegetables', 1800.00, 'kg', 17.00, 19.00, 22.00, 'Coimbatore', '98% Grade A'),
(1, 'Baby Corn (சிறிய மக்காச்சோளம்)', 'Vegetables', 800.00, 'kg', 40.00, 44.00, 52.00, 'Salem', '98% Grade A'),
(1, 'Banana Flower (வாழைப்பூ)', 'Vegetables', 600.00, 'kg', 18.00, 20.00, 23.00, 'Trichy', '98% Grade A'),
(1, 'Capsicum (குடைமிளகாய்)', 'Vegetables', 1400.00, 'kg', 52.00, 57.00, 68.00, 'Hosur', '98% Grade A'),
(1, 'Bitter Gourd (பாகற்காய்)', 'Vegetables', 1100.00, 'kg', 44.00, 48.00, 57.00, 'Madurai', '98% Grade A'),
(1, 'Bottle Gourd (சுரைக்காய்)', 'Vegetables', 1600.00, 'kg', 28.00, 31.00, 36.00, 'Dindigul', '98% Grade A'),
(1, 'Butter Beans (பட்டர் பீன்ஸ்)', 'Vegetables', 900.00, 'kg', 47.00, 52.00, 61.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Broad Beans (அவரைக்காய்)', 'Vegetables', 1300.00, 'kg', 40.00, 44.00, 52.00, 'Salem', '98% Grade A'),
(1, 'Cabbage (முட்டைக்கோஸ்)', 'Vegetables', 2200.00, 'kg', 30.00, 33.00, 39.00, 'Ooty', '98% Grade A'),
(1, 'Carrot (கேரட்)', 'Vegetables', 2800.00, 'kg', 55.00, 61.00, 72.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Cauliflower (காலிஃபிளவர்)', 'Vegetables', 1700.00, 'kg', 35.00, 39.00, 46.00, 'Hosur', '98% Grade A'),
(1, 'Cluster beans (கொத்தவரை)', 'Vegetables', 1000.00, 'kg', 44.00, 48.00, 57.00, 'Madurai', '98% Grade A'),
(1, 'Coconut (தேங்காய்)', 'Vegetables', 5000.00, 'kg', 65.00, 72.00, 85.00, 'Pollachi', '98% Grade A'),
(1, 'Colocasia Leaves (சேப்பங்கிழங்கு கீரை)', 'Vegetables', 400.00, 'kg', 15.00, 17.00, 20.00, 'Thanjavur', 'Fresh Harvest'),
(1, 'Colocasia (சேப்பங்கிழங்கு)', 'Vegetables', 1200.00, 'kg', 29.00, 32.00, 38.00, 'Salem', '98% Grade A'),
(1, 'Coriander Leaves (கொத்துமல்லி)', 'Vegetables', 600.00, 'kg', 13.00, 14.00, 17.00, 'Hosur', 'Fresh Harvest'),
(1, 'Corn (மக்காச்சோளம்)', 'Vegetables', 3500.00, 'kg', 30.00, 33.00, 39.00, 'Perambalur', '98% Grade A'),
(1, 'Cucumber (வெள்ளரிக்காய்)', 'Vegetables', 2000.00, 'kg', 27.00, 30.00, 35.00, 'Dindigul', '98% Grade A'),
(1, 'Curry Leaves (கறிவேப்பிலை)', 'Vegetables', 700.00, 'kg', 36.00, 40.00, 47.00, 'Karur', 'Fresh Harvest'),
(1, 'Dill Leaves (வெந்தயம் இலைகள்)', 'Vegetables', 300.00, 'kg', 11.00, 12.00, 14.00, 'Hosur', 'Fresh Harvest'),
(1, 'Drumsticks (முருங்கைக்காய்)', 'Vegetables', 1500.00, 'kg', 50.00, 55.00, 65.00, 'Aravakurichi', '98% Grade A'),
(1, 'Brinjal (கத்திரிக்காய்)', 'Vegetables', 1900.00, 'kg', 37.00, 41.00, 48.00, 'Madurai', '98% Grade A'),
(1, 'Brinjal (Big) (பெரிய கத்திரிக்காய்)', 'Vegetables', 1100.00, 'kg', 85.00, 94.00, 111.00, 'Hosur', '98% Grade A'),
(1, 'Elephant Yam (சேனைக்கிழங்கு)', 'Vegetables', 1600.00, 'kg', 39.00, 43.00, 51.00, 'Erode', '98% Grade A'),
(1, 'Fenugreek Leaves (வெந்தயக்கீரை)', 'Vegetables', 500.00, 'kg', 12.00, 13.00, 16.00, 'Hosur', 'Fresh Harvest'),
(1, 'French Beans (பீன்ஸ்)', 'Vegetables', 1400.00, 'kg', 77.00, 85.00, 100.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Garlic (பூண்டு)', 'Vegetables', 800.00, 'kg', 184.00, 202.00, 239.00, 'Ooty', '98% Grade A'),
(1, 'Ginger (இஞ்சி)', 'Vegetables', 1200.00, 'kg', 100.00, 110.00, 130.00, 'Wayanad / Salem', '98% Grade A'),
(1, 'Onion Green (பச்சை வெங்காயம்)', 'Vegetables', 900.00, 'kg', 33.00, 36.00, 43.00, 'Hosur', '98% Grade A'),
(1, 'Green Peas (பச்சை பட்டாணி)', 'Vegetables', 1300.00, 'kg', 55.00, 61.00, 72.00, 'Nilgiris (Ooty)', '98% Grade A'),
(1, 'Ivy Gourd (கோவைக்காய்)', 'Vegetables', 1000.00, 'kg', 37.00, 41.00, 48.00, 'Dindigul', '98% Grade A'),
(1, 'Lemon (Lime) (எலுமிச்சை)', 'Vegetables', 2100.00, 'kg', 50.00, 55.00, 65.00, 'Puliyangudi', '98% Grade A'),
(1, 'Mango Raw (மாங்காய்)', 'Vegetables', 1800.00, 'kg', 54.00, 59.00, 70.00, 'Salem', '98% Grade A'),
(1, 'Mint Leaves (புதினா)', 'Vegetables', 400.00, 'kg', 5.00, 6.00, 7.00, 'Coimbatore', 'Fresh Harvest'),
(1, 'Mushroom (காளான்)', 'Vegetables', 600.00, 'kg', 76.00, 84.00, 99.00, 'Ooty', '98% Grade A'),
(1, 'Mustard Leaves (கடுகு இலைகள்)', 'Vegetables', 300.00, 'kg', 12.00, 13.00, 16.00, 'Hosur', 'Fresh Harvest'),
(1, 'Ladies Finger (வெண்டைக்காய்)', 'Vegetables', 1600.00, 'kg', 39.00, 43.00, 51.00, 'Ottanchatram', '98% Grade A'),
(1, 'Pumpkin (பூசணி)', 'Vegetables', 2500.00, 'kg', 20.00, 22.00, 26.00, 'Coimbatore', '98% Grade A'),
(1, 'Radish (முள்ளங்கி)', 'Vegetables', 1400.00, 'kg', 32.00, 35.00, 42.00, 'Hosur', '98% Grade A'),
(1, 'Ridge Gourd (பீர்க்கங்காய்)', 'Vegetables', 1200.00, 'kg', 38.00, 42.00, 49.00, 'Dindigul', '98% Grade A'),
(1, 'Shallot (Pearl Onion) (சிறிய வெங்காயம்)', 'Vegetables', 1500.00, 'kg', 40.00, 44.00, 52.00, 'Perambalur', '98% Grade A'),
(1, 'Snake Gourd (புடலங்காய்)', 'Vegetables', 1300.00, 'kg', 35.00, 39.00, 46.00, 'Madurai', '98% Grade A'),
(1, 'Sorrel Leaves (புளிச்ச கீரை)', 'Vegetables', 400.00, 'kg', 11.00, 12.00, 14.00, 'Thanjavur', 'Fresh Harvest'),
(1, 'Spinach (கீரை)', 'Vegetables', 500.00, 'kg', 11.00, 12.00, 14.00, 'Hosur', 'Fresh Harvest'),
(1, 'Sweet Potato (இனிப்பு உருளைக்கிழங்கு)', 'Vegetables', 1700.00, 'kg', 33.00, 36.00, 43.00, 'Cuddalore', '98% Grade A');

-- CONNECTING SAMPLE ORDER
INSERT INTO orders (buyer_id, farmer_id, driver_id, product_id, quantity_ordered, total_product_cost, total_shipping, distance_km, order_status, payment_status) VALUES
(3, 1, 2, 3, 4500.00, 90000.00, 4250.00, 395.00, 'In Transit', 'Escrow Locked');

INSERT INTO complaints (user_id, order_id, complaint_text, status) VALUES
(1, 1, 'Reefer temperature verification requested for transit batch #TRP-8802.', 'Open');
