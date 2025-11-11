CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  otp VARCHAR(6),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(100),
  customer_email VARCHAR(100),
  booking_date DATE NOT NULL,
  booking_type ENUM('Full Day', 'Half Day', 'Custom') NOT NULL,
  booking_slot ENUM('First Half', 'Second Half') NULL,
  booking_from TIME NULL,
  booking_to TIME NULL,
  user_id INT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  CHECK (booking_from IS NULL OR booking_from >= '08:00:00'),
  CHECK (booking_to IS NULL OR booking_to <= '20:00:00')
);
