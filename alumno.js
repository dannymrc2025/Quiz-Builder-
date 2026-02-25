// Modulo del Alumno - Quiz Builder (Con retroalimentacion)

var quizActual = null;
var preguntas = [];
var indiceActual = 0;
var respuestas = {};
var nombreAlumno = '';
var grupoAlumno = '';
var mostrandoRetroalimentacion = false;

document.addEventListener('DOMContentLoaded', async function() {
    initSupabase();
    await verificarQuizActivo();
});

async function verificarQuizActivo() {
    quizActual = await obtenerQuizActivo();
    
    if (!quizActual) {
        mostrarPantalla('sin-quiz');
        return;
    }
    
    document.getElementById('mensaje-inicio').innerHTML = '<div class="quiz-available"><span class="quiz-label">Quiz disponible:</span><span class="quiz-name">' + quizActual.titulo + '</span></div>';
    mostrarPantalla('inicio');
}

function mostrarPantalla(pantalla) {
    var pantallas = ['inicio', 'quiz', 'resultado', 'sin-quiz'];
    for (var i = 0; i < pantallas.length; i++) {
        var p = pantallas[i];
        var elem = document.getElementById('pantalla-' + p);
        if (elem) {
            if (p === pantalla) {
                elem.classList.remove('hidden');
            } else {
                elem.classList.add('hidden');
            }
        }
    }
}

async function iniciarQuiz() {
    nombreAlumno = document.getElementById('nombre-alumno').value.trim();
    grupoAlumno = document.getElementById('grupo-alumno').value;
    
    if (!nombreAlumno) {
        mostrarError('Por favor ingresa tu nombre');
        return;
    }
    
    if (!grupoAlumno) {
        mostrarError('Por favor selecciona tu grupo');
        return;
    }
    
    if (!quizActual) {
        mostrarError('No hay quiz activo');
        return;
    }
    
    preguntas = await obtenerPreguntasQuiz(quizActual.id);
    
    if (preguntas.length === 0) {
        mostrarError('Este quiz no tiene preguntas');
        return;
    }
    
    respuestas = {};
    indiceActual = 0;
    mostrandoRetroalimentacion = false;
    
    document.getElementById('quiz-titulo').textContent = quizActual.titulo;
    document.getElementById('quiz-descripcion').textContent = quizActual.descripcion || '';
    document.getElementById('total-preguntas').textContent = preguntas.length;
    
    mostrarPantalla('quiz');
    mostrarPregunta();
}

function mostrarPregunta() {
    var pregunta = preguntas[indiceActual];
    mostrandoRetroalimentacion = false;
    
    document.getElementById('pregunta-actual').textContent = indiceActual + 1;
    document.getElementById('texto-pregunta').textContent = pregunta.numero + '. ' + pregunta.pregunta;
    
    var progreso = ((indiceActual + 1) / preguntas.length) * 100;
    document.getElementById('progress-fill').style.width = progreso + '%';
    
    var opcionesHtml = '';
    var opciones = [
        { letra: 'a', texto: pregunta.opcion_a },
        { letra: 'b', texto: pregunta.opcion_b },
        { letra: 'c', texto: pregunta.opcion_c },
        { letra: 'd', texto: pregunta.opcion_d }
    ];
    
    var seleccionada = respuestas[pregunta.id] || '';
    
    for (var i = 0; i < opciones.length; i++) {
        var op = opciones[i];
        var selectedClass = seleccionada === op.letra ? 'selected' : '';
        opcionesHtml += '<button class="option-btn ' + selectedClass + '" onclick="seleccionarRespuesta(\'' + pregunta.id + '\', \'' + op.letra + '\')">';
        opcionesHtml += '<span class="option-letter">' + op.letra.toUpperCase() + '</span>';
        opcionesHtml += '<span class="option-text">' + op.texto + '</span>';
        opcionesHtml += '</button>';
    }
    
    document.getElementById('opciones-container').innerHTML = opcionesHtml;
    
    var retroElem = document.getElementById('retroalimentacion');
    if (retroElem) {
        retroElem.innerHTML = '';
    }
    
    actualizarNavegacion();
}

