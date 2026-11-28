-- Datos de prueba (ejecutar después de levantar el backend una vez)
SET NAMES utf8mb4;
INSERT INTO products (nombre, precio, descripcion, createdAt, updatedAt) VALUES
('Laptop Lenovo IdeaPad 3', 2199.00, 'Laptop 15.6" Ryzen 5, 8GB RAM, 512GB SSD', NOW(), NOW()),
('Mouse Logitech G203', 89.90, 'Mouse gamer RGB de 8000 DPI', NOW(), NOW()),
('Teclado Redragon Kumara', 159.90, 'Teclado mecánico TKL switches rojos', NOW(), NOW()),
('Monitor LG 24" IPS', 549.00, 'Monitor Full HD 75Hz con FreeSync', NOW(), NOW()),
('Audífonos Sony WH-CH520', 199.00, 'Audífonos inalámbricos Bluetooth, 50h de batería', NOW(), NOW()),
('Disco SSD Kingston 1TB', 249.90, 'SSD NVMe M.2 PCIe 4.0', NOW(), NOW()),
('Smartwatch Xiaomi Mi Band 8', 179.90, 'Pulsera inteligente con monitoreo de salud', NOW(), NOW()),
('Webcam Logitech C920', 299.00, 'Cámara web Full HD 1080p con micrófono', NOW(), NOW());
