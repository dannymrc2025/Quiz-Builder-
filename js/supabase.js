// Configuracion de Supabase - Quiz Builder

var SUPABASE_URL = 'https://tnmyqquapdqwhktbgajx.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRubXlxcXVhcGRxd2hrdGJnYWp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NTMwOTksImV4cCI6MjA4NzQyOTA5OX0.NZ4ZW5OhLFLykyjt3QwfBaNrknSTya8fe-fm3rspeDc';

var supabaseClient = null;

function initSupabase() {
    if (SUPABASE_URL === 'TU_SUPABASE_URL_AQUI' || SUPABASE_ANON_KEY === 'TU_SUPABASE_ANON_KEY_AQUI') {
        console.warn('Supabase no esta configurado.');
        return null;
    }
    try {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Conexion a Supabase establecida');
        return supabaseClient;
    } catch (error) {
        console.error('Error al conectar con Supabase:', error);
        return null;
    }
}

async function obtenerQuizActivo() {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return null;
    }
    try {
        var result = await supabaseClient.from('quizzes').select('*').eq('activo', true).single();
        if (result.error && result.error.code !== 'PGRST116') {
            console.error('Error al obtener quiz activo:', result.error);
            return null;
        }
        return result.data;
    } catch (error) {
        console.error('Error en obtenerQuizActivo:', error);
        return null;
    }
}

async function obtenerTodosLosQuizzes() {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return [];
    }
    try {
        var result = await supabaseClient.from('quizzes').select('*').order('fecha_creacion', { ascending: false });
        if (result.error) {
            console.error('Error al obtener quizzes:', result.error);
            return [];
        }
        return result.data || [];
    } catch (error) {
        console.error('Error en obtenerTodosLosQuizzes:', error);
        return [];
    }
}

async function activarQuiz(quizId) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        window.alert('Error: Supabase no esta inicializado');
        return false;
    }
    try {
        console.log('Intentando activar quiz ID:', quizId);
        var result1 = await supabaseClient.from('quizzes').update({ activo: false }).neq('id', '00000000-0000-0000-0000-000000000000').select();
        if (result1.error) {
            console.error('Error al desactivar quizzes:', result1.error);
            window.alert('Error al desactivar quizzes: ' + result1.error.message);
            return false;
        }
        console.log('Quizzes desactivados:', result1.data);
        var result2 = await supabaseClient.from('quizzes').update({ activo: true }).eq('id', quizId).select();
        if (result2.error) {
            console.error('Error al activar quiz:', result2.error);
            window.alert('Error al activar quiz: ' + result2.error.message);
            return false;
        }
        console.log('Quiz activado:', result2.data);
        return true;
    } catch (error) {
        console.error('Error en activarQuiz:', error);
        window.alert('Error inesperado: ' + error.message);
        return false;
    }
}

async function desactivarQuiz(quizId) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return false;
    }
    try {
        var result = await supabaseClient.from('quizzes').update({ activo: false }).eq('id', quizId);
        if (result.error) {
            console.error('Error al desactivar quiz:', result.error);
            return false;
        }
        return true;
    } catch (error) {
        console.error('Error en desactivarQuiz:', error);
        return false;
    }
}

async function crearQuiz(quizData) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return null;
    }
    try {
        var result1 = await supabaseClient.from('quizzes').insert({ titulo: quizData.titulo, descripcion: quizData.descripcion || '', activo: false }).select().single();
        if (result1.error) {
            console.error('Error al crear quiz:', result1.error);
            return null;
        }
        var quiz = result1.data;
        var preguntas = [];
        for (var i = 0; i < quizData.preguntas.length; i++) {
            var p = quizData.preguntas[i];
            preguntas.push({
                quiz_id: quiz.id,
                numero: p.numero,
                pregunta: p.pregunta,
                opcion_a: p.opciones.a,
                opcion_b: p.opciones.b,
                opcion_c: p.opciones.c,
                opcion_d: p.opciones.d,
                respuesta_correcta: p.respuesta_correcta,
                retroalimentacion: p.retroalimentacion || ''
            });
        }
        var result2 = await supabaseClient.from('preguntas').insert(preguntas);
        if (result2.error) {
            console.error('Error al insertar preguntas:', result2.error);
            await supabaseClient.from('quizzes').delete().eq('id', quiz.id);
            return null;
        }
        return quiz;
    } catch (error) {
        console.error('Error en crearQuiz:', error);
        return null;
    }
}

