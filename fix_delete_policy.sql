-- Ejecuta esto en Supabase SQL Editor
-- Para permitir borrar resultados

-- Eliminar la politica existente (si existe)
DROP POLICY IF EXISTS "Usuarios pueden borrar resultados" ON resultados;

-- Crear nueva politica que permite todo (SELECT, INSERT, UPDATE, DELETE)
CREATE POLICY "Permitir todo en resultados" ON resultados
FOR ALL USING (true) WITH CHECK (true);