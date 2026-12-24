CREATE DATABASE IF NOT EXISTS azure_bay
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE azure_bay;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. RoomTypes Table
CREATE TABLE IF NOT EXISTS RoomTypes (
    type_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    capacity INT NOT NULL,
    size INT,
    bed_type VARCHAR(100),
    image VARCHAR(255),
    CHECK (price >= 0),
    CHECK (capacity > 0)
);

-- 3. Rooms Table
CREATE TABLE IF NOT EXISTS Rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL UNIQUE,
    type_id INT NOT NULL,
    floor INT,
    status ENUM('available', 'maintenance') DEFAULT 'available',
    FOREIGN KEY (type_id) REFERENCES RoomTypes(type_id)
);

-- 4. Bookings Table
CREATE TABLE IF NOT EXISTS Bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'confirmed', 'checked_in',
                'checked_out', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id),
    FOREIGN KEY (room_id) REFERENCES Rooms(room_id),
    CHECK (check_out > check_in),
    CHECK (guests > 0),
    CHECK (total_price >= 0)
);

-- 5. Payments Table
CREATE TABLE IF NOT EXISTS Payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card') NOT NULL,
    status ENUM('pending', 'paid', 'failed',
                'refunded') DEFAULT 'pending',
    payment_date DATETIME,
    FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id),
    CHECK (amount >= 0)
);