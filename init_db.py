import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'agrofy.db')

print(f"Initializing Agrofy SQLite Database with 54+ Vegetables at: {db_path}")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Enable Foreign Key Constraints
cursor.execute("PRAGMA foreign_keys = ON;")

# Recreate Tables
cursor.execute("DROP TABLE IF EXISTS chat_history;")
cursor.execute("DROP TABLE IF EXISTS complaints;")
cursor.execute("DROP TABLE IF EXISTS orders;")
cursor.execute("DROP TABLE IF EXISTS driver_transport;")
cursor.execute("DROP TABLE IF EXISTS farmer_products;")
cursor.execute("DROP TABLE IF EXISTS users;")

# 1. USERS TABLE
cursor.execute("""
CREATE TABLE users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone_number TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('Farmer', 'Driver', 'Buyer', 'Admin')) NOT NULL DEFAULT 'Farmer',
    pickup_address TEXT,
    delivery_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

# 2. FARMER_PRODUCTS TABLE
cursor.execute("""
CREATE TABLE farmer_products (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT DEFAULT 'Vegetables',
    quantity_available REAL NOT NULL DEFAULT 1000.00,
    unit TEXT DEFAULT 'kg',
    wholesale_price REAL NOT NULL,
    retail_min_price REAL NOT NULL,
    retail_max_price REAL NOT NULL,
    district TEXT NOT NULL,
    quality_score TEXT DEFAULT '98% Grade A',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(user_id) ON DELETE CASCADE
);
""")

# 3. DRIVER_TRANSPORT TABLE
cursor.execute("""
CREATE TABLE driver_transport (
    vehicle_id INTEGER PRIMARY KEY AUTOINCREMENT,
    driver_id INTEGER NOT NULL,
    vehicle_type TEXT NOT NULL,
    vehicle_number TEXT NOT NULL UNIQUE,
    max_load_capacity REAL NOT NULL,
    price_per_km REAL NOT NULL,
    reefer_temperature TEXT DEFAULT '+4.2°C',
    status TEXT CHECK(status IN ('Available', 'On Trip', 'Maintenance')) NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id) REFERENCES users(user_id) ON DELETE CASCADE
);
""")

# 4. ORDERS TABLE (THE CONNECTING LINK)
cursor.execute("""
CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
    buyer_id INTEGER NOT NULL,
    farmer_id INTEGER NOT NULL,
    driver_id INTEGER,
    product_id INTEGER NOT NULL,
    quantity_ordered REAL NOT NULL,
    total_product_cost REAL NOT NULL,
    total_shipping_cost REAL NOT NULL,
    total_amount REAL GENERATED ALWAYS AS (total_product_cost + total_shipping_cost),
    distance_km REAL NOT NULL DEFAULT 0.00,
    order_status TEXT CHECK(order_status IN ('Pending', 'Confirmed', 'In Transit', 'Delivered', 'Cancelled')) NOT NULL DEFAULT 'Pending',
    payment_status TEXT CHECK(payment_status IN ('Unpaid', 'Escrow Locked', 'Paid to Farmer', 'Refunded')) NOT NULL DEFAULT 'Escrow Locked',
    pickup_otp TEXT DEFAULT '4928',
    delivery_eta TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(user_id),
    FOREIGN KEY (farmer_id) REFERENCES users(user_id),
    FOREIGN KEY (driver_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (product_id) REFERENCES farmer_products(product_id)
);
""")

# 5. COMPLAINTS TABLE
cursor.execute("""
CREATE TABLE complaints (
    complaint_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    order_id INTEGER,
    complaint_text TEXT NOT NULL,
    status TEXT CHECK(status IN ('Open', 'Investigating', 'Resolved')) NOT NULL DEFAULT 'Open',
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE SET NULL
);
""")

# 6. CHAT_HISTORY TABLE
cursor.execute("""
CREATE TABLE chat_history (
    chat_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    user_transcript TEXT,
    assistant_reply TEXT NOT NULL,
    language_detected TEXT DEFAULT 'ta',
    interaction_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
""")

# INSERT DEMO USERS
cursor.execute("""
INSERT INTO users (name, phone_number, password_hash, role, pickup_address, delivery_address) VALUES
('A. Murugesan', '9443188204', '$2b$12$hash1', 'Farmer', 'Palani Main Road, Ottanchatram, Dindigul', NULL),
('S. Karuppasamy', '9789211045', '$2b$12$hash2', 'Driver', 'NH-44 Bypass, Dindigul', NULL),
('Rajesh Kumar (FreshPicks)', '9840122910', '$2b$12$hash3', 'Buyer', NULL, 'Gate 4, Koyambedu Wholesale Market, Chennai');
""")

# INSERT ALL 54 VEGETABLES DATASET
vegetables_dataset = [
    ("Onion Big (பெரிய வெங்காயம்)", 34.0, 37.0, 44.0, "Perambalur"),
    ("Onion Small (சின்ன வெங்காயம்)", 62.0, 68.0, 81.0, "Dindigul"),
    ("Tomato (தக்காளி)", 20.0, 22.0, 26.0, "Ottanchatram"),
    ("Green Chilli (பச்சை மிளகாய்)", 59.0, 65.0, 77.0, "Ramanathapuram"),
    ("Beetroot (பீட்ரூட்)", 41.0, 45.0, 53.0, "Nilgiris (Ooty)"),
    ("Potato (உருளைக்கிழங்கு)", 23.0, 25.0, 30.0, "Nilgiris (Ooty)"),
    ("Raw Banana (Plantain) (வாழைக்காய்)", 10.0, 11.0, 13.0, "Trichy"),
    ("Amaranth Leaves (சிறு கீரை)", 9.0, 10.0, 12.0, "Hosur"),
    ("Amla (நெல்லிக்காய்)", 80.0, 88.0, 104.0, "Dindigul"),
    ("Ash gourd (சாம்பல் பூசணிக்காய்)", 17.0, 19.0, 22.0, "Coimbatore"),
    ("Baby Corn (சிறிய மக்காச்சோளம்)", 40.0, 44.0, 52.0, "Salem"),
    ("Banana Flower (வாழைப்பூ)", 18.0, 20.0, 23.0, "Trichy"),
    ("Capsicum (குடைமிளகாய்)", 52.0, 57.0, 68.0, "Hosur"),
    ("Bitter Gourd (பாகற்காய்)", 44.0, 48.0, 57.0, "Madurai"),
    ("Bottle Gourd (சுரைக்காய்)", 28.0, 31.0, 36.0, "Dindigul"),
    ("Butter Beans (பட்டர் பீன்ஸ்)", 47.0, 52.0, 61.0, "Nilgiris (Ooty)"),
    ("Broad Beans (அவரைக்காய்)", 40.0, 44.0, 52.0, "Salem"),
    ("Cabbage (முட்டைக்கோஸ்)", 30.0, 33.0, 39.0, "Ooty"),
    ("Carrot (கேரட்)", 55.0, 61.0, 72.0, "Nilgiris (Ooty)"),
    ("Cauliflower (காலிஃபிளவர்)", 35.0, 39.0, 46.0, "Hosur"),
    ("Cluster beans (கொத்தவரை)", 44.0, 48.0, 57.0, "Madurai"),
    ("Coconut (தேங்காய்)", 65.0, 72.0, 85.0, "Pollachi"),
    ("Colocasia Leaves (சேப்பங்கிழங்கு கீரை)", 15.0, 17.0, 20.0, "Thanjavur"),
    ("Colocasia (சேப்பங்கிழங்கு)", 29.0, 32.0, 38.0, "Salem"),
    ("Coriander Leaves (கொத்துமல்லி)", 13.0, 14.0, 17.0, "Hosur"),
    ("Corn (மக்காச்சோளம்)", 30.0, 33.0, 39.0, "Perambalur"),
    ("Cucumber (வெள்ளரிக்காய்)", 27.0, 30.0, 35.0, "Dindigul"),
    ("Curry Leaves (கறிவேப்பிலை)", 36.0, 40.0, 47.0, "Karur"),
    ("Dill Leaves (வெந்தயம் இலைகள்)", 11.0, 12.0, 14.0, "Hosur"),
    ("Drumsticks (முருங்கைக்காய்)", 50.0, 55.0, 65.0, "Aravakurichi"),
    ("Brinjal (கத்திரிக்காய்)", 37.0, 41.0, 48.0, "Madurai"),
    ("Brinjal (Big) (பெரிய கத்திரிக்காய்)", 85.0, 94.0, 111.0, "Hosur"),
    ("Elephant Yam (சேனைக்கிழங்கு)", 39.0, 43.0, 51.0, "Erode"),
    ("Fenugreek Leaves (வெந்தயக்கீரை)", 12.0, 13.0, 16.0, "Hosur"),
    ("French Beans (பீன்ஸ்)", 77.0, 85.0, 100.0, "Nilgiris (Ooty)"),
    ("Garlic (பூண்டு)", 184.0, 202.0, 239.0, "Ooty"),
    ("Ginger (இஞ்சி)", 100.0, 110.0, 130.0, "Wayanad / Salem"),
    ("Onion Green (பச்சை வெங்காயம்)", 33.0, 36.0, 43.0, "Hosur"),
    ("Green Peas (பச்சை பட்டாணி)", 55.0, 61.0, 72.0, "Nilgiris (Ooty)"),
    ("Ivy Gourd (கோவைக்காய்)", 37.0, 41.0, 48.0, "Dindigul"),
    ("Lemon (Lime) (எலுமிச்சை)", 50.0, 55.0, 65.0, "Puliyangudi"),
    ("Mango Raw (மாங்காய்)", 54.0, 59.0, 70.0, "Salem"),
    ("Mint Leaves (புதினா)", 5.0, 6.0, 7.0, "Coimbatore"),
    ("Mushroom (காளான்)", 76.0, 84.0, 99.0, "Ooty"),
    ("Mustard Leaves (கடுகு இலைகள்)", 12.0, 13.0, 16.0, "Hosur"),
    ("Ladies Finger (வெண்டைக்காய்)", 39.0, 43.0, 51.0, "Ottanchatram"),
    ("Pumpkin (பூசணி)", 20.0, 22.0, 26.0, "Coimbatore"),
    ("Radish (முள்ளங்கி)", 32.0, 35.0, 42.0, "Hosur"),
    ("Ridge Gourd (பீர்க்கங்காய்)", 38.0, 42.0, 49.0, "Dindigul"),
    ("Shallot (Pearl Onion) (சிறிய வெங்காயம்)", 40.0, 44.0, 52.0, "Perambalur"),
    ("Snake Gourd (புடலங்காய்)", 35.0, 39.0, 46.0, "Madurai"),
    ("Sorrel Leaves (புளிச்ச கீரை)", 11.0, 12.0, 14.0, "Thanjavur"),
    ("Spinach (கீரை)", 11.0, 12.0, 14.0, "Hosur"),
    ("Sweet Potato (இனிப்பு உருளைக்கிழங்கு)", 33.0, 36.0, 43.0, "Cuddalore")
]

for veg in vegetables_dataset:
    cursor.execute("""
    INSERT INTO farmer_products (farmer_id, product_name, category, quantity_available, unit, wholesale_price, retail_min_price, retail_max_price, district, quality_score)
    VALUES (1, ?, 'Vegetables', 2500.00, '1kg', ?, ?, ?, ?, '98% Grade A');
    """, (veg[0], veg[1], veg[2], veg[3], veg[4]))

cursor.execute("""
INSERT INTO driver_transport (driver_id, vehicle_type, vehicle_number, max_load_capacity, price_per_km, reefer_temperature, status) VALUES
(2, 'Eicher 14-ft Cold Reefer Van', 'TN-57-AB-4092', 5000.00, 9.50, '+4.2°C', 'On Trip');
""")

cursor.execute("""
INSERT INTO orders (buyer_id, farmer_id, driver_id, product_id, quantity_ordered, total_product_cost, total_shipping_cost, distance_km, order_status, payment_status, pickup_otp, delivery_eta) VALUES
(3, 1, 2, 3, 4500.00, 90000.00, 4250.00, 395.00, 'In Transit', 'Escrow Locked', '4928', '2 Hours 15 Mins');
""")

cursor.execute("""
INSERT INTO complaints (user_id, order_id, complaint_text, status) VALUES
(1, 1, 'Reefer temperature verification requested for transit batch #TRP-8802.', 'Open');
""")

conn.commit()
conn.close()
print(f"Successfully inserted {len(vegetables_dataset)} vegetables into Agrofy SQLite Database!")
