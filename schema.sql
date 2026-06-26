CREATE DATABASE IF NOT EXISTS shop_management;
USE shop_management;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    role ENUM('MANAGER', 'SHOPKEEPER') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    category_id INT,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    total_amount DECIMAL(10,2) NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Seed default Manager user (password: admin123, bcrypt hashed)
INSERT IGNORE INTO users (username, password, full_name, email, role)
VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'System Admin', 'admin@shop.com', 'MANAGER');

-- Seed categories
INSERT IGNORE INTO categories (id, name) VALUES 
(1, 'Electronics'), (2, 'Clothing'), (3, 'Groceries'), (4, 'Stationery'), (5, 'Home & Kitchen');

-- Seed products
INSERT IGNORE INTO products (id, name, description, price, stock, category_id, image_url) VALUES
(1, 'Smartphone Pro', 'Flagship smartphone with stunning OLED display and pro cameras.', 69999.00, 25, 1, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80'),
(2, 'Noise-Cancelling Headphones', 'Premium sound and active noise cancellation for complete immersion.', 14999.00, 15, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'),
(3, 'Classic Cotton T-Shirt', 'Soft, breathable 100% organic cotton t-shirt.', 999.00, 100, 2, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80'),
(4, 'Denim Jacket', 'Timeless casual denim jacket with premium brass buttons.', 3499.00, 40, 2, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=600&q=80'),
(5, 'Organic Almond Milk', 'Unsweetened organic almond milk, rich in calcium.', 299.00, 60, 3, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80'),
(6, 'Dark Roast Coffee Beans', 'Rich, full-bodied dark roast Arabica coffee beans.', 599.00, 80, 3, 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80'),
(7, 'Hardcover Journal Notebook', 'Premium quality ruled notebook with elegant faux-leather cover.', 499.00, 120, 4, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=80'),
(8, 'Elegance Fountain Pen', 'Sophisticated fountain pen with fine metal nib and ink converter.', 1299.00, 35, 4, 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80'),
(9, 'Non-Stick Cookware Set', 'Durable non-stick pots and pans set for everyday culinary creations.', 4599.00, 20, 5, 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80'),
(10, 'Stainless Steel Water Bottle', 'Double-wall vacuum insulated flask keeping drinks cold for 24h.', 899.00, 75, 5, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80');

