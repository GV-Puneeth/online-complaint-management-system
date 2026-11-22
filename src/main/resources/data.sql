-- Seed Sample Users (Password is 'password123' hashed with BCrypt)
-- Hash for 'password123': $2a$10$7zB3cWzBfC0b8e7C9sCqreHjC9p1WzBfC0b8e7C9sCqreHjC9p1W2

INSERT INTO users (id, full_name, email, password_hash, role, room_or_flat_number, created_at)
VALUES 
    (1, 'Hostel / Estate Admin', 'admin@campus.edu', '$2a$10$4n9uY/U7X12N9M18C.198e3b1T4699/5p6l0.29z6Y0r.n4qK1pum', 'ADMIN', 'Estate Office A-101', NOW()),
    (2, 'Alex Johnson', 'alex@campus.edu', '$2a$10$4n9uY/U7X12N9M18C.198e3b1T4699/5p6l0.29z6Y0r.n4qK1pum', 'USER', 'Block B - Room 304', NOW()),
    (3, 'Priya Sharma', 'priya@campus.edu', '$2a$10$4n9uY/U7X12N9M18C.198e3b1T4699/5p6l0.29z6Y0r.n4qK1pum', 'USER', 'Tower 2 - Flat 502', NOW())
ON DUPLICATE KEY UPDATE email=email;

-- Seed Sample Complaints
INSERT INTO complaints (id, title, description, category, priority, status, admin_remarks, user_id, created_at, updated_at)
VALUES
    (1, 'Water leakage in bathroom ceiling', 'Persistent dripping from top floor ceiling since yesterday evening.', 'WATER_SUPPLY', 'HIGH', 'IN_PROGRESS', 'Plumber dispatched for inspection today at 2 PM.', 2, NOW() - INTERVAL 1 DAY, NOW()),
    (2, 'Room Wi-Fi access point offline', 'Wi-Fi router on 3rd floor corridor is blinking red. No signal in 301-306.', 'INTERNET', 'MEDIUM', 'OPEN', NULL, 2, NOW() - INTERVAL 4 HOUR, NOW()),
    (3, 'Corridor lighting flickering', 'Fluorescent tube light outside flat 502 is flickering and making buzzing noise.', 'ELECTRICITY', 'LOW', 'RESOLVED', 'Replaced with new 20W LED fixture.', 3, NOW() - INTERVAL 2 DAY, NOW())
ON DUPLICATE KEY UPDATE title=title;