function seleccionarRespuesta(preguntaId, letra) {
    if (mostrandoRetroalimentacion) return;
    
    var pregunta = null;
    for (var i = 0; i < preguntas.length; i++) {
        if (preguntas[i].id === preguntaId) {
            pregunta = preguntas[i];
            break;
        }
    }
    
    if (!pregunta) return;
    
    respuestas[preguntaId] = letra;
    
    var esCorrecta = letra === pregunta.respuesta_correcta;
    
    mostrandoRetroalimentacion = true;
    
    var opciones = document.querySelectorAll('.option-btn');
    var opcionesData = ['a', 'b', 'c', 'd'];
    
    for (var i = 0; i < opciones.length; i++) {
        var opLetra = opcionesData[i];
        var opBtn = opciones[i];
        
        if (opLetra === pregunta.respuesta_correcta) {
            opBtn.classList.add('correct');
        } else if (opLetra === letra && letra !== pregunta.respuesta_correcta) {
            opBtn.classList.add('incorrect');
        }
        
        opBtn.style.pointerEvents = 'none';
    }
    
    var retroContainer = document.getElementById('retroalimentacion');
    if (!retroContainer) {
        retroContainer = document.createElement('div');
        retroContainer.id = 'retroalimentacion';
        document.getElementById('contenedor-pregunta').appendChild(retroContainer);
    }
    
    var retroHtml = '';
    if (esCorrecta) {
        retroHtml = '<div class="retro-correcta"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg><span>Correcto!</span></div>';
    } else {
        retroHtml = '<div class="retro-incorrecta"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg><span>Incorrecto. La respuesta correcta es: <strong>' + pregunta.respuesta_correcta.toUpperCase() + '</strong></span></div>';
        if (pregunta.retroalimentacion && pregunta.retroalimentacion.trim() !== '') {
            retroHtml += '<div class="retro-explicacion">' + pregunta.retroalimentacion + '</div>';
        }
    }
    
    retroContainer.innerHTML = retroHtml;
    
    actualizarNavegacion();
}

function actualizarNavegacion() {
    var btnAnterior = document.getElementById('btn-anterior');
    var btnSiguiente = document.getElementById('btn-siguiente');
    var btnFinalizar = document.getElementById('btn-finalizar');
    
    if (indiceActual === 0) {
        btnAnterior.style.visibility = 'hidden';
    } else {
        btnAnterior.style.visibility = 'visible';
    }
    
    if (indiceActual === preguntas.length - 1) {
        btnSiguiente.classList.add('hidden');
        btnFinalizar.classList.remove('hidden');
    } else {
        btnSiguiente.classList.remove('hidden');
        btnFinalizar.classList.add('hidden');
    }
}

function preguntaAnterior() {
    if (indiceActual > 0) {
        indiceActual--;
        mostrarPregunta();
    }
}

function siguientePregunta() {
    if (indiceActual < preguntas.length - 1) {
        indiceActual++;
        mostrarPregunta();
    }
}

async function finalizarQuiz() {
    var respuestasCorrectas = 0;
    
    for (var i = 0; i < preguntas.length; i++) {
        var p = preguntas[i];
        if (respuestas[p.id] === p.respuesta_correcta) {
            respuestasCorrectas++;
        }
    }
    
    var calificacion = (respuestasCorrectas / preguntas.length) * 10;
    calificacion = Math.round(calificacion * 10) / 10;
    
    var resultadoData = {
        quiz_id: quizActual.id,
        nombre_alumno: nombreAlumno,
        grupo: grupoAlumno,
        calificacion: calificacion,
        respuestas_dadas: respuestas,
        duracion_segundos: 0
    };
    
    await guardarResultado(resultadoData);
    
    mostrarResultado(calificacion, respuestasCorrectas, preguntas.length);
}

function mostrarResultado(calificacion, correctas, total) {
    mostrarPantalla('resultado');
    
    document.getElementById('calificacion-final').textContent = calificacion.toFixed(1);
    document.getElementById('respuestas-correctas').textContent = correctas;
    document.getElementById('total-preguntas-result').textContent = total;
    
    var icono = document.getElementById('result-icon');
    var titulo = document.getElementById('resultado-titulo');
    var mensaje = document.getElementById('resultado-mensaje');
    
    if (calificacion >= 9) {
        icono.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
        titulo.textContent = 'Excelente';
        mensaje.textContent = 'Felicidades, dominas el tema perfectamente';
    } else if (calificacion >= 7) {
        icono.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#667eea" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>';
        titulo.textContent = 'Muy bien';
        mensaje.textContent = 'Buen trabajo, sigue practicando para mejorar';
    } else if (calificacion >= 6) {
        icono.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="15" x2="16" y2="15"></line><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>';
        titulo.textContent = 'Aprobado';
        mensaje.textContent = 'Pasaste, pero necesitas repasar algunos temas';
    } else {
        icono.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
        titulo.textContent = 'Necesitas practicar mas';
        mensaje.textContent = 'Te recomendamos estudiar el tema nuevamente';
    }
}

function reiniciarQuiz() {
    respuestas = {};
    indiceActual = 0;
    mostrarPantalla('inicio');
    document.getElementById('nombre-alumno').value = '';
    document.getElementById('grupo-alumno').value = '';
}

function mostrarError(mensaje) {
    var errorElem = document.getElementById('error-inicio');
    errorElem.textContent = mensaje;
    errorElem.classList.remove('hidden');
    setTimeout(function() {
        errorElem.classList.add('hidden');
    }, 3000);
}