-- ============================================================
-- Hostel Management System — Database Schema
-- Import via phpMyAdmin or: mysql -u root -p < hostel_db.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS hostel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hostel_db;

-- ----------------------------------------------------------------
-- Admins table
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,          -- bcrypt hashed
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- Students table
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  usn                 VARCHAR(20) NOT NULL UNIQUE,   -- University Seat Number
  name                VARCHAR(100) NOT NULL,
  email               VARCHAR(100),
  phone               VARCHAR(15),
  branch              VARCHAR(50),
  year                TINYINT UNSIGNED,              -- 1‑4
  photo               VARCHAR(255),                  -- relative path in uploads/
  -- Hostel info
  room_number         VARCHAR(10),
  floor               VARCHAR(10),
  block               VARCHAR(10),
  -- Address info
  permanent_address   TEXT,
  city                VARCHAR(80),
  distance_from_home  VARCHAR(30),                   -- e.g. "120 km"
  -- Parents info
  parent_name         VARCHAR(100),
  parent_contact      VARCHAR(15),
  -- Meta
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- Seed: default admin  (password = admin@123)
-- ----------------------------------------------------------------
INSERT INTO admins (name, email, password) VALUES
('Hostel Admin', 'admin@hostel.edu',
 '$2y$10$EIy7CmB3/Q3v5JFZvLSfWe5z1r8C1kqMhgEH0xLVjPvLr.aTzJAIu')
ON DUPLICATE KEY UPDATE id = id;

-- ----------------------------------------------------------------
-- Sample students (remove in production)
-- ----------------------------------------------------------------
INSERT INTO students (usn, name, email, phone, branch, year, room_number, floor, block, permanent_address, city, distance_from_home, parent_name, parent_contact) VALUES
('1GS21CS001', 'Ananya Sharma',    'ananya@example.com',  '9876543210', 'CSE', 2, '201', '2', 'A', '12 MG Road',        'Bangalore',  '15 km',  'Ramesh Sharma',   '9876543200'),
('1GS21CS002', 'Bhavana Reddy',   'bhavana@example.com', '9876543211', 'CSE', 2, '202', '2', 'A', '45 Gandhi Nagar',    'Mysore',     '150 km', 'Suresh Reddy',    '9876543201'),
('1GS21EC003', 'Chaitra Nair',    'chaitra@example.com', '9876543212', 'ECE', 3, '301', '3', 'B', '78 Residency Road',  'Hubli',      '300 km', 'Mohan Nair',      '9876543202'),
('1GS22ME004', 'Divya Patel',     'divya@example.com',   '9876543213', 'ME',  1, '101', '1', 'C', '23 Station Road',   'Belgaum',    '450 km', 'Vijay Patel',     '9876543203'),
('1GS21CV005', 'Esha Joshi',      'esha@example.com',    '9876543214', 'Civil',2,'205', '2', 'A', '56 Park Avenue',    'Mangalore',  '360 km', 'Arun Joshi',      '9876543204')
ON DUPLICATE KEY UPDATE name = VALUES(name);
