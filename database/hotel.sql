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