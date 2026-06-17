CREATE DATABASE IF NOT EXISTS ppa_hanifia;
USE ppa_hanifia;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,6
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'User', 'Moderator') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_logs_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

INSERT INTO users (name, email, password, role)
SELECT 'Administrator', 'admin@example.com', '$2b$10$B7acNE48qplSNbSShHDPfO5KeIAYUBPsxnV4oPKyHCKLhrMKisHQO', 'Admin'
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'admin@example.com'
);

INSERT INTO users (name, email, password, role)
SELECT 'Moderator Demo', 'moderator@example.com', '$2b$10$B7acNE48qplSNbSShHDPfO5KeIAYUBPsxnV4oPKyHCKLhrMKisHQO', 'Moderator'
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'moderator@example.com'
);

INSERT INTO users (name, email, password, role)
SELECT 'User Demo', 'user@example.com', '$2b$10$B7acNE48qplSNbSShHDPfO5KeIAYUBPsxnV4oPKyHCKLhrMKisHQO', 'User'
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'user@example.com'
);
