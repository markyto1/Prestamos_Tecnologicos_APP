-- =====================================================
-- SISTEMA DE GESTION DE PRESTAMOS TECNOLOGICOS
-- PostgreSQL
-- =====================================================

DROP TABLE IF EXISTS prestamos CASCADE;
DROP TABLE IF EXISTS plantillas_prestamo CASCADE;
DROP TABLE IF EXISTS equipos CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS personas CASCADE;

CREATE TABLE personas (
	id SERIAL PRIMARY KEY,
	codigo VARCHAR(20) UNIQUE NOT NULL,
	nombre VARCHAR(100) NOT NULL,
	apellido VARCHAR(100) NOT NULL,
	identificacion VARCHAR(20) UNIQUE NOT NULL,
	correo VARCHAR(150) UNIQUE NOT NULL,
	telefono VARCHAR(20),
	tipo_persona VARCHAR(20) NOT NULL CHECK (tipo_persona IN ('estudiante', 'docente', 'administrativo')),
	activo BOOLEAN DEFAULT TRUE,
	fecha_registro TIMESTAMP DEFAULT NOW()
);

CREATE TABLE categorias (
	id SERIAL PRIMARY KEY,
	nombre VARCHAR(80) NOT NULL,
	descripcion TEXT
);

CREATE TABLE equipos (
	id SERIAL PRIMARY KEY,
	nombre VARCHAR(100) NOT NULL,
	codigo_serial VARCHAR(80) UNIQUE NOT NULL,
	categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
	stock INTEGER NOT NULL DEFAULT 1,
	estado VARCHAR(20) NOT NULL DEFAULT 'disponible'
		CHECK (estado IN ('disponible', 'prestado', 'mantenimiento', 'dado_de_baja')),
	descripcion TEXT,
	fecha_registro TIMESTAMP DEFAULT NOW()
);

CREATE TABLE prestamos (
	id SERIAL PRIMARY KEY,
	persona_id INTEGER NOT NULL REFERENCES personas(id) ON DELETE RESTRICT,
	equipo_id INTEGER NOT NULL REFERENCES equipos(id) ON DELETE RESTRICT,
	fecha_prestamo TIMESTAMP DEFAULT NOW(),
	fecha_devolucion_esperada DATE NOT NULL,
	fecha_devolucion_real DATE,
	estado VARCHAR(20) NOT NULL DEFAULT 'activo'
		CHECK (estado IN ('activo', 'devuelto', 'vencido')),
	observaciones TEXT
);

CREATE TABLE plantillas_prestamo (
	id SERIAL PRIMARY KEY,
	nombre VARCHAR(100) NOT NULL,
	persona_id INTEGER REFERENCES personas(id) ON DELETE SET NULL,
	equipo_id INTEGER REFERENCES equipos(id) ON DELETE SET NULL,
	dias_prestamo INTEGER DEFAULT 3,
	observaciones TEXT
);

INSERT INTO personas (codigo, nombre, apellido, identificacion, correo, telefono, tipo_persona, activo) VALUES
('001', 'Ana', 'Gomez', '10000001', 'ana.gomez@correo.com', '3001111111', 'estudiante', TRUE),
('002', 'Luis', 'Perez', '10000002', 'luis.perez@correo.com', '3002222222', 'docente', TRUE),
('003', 'Maria', 'Rodriguez', '10000003', 'maria.rodriguez@correo.com', '3003333333', 'administrativo', TRUE),
('004', 'Carlos', 'Lopez', '10000004', 'carlos.lopez@correo.com', '3004444444', 'estudiante', TRUE);

INSERT INTO categorias (nombre, descripcion) VALUES
('Portatil', 'Equipos portatiles para labores academicas'),
('Tablet', 'Dispositivos tactiles para consulta y apoyo'),
('Accesorio', 'Cargadores, cables y perifericos'),
('Proyector', 'Equipos de apoyo para presentaciones');

INSERT INTO equipos (nombre, codigo_serial, categoria_id, stock, estado, descripcion) VALUES
('Portatil Lenovo ThinkPad', 'SER-PT-001', 1, 5, 'disponible', 'Equipo para prestamos de corto plazo'),
('Tablet Samsung Tab A', 'SER-TB-002', 2, 2, 'prestado', 'Tablet para actividades de clase'),
('Cargador Universal', 'SER-AC-003', 3, 10, 'disponible', 'Cargador con varios conectores'),
('Proyector Epson', 'SER-PR-004', 4, 1, 'mantenimiento', 'Proyector para sala de reuniones');

INSERT INTO prestamos (persona_id, equipo_id, fecha_prestamo, fecha_devolucion_esperada, fecha_devolucion_real, estado, observaciones) VALUES
(1, 2, NOW() - INTERVAL '2 days', CURRENT_DATE + INTERVAL '5 days', NULL, 'activo', 'Prestamo para actividad de aula'),
(2, 1, NOW() - INTERVAL '10 days', CURRENT_DATE - INTERVAL '2 days', CURRENT_DATE - INTERVAL '1 day', 'devuelto', 'Entregado sin novedades'),
(3, 3, NOW() - INTERVAL '1 day', CURRENT_DATE + INTERVAL '2 days', NULL, 'activo', 'Apoyo a gestion administrativa');

INSERT INTO plantillas_prestamo (nombre, persona_id, equipo_id, dias_prestamo, observaciones) VALUES
('Plantilla estudiantes', 1, 1, 3, 'Prestamo estandar para estudiantes'),
('Plantilla docentes', 2, 2, 5, 'Prestamo para docentes con mayor duracion'),
('Plantilla administracion', 3, 3, 2, 'Prestamo rapido para apoyo interno'),
('Plantilla laboratorio', 4, 4, 4, 'Prestamo para practicas de laboratorio');