async function obtenerPreguntasQuiz(quizId) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return [];
    }
    try {
        var result = await supabaseClient.from('preguntas').select('*').eq('quiz_id', quizId).order('numero', { ascending: true });
        if (result.error) {
            console.error('Error al obtener preguntas:', result.error);
            return [];
        }
        return result.data || [];
    } catch (error) {
        console.error('Error en obtenerPreguntasQuiz:', error);
        return [];
    }
}

async function guardarResultado(resultadoData) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return null;
    }
    try {
        var result = await supabaseClient.from('resultados').insert({
            quiz_id: resultadoData.quiz_id,
            nombre_alumno: resultadoData.nombre_alumno,
            grupo: resultadoData.grupo,
            calificacion: resultadoData.calificacion,
            respuestas_dadas: resultadoData.respuestas_dadas,
            duracion_segundos: resultadoData.duracion_segundos
        }).select().single();
        if (result.error) {
            console.error('Error al guardar resultado:', result.error);
            return null;
        }
        return result.data;
    } catch (error) {
        console.error('Error en guardarResultado:', error);
        return null;
    }
}

async function obtenerResultados(filtros) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return [];
    }
    try {
        var query = supabaseClient.from('resultados').select('*, quizzes (titulo)').order('fecha', { ascending: false });
        if (filtros && filtros.quiz_id) {
            query = query.eq('quiz_id', filtros.quiz_id);
        }
        if (filtros && filtros.grupo) {
            query = query.eq('grupo', filtros.grupo);
        }
        var result = await query;
        if (result.error) {
            console.error('Error al obtener resultados:', result.error);
            return [];
        }
        return result.data || [];
    } catch (error) {
        console.error('Error en obtenerResultados:', error);
        return [];
    }
}

async function eliminarQuiz(quizId) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return false;
    }
    try {
        var result1 = await supabaseClient.from('preguntas').delete().eq('quiz_id', quizId);
        if (result1.error) {
            console.error('Error al eliminar preguntas:', result1.error);
            return false;
        }
        var result2 = await supabaseClient.from('resultados').delete().eq('quiz_id', quizId);
        if (result2.error) {
            console.error('Error al eliminar resultados:', result2.error);
            return false;
        }
        var result3 = await supabaseClient.from('quizzes').delete().eq('id', quizId);
        if (result3.error) {
            console.error('Error al eliminar quiz:', result3.error);
            return false;
        }
        return true;
    } catch (error) {
        console.error('Error en eliminarQuiz:', error);
        return false;
    }
}

async function borrarResultadosQuiz(quizId) {
    if (!supabaseClient) {
        console.error('Supabase no esta inicializado');
        return false;
    }
    try {
        console.log('Borrando resultados del quiz:', quizId);
        var result = await supabaseClient.from('resultados').delete().eq('quiz_id', quizId).select();
        console.log('Resultado delete:', result);
        if (result.error) {
            console.error('Error al borrar resultados:', result.error);
            alert('Error: ' + result.error.message);
            return false;
        }
        console.log('Registros borrados:', result.data ? result.data.length : 0);
        return true;
    } catch (error) {
        console.error('Error en borrarResultadosQuiz:', error);
        alert('Error: ' + error.message);
        return false;
    }
}

function formatearFecha(fechaISO) {
    var fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function formatearDuracion(segundos) {
    var minutos = Math.floor(segundos / 60);
    var segs = segundos % 60;
    return minutos + ' min ' + segs + ' seg';
}

function exportarCSV(resultados) {
    if (!resultados || resultados.length === 0) {
        alert('No hay resultados para exportar');
        return;
    }
    var headers = ['Nombre', 'Grupo', 'Quiz', 'Calificacion', 'Fecha', 'Duracion'];
    var filas = [];
    for (var i = 0; i < resultados.length; i++) {
        var r = resultados[i];
        filas.push([r.nombre_alumno, r.grupo, r.quizzes ? r.quizzes.titulo : 'N/A', r.calificacion, formatearFecha(r.fecha), formatearDuracion(r.duracion_segundos)]);
    }
    var csv = headers.join(',') + '\n';
    for (var j = 0; j < filas.length; j++) {
        csv += filas[j].map(function(campo) { return '"' + campo + '"'; }).join(',') + '\n';
    }
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'resultados_' + new Date().toISOString().split('T')[0] + '.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}