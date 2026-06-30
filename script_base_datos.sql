-- SCRIPT DE CREACIÓN DE BASE DE DATOS: LIBRERÍA EL AMIGO
-- Puede ser ejecutado en MySQL o SQL Server

CREATE DATABASE IF NOT EXISTS libreria_el_amigo;
USE libreria_el_amigo;

-- 1. Tabla CLIENTE
CREATE TABLE Cliente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20) UNIQUE NOT NULL,
    pedidos_realizados INT DEFAULT 0,
    total_gastado DECIMAL(10,2) DEFAULT 0.00
);

-- 2. Tabla LIBRO
CREATE TABLE Libro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    autor VARCHAR(100) NOT NULL,
    isbn VARCHAR(20) UNIQUE NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    editorial VARCHAR(100) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    cantidad INT NOT NULL DEFAULT 0
);

-- 3. Tabla PEDIDO
CREATE TABLE Pedido (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    fecha DATETIME NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente', -- Pendiente, Completado, Cancelado
    total DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES Cliente(id)
);

-- 4. Tabla PEDIDO_DETALLE (Muchos a Muchos entre Pedido y Libro)
CREATE TABLE Pedido_Detalle (
    pedido_id INT NOT NULL,
    libro_id INT NOT NULL,
    cantidad INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (pedido_id, libro_id),
    FOREIGN KEY (pedido_id) REFERENCES Pedido(id),
    FOREIGN KEY (libro_id) REFERENCES Libro(id)
);

-- 5. Tabla KARDEX (Historial de movimientos de inventario)
CREATE TABLE Kardex (
    id INT AUTO_INCREMENT PRIMARY KEY,
    libro_id INT NOT NULL,
    cantidad INT NOT NULL,
    tipo_movimiento VARCHAR(10) NOT NULL, -- 'in' (Entrada) o 'out' (Salida)
    fecha DATETIME NOT NULL,
    motivo VARCHAR(255) NOT NULL,
    FOREIGN KEY (libro_id) REFERENCES Libro(id)
);

-- ==========================================
-- INSERTAR DATOS DE PRUEBA (MOCK DATA)
-- ==========================================

-- Insertar Clientes
INSERT INTO Cliente (nombre, telefono, pedidos_realizados, total_gastado) VALUES 
('Juan Pérez', '987654321', 1, 45.00),
('María López', '912345678', 0, 0.00);

-- Insertar Libros
INSERT INTO Libro (titulo, autor, isbn, categoria, editorial, precio, cantidad) VALUES 
('Cien años de soledad', 'Gabriel García Márquez', '978-0307474728', 'Ficción', 'Diana', 45.00, 10),
('El principito', 'Antoine de Saint-Exupéry', '978-0156012195', 'Infantil', 'Salamandra', 25.50, 20),
('Don Quijote de la Mancha', 'Miguel de Cervantes', '978-8420412146', 'Clásico', 'Alfaguara', 60.00, 5),
('Álgebra de Baldor', 'Aurelio Baldor', '978-9708170000', 'Matemáticas', 'Patria', 85.00, 15);

-- Insertar un Pedido de prueba
INSERT INTO Pedido (cliente_id, fecha, estado, total) VALUES 
(1, NOW(), 'Completado', 45.00);

-- Insertar el Detalle del Pedido
INSERT INTO Pedido_Detalle (pedido_id, libro_id, cantidad, subtotal) VALUES 
(1, 1, 1, 45.00);

-- Insertar el movimiento en Kardex por esa venta
INSERT INTO Kardex (libro_id, cantidad, tipo_movimiento, fecha, motivo) VALUES 
(1, 1, 'out', NOW(), 'Venta Consolidada (Pedido #1)');
