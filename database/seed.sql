USE azure_bay;

-- Room Types

INSERT INTO RoomTypes
(type_id, name, description, price, capacity, size, bed_type, image)
VALUES
(1, 'Deluxe Ocean Room',
'A romantic retreat with stunning ocean views.',
150, 2, 35, 'King Bed', 'suite.webp'),

(2, 'Ocean View Suite',
'A spacious suite overlooking the turquoise sea.',
250, 3, 55, 'King Bed and Sofa Bed', 'suite.webp'),

(3, 'Family Suite',
'The perfect escape for families and children.',
350, 4, 80, 'King Bed and Two Single Beds', 'presidential.webp'),

(4, 'Presidential Suite',
'An exclusive luxury experience with panoramic views.',
600, 6, 150, 'Three King Beds', 'presidential.webp');

-- Physical Rooms

INSERT INTO Rooms
(room_number, type_id, floor)
VALUES
('101', 1, 1),
('102', 1, 1),
('103', 1, 1),
('104', 1, 1),

('201', 2, 2),
('202', 2, 2),
('203', 2, 2),

('301', 3, 3),
('302', 3, 3),
('303', 3, 3),

('401', 4, 4),
('402', 4, 4);

-- Activities

INSERT INTO Activities
(name, description, price, duration, image)
VALUES
('Private Beach',
'Relax on our beautiful private beach.',
0, 'Full Day', 'beach.webp'),

('Infinity Pool',
'Enjoy swimming with breathtaking ocean views.',
0, 'Full Day', 'hero.webp'),

('Luxury Spa',
'Relax with professional massage and wellness treatments.',
80, '60 Minutes', 'spa.webp'),

('Kayaking',
'Explore the turquoise waters of Azure Bay.',
35, '60 Minutes', 'kayak.webp'),

('Fine Dining',
'Enjoy an unforgettable beachfront dining experience.',
65, '120 Minutes', 'dining.webp');

-- Check Data

SELECT * FROM RoomTypes;
SELECT * FROM Rooms;
SELECT * FROM Activities;