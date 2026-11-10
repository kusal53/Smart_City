CREATE DATABASE IF NOT EXISTS complainkendra CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE complainkendra;

DROP TABLE IF EXISTS email_verifications;
DROP TABLE IF EXISTS comment_upvotes;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS report_upvotes;
DROP TABLE IF EXISTS report_photos;
DROP TABLE IF EXISTS report_status_history;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS user_settings;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS wards;

CREATE TABLE wards (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Kathmandu',
  center_lat DECIMAL(10, 7) NOT NULL,
  center_lng DECIMAL(10, 7) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_wards_name (name)
) ENGINE = InnoDB;

