-- ============================================
-- CONFIGURACIÓN DE BASE DE DATOS PARA QUIZ BUILDER
-- Ejecuta este SQL en el Editor SQL de Supabase
-- ============================================

-- 1. Crear la tabla de cuestionarios
CREATE TABLE IF NOT EXISTS quizzes (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT false,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Crear la tabla de preguntas
CREATE TABLE IF NOT EXISTS preguntas (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    numero INTEGER NOT NULL,
    pregunta TEXT NOT NULL,
    opcion_a TEXT NOT NULL,
    opcion_b TEXT NOT NULL,
    opcion_c TEXT NOT NULL,
    opcion_d TEXT NOT NULL,
    respuesta_correcta CHAR(1) NOT NULL,
    retroalimentacion TEXT
);

-- 3. Crear la tabla de resultados
CREATE TABLE IF NOT EXISTS resultados (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    nombre_alumno VARCHAR(255) NOT NULL,
    grupo VARCHAR(50) NOT NULL,
    calificacion DECIMAL(3,1) NOT NULL,
    respuestas_dadas JSONB,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    duracion_segundos INTEGER
);

-- ============================================
-- CONFIGURAR RLS (Row Level Security)
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE preguntas ENABLE ROW LEVEL SECURITY;
ALTER TABLE resultados ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS PARA LA TABLA QUIZZES
-- ============================================

-- Permitir lectura pública
CREATE POLICY "quizzes_select" ON quizzes
    FOR SELECT USING (true);

-- Permitir inserción pública
CREATE POLICY "quizzes_insert" ON quizzes
    FOR INSERT WITH CHECK (true);

-- Permitir actualización pública
CREATE POLICY "quizzes_update" ON quizzes
    FOR UPDATE USING (true);

-- Permitir eliminación pública
CREATE POLICY "quizzes_delete" ON quizzes
    FOR DELETE USING (true);

-- ============================================
-- POLÍTICAS PARA LA TABLA PREGUNTAS
-- ============================================

-- Permitir lectura pública
CREATE POLICY "preguntas_select" ON preguntas
    FOR SELECT USING (true);

-- Permitir inserción pública
CREATE POLICY "preguntas_insert" ON preguntas
    FOR INSERT WITH CHECK (true);

-- Permitir eliminación pública
CREATE POLICY "preguntas_delete" ON preguntas
    FOR DELETE USING (true);

-- ============================================
-- POLÍTICAS PARA LA TABLA RESULTADOS
-- ============================================

-- Permitir lectura pública
CREATE POLICY "resultados_select" ON resultados
    FOR SELECT USING (true);

-- Permitir inserción pública
CREATE POLICY "resultados_insert" ON resultados
    FOR INSERT WITH CHECK (true);

-- Permitir eliminación pública
CREATE POLICY "resultados_delete" ON resultados
    FOR DELETE USING (true);

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Ejecuta esta consulta para verificar que las tablas se crearon correctamente:
-- SELECT * FROM quizzes;
-- SELECT * FROM preguntas;
-- SELECT * FROM resultados;