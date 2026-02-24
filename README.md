# Quiz Builder - Plataforma de Evaluación Educativa

Una aplicación web completa para crear y gestionar quizzes educativos, diseñada para profesores de secundaria.

## 📁 Estructura del Proyecto

```
Quiz Builder/
├── index.html          # Módulo del alumno (pantalla pública)
├── maestro.html        # Módulo del maestro (requiere login)
├── js/
│   ├── supabase.js     # Configuración de base de datos
│   ├── alumno.js       # Lógica del módulo alumno
│   └── maestro.js      # Lógica del módulo maestro
├── ejemplo-quiz.json   # Archivo de ejemplo para importar
└── README.md           # Este archivo
```

## 🚀 Instrucciones de Instalación

### Paso 1: Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta gratuita
2. Crea un nuevo proyecto
3. Anota la **URL del proyecto** y la **clave anónima (anon key)**

### Paso 2: Crear las tablas en Supabase

Ejecuta este SQL en el Editor SQL de Supabase:

```sql
-- Tabla de cuestionarios
CREATE TABLE quizzes (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT false,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de preguntas
CREATE TABLE preguntas (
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

-- Tabla de resultados
CREATE TABLE resultados (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id) ON DELETE CASCADE,
    nombre_alumno VARCHAR(255) NOT NULL,
    grupo VARCHAR(50) NOT NULL,
    calificacion DECIMAL(3,1) NOT NULL,
    respuestas_dadas JSONB,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    duracion_segundos INTEGER
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE preguntas ENABLE ROW LEVEL SECURITY;
ALTER TABLE resultados ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir acceso público (ajustar según necesidades)
CREATE POLICY "Permitir lectura de quizzes" ON quizzes FOR SELECT USING (true);
CREATE POLICY "Permitir insertar quizzes" ON quizzes FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir actualizar quizzes" ON quizzes FOR UPDATE USING (true);
CREATE POLICY "Permitir eliminar quizzes" ON quizzes FOR DELETE USING (true);

CREATE POLICY "Permitir lectura de preguntas" ON preguntas FOR SELECT USING (true);
CREATE POLICY "Permitir insertar preguntas" ON preguntas FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir eliminar preguntas" ON preguntas FOR DELETE USING (true);

CREATE POLICY "Permitir lectura de resultados" ON resultados FOR SELECT USING (true);
CREATE POLICY "Permitir insertar resultados" ON resultados FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir eliminar resultados" ON resultados FOR DELETE USING (true);
```

### Paso 3: Configurar las credenciales

Abre el archivo `js/supabase.js` y reemplaza los valores:

```javascript
const SUPABASE_URL = 'https://tu-proyecto.supabase.co';
const SUPABASE_ANON_KEY = 'tu-clave-anonima-aqui';
```

### Paso 4: Usar la aplicación

Simplemente abre `index.html` en el navegador para el módulo del alumno, o `maestro.html` para el panel de administración.

## 🔐 Acceso al Panel del Maestro

- **Contraseña:** `2707`
- La sesión se guarda en `sessionStorage` para no pedir la contraseña al recargar

## 📝 Formato del Archivo JSON para Importar

```json
{
  "titulo": "Examen de Matemáticas - Unidad 1",
  "descripcion": "Evaluación sobre álgebra básica",
  "preguntas": [
    {
      "numero": 1,
      "pregunta": "¿Cuánto es 2 + 2?",
      "opciones": {
        "a": "3",
        "b": "4",
        "c": "5",
        "d": "6"
      },
      "respuesta_correcta": "b",
      "retroalimentacion": "La suma de 2 + 2 es igual a 4."
    },
    {
      "numero": 2,
      "pregunta": "¿Cuál es el resultado de 5 × 3?",
      "opciones": {
        "a": "8",
        "b": "12",
        "c": "15",
        "d": "18"
      },
      "respuesta_correcta": "c",
      "retroalimentacion": "La multiplicación de 5 × 3 es igual a 15."
    }
  ]
}
```

## ✨ Características

### Módulo del Alumno (index.html)
- ✅ Sin login requerido
- ✅ Registro con nombre y grupo (2A, 2B, 2C, 2F Leona)
- ✅ Preguntas una por una con 4 opciones
- ✅ Barra de progreso visual
- ✅ Temporizador en tiempo real
- ✅ Retroalimentación inmediata (correcta/incorrecta)
- ✅ Pantalla de resultados con calificación sobre 10
- ✅ Mensaje motivacional según el desempeño
- ✅ Sin opción de regresar a preguntas anteriores

### Módulo del Maestro (maestro.html)
- ✅ Login con contraseña local (2707)
- ✅ Sesión persistente con sessionStorage
- ✅ Ver lista de todos los cuestionarios
- ✅ Activar/desactivar cuestionarios (solo uno activo a la vez)
- ✅ Cargar cuestionarios desde archivo JSON
- ✅ Ver todos los resultados
- ✅ Filtrar resultados por cuestionario y grupo
- ✅ Exportar resultados a CSV
- ✅ Eliminar cuestionarios

### Diseño
- ✅ Profesional y minimalista
- ✅ Fondo blanco/gris claro con acentos en azul marino/índigo
- ✅ Tipografía Inter desde Google Fonts
- ✅ Tarjetas con sombra suave
- ✅ Botones con bordes redondeados y hover suave
- ✅ Animaciones suaves
- ✅ Totalmente responsivo (celular y computadora)

## 🛠️ Tecnologías Utilizadas

- **Tailwind CSS** via CDN - Estilos
- **Supabase JS** via CDN - Base de datos
- **Google Fonts** - Tipografía Inter
- **JavaScript Vanilla** - Sin frameworks, sin npm, sin build tools

## 📱 Grupos Disponibles

- 2A
- 2B
- 2C
- 2F Leona

## 🔧 Solución de Problemas

### La aplicación no carga datos
- Verifica que las credenciales de Supabase estén correctas en `js/supabase.js`
- Asegúrate de haber ejecutado el SQL para crear las tablas
- Revisa la consola del navegador para ver errores

### No puedo importar un quiz
- Verifica que el archivo JSON tenga el formato correcto
- Asegúrate de que todas las preguntas tengan los campos requeridos
- La respuesta correcta debe ser: "a", "b", "c" o "d"

### Los resultados no se guardan
- Verifica las políticas RLS en Supabase
- Asegúrate de que la tabla `resultados` permita inserciones

## 📄 Licencia

Este proyecto fue creado para uso educativo. Siéntete libre de modificarlo y adaptarlo a tus necesidades.

---

**Creado con ❤️ para profesores de secundaria**