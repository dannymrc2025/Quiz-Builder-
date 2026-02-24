// Modulo del Maestro - Quiz Builder

var CONTRASENA_MAESTRO = '2707';
var CLAVE_SESSION = 'quiz_maestro_autenticado';

var quizzes = [];
var resultadosActuales = [];
var quizDataPendiente = null;
var quizIdEliminar = null;
var quizIdBorrarResultados = null;
var pestanaActual = 'quizzes';

document.addEventListener('DOMContentLoaded', async function() {
    initSupabase();
    verificarAutenticacion();
    configurarEventos();
    configurarDragDrop();
});

function verificarAutenticacion() {
    var autenticado = sessionStorage.getItem(CLAVE_SESSION);
    if (autenticado === 'true') {
        mostrarPanelAdmin();
    } else {
        mostrarPantallaLogin();
    }
}

function configurarEventos() {
    var formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            var contrasena = document.getElementById('contrasena').value;
            if (contrasena === CONTRASENA_MAESTRO) {
                sessionStorage.setItem(CLAVE_SESSION, 'true');
                mostrarPanelAdmin();
            } else {
                document.getElementById('error-login').classList.remove('hidden');
                document.getElementById('contrasena').value = '';
            }
        });
    }
}

function mostrarPantallaLogin() {
    document.getElementById('pantalla-login').classList.remove('hidden');
    document.getElementById('panel-admin').classList.add('hidden');
}

function mostrarPanelAdmin() {
    document.getElementById('pantalla-login').classList.add('hidden');
    document.getElementById('panel-admin').classList.remove('hidden');
    cargarQuizzes();
    cargarResultados();
    cambiarPestana('quizzes');
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESSION);
    mostrarPantallaLogin();
    document.getElementById('contrasena').value = '';
    var errorLogin = document.getElementById('error-login');
    if (errorLogin) errorLogin.classList.add('hidden');
}

function cambiarPestana(pestana) {
    pestanaActual = pestana;
    var pestanas = ['quizzes', 'resultados', 'cargar'];
    for (var i = 0; i < pestanas.length; i++) {
        var p = pestanas[i];
        var tab = document.getElementById('tab-' + p);
        var contenido = document.getElementById('contenido-' + p);
        if (p === pestana) {
            tab.classList.add('active');
            contenido.classList.remove('hidden');
        } else {
            tab.classList.remove('active');
            contenido.classList.add('hidden');
        }
    }
    if (pestana === 'quizzes') {
        cargarQuizzes();
    } else if (pestana === 'resultados') {
        cargarResultados();
    }
}

async function cargarQuizzes() {
    quizzes = await obtenerTodosLosQuizzes();
    renderizarListaQuizzes();
    actualizarFiltroQuiz();
}

function renderizarListaQuizzes() {
    var contenedor = document.getElementById('lista-quizzes');
    var sinQuizzes = document.getElementById('sin-quizzes');
    
    if (quizzes.length === 0) {
        contenedor.innerHTML = '';
        sinQuizzes.classList.remove('hidden');
        return;
    }
    
    sinQuizzes.classList.add('hidden');
    
    var html = '';
    for (var i = 0; i < quizzes.length; i++) {
        var quiz = quizzes[i];
        var activoClass = quiz.activo ? 'quiz-item active' : 'quiz-item';
        var badgeClass = quiz.activo ? 'badge active' : 'badge';
        var badgeText = quiz.activo ? 'Activo' : 'Inactivo';
        var checkedAttr = quiz.activo ? 'checked' : '';
        
        html += '<div class="' + activoClass + '">';
        html += '<div class="quiz-header"><strong>' + quiz.titulo + '</strong>';
        html += '<span class="' + badgeClass + '">' + badgeText + '</span></div>';
        html += '<p class="quiz-desc">' + (quiz.descripcion || 'Sin descripcion') + '</p>';
        html += '<p class="quiz-date">Creado: ' + formatearFecha(quiz.fecha_creacion) + '</p>';
        html += '<div class="quiz-actions">';
        html += '<label class="toggle-switch">';
        html += '<input type="checkbox" ' + checkedAttr + ' onchange="toggleQuiz(\'' + quiz.id + '\', this.checked)">';
        html += '<span class="slider"></span>';
        html += '</label>';
        html += '<button onclick="abrirModalBorrarResultados(\'' + quiz.id + '\')" class="btn-warning">Borrar resultados</button>';
        html += '<button onclick="abrirModalEliminar(\'' + quiz.id + '\')" class="btn-delete">Eliminar</button>';
        html += '</div></div>';
    }
    contenedor.innerHTML = html;
}

async function toggleQuiz(quizId, activar) {
    console.log('toggleQuiz llamado - ID:', quizId, 'Activar:', activar);
    var resultado;
    if (activar) {
        resultado = await activarQuiz(quizId);
    } else {
        resultado = await desactivarQuiz(quizId);
    }
    console.log('Resultado de toggleQuiz:', resultado);
    if (resultado) {
        await cargarQuizzes();
        mostrarExito(activar ? 'Cuestionario activado' : 'Cuestionario desactivado');
    } else {
        mostrarError('No se pudo actualizar');
        await cargarQuizzes();
    }
}

async function cargarResultados() {
    console.log('Cargando resultados...');
    var filtroQuiz = document.getElementById('filtro-quiz').value;
    var filtroGrupo = document.getElementById('filtro-grupo').value;
    var filtros = {};
    if (filtroQuiz) filtros.quiz_id = filtroQuiz;
    if (filtroGrupo) filtros.grupo = filtroGrupo;
    resultadosActuales = await obtenerResultados(filtros);
    console.log('Resultados obtenidos:', resultadosActuales.length);
    renderizarTablaResultados();
}

function renderizarTablaResultados() {
    var tabla = document.getElementById('tabla-resultados');
    var sinResultados = document.getElementById('sin-resultados');
    
    if (resultadosActuales.length === 0) {
        tabla.innerHTML = '';
        sinResultados.classList.remove('hidden');
        return;
    }
    
    sinResultados.classList.add('hidden');
    
    var html = '';
    for (var i = 0; i < resultadosActuales.length; i++) {
        var r = resultadosActuales[i];
        var colorClass = 'grade-red';
        if (r.calificacion >= 8) colorClass = 'grade-green';
        else if (r.calificacion >= 6) colorClass = 'grade-yellow';
        
        html += '<tr>';
        html += '<td>' + r.nombre_alumno + '</td>';
        html += '<td>' + r.grupo + '</td>';
        html += '<td>' + (r.quizzes ? r.quizzes.titulo : 'N/A') + '</td>';
        html += '<td style="text-align:center"><span class="grade ' + colorClass + '">' + r.calificacion.toFixed(1) + '</span></td>';
        html += '<td>' + formatearFecha(r.fecha) + '</td>';
        html += '</tr>';
    }
    tabla.innerHTML = html;
}

function actualizarFiltroQuiz() {
    var select = document.getElementById('filtro-quiz');
    var valorActual = select.value;
    select.innerHTML = '<option value="">Todos</option>';
    for (var i = 0; i < quizzes.length; i++) {
        select.innerHTML += '<option value="' + quizzes[i].id + '">' + quizzes[i].titulo + '</option>';
    }
    if (valorActual) select.value = valorActual;
}

function aplicarFiltros() {
    cargarResultados();
}

function exportarResultadosCSV() {
    if (resultadosActuales.length === 0) {
        alert('No hay resultados para exportar');
        return;
    }
    exportarCSV(resultadosActuales);
    mostrarExito('CSV exportado');
}

function configurarDragDrop() {
    var zonaCarga = document.getElementById('zona-carga');
    if (!zonaCarga) return;
    
    zonaCarga.addEventListener('dragover', function(e) {
        e.preventDefault();
        zonaCarga.style.borderColor = '#4f46e5';
        zonaCarga.style.backgroundColor = '#eef2ff';
    });
    
    zonaCarga.addEventListener('dragleave', function(e) {
        e.preventDefault();
        zonaCarga.style.borderColor = '#d1d5db';
        zonaCarga.style.backgroundColor = 'white';
    });
    
    zonaCarga.addEventListener('drop', function(e) {
        e.preventDefault();
        zonaCarga.style.borderColor = '#d1d5db';
        zonaCarga.style.backgroundColor = 'white';
        var archivos = e.dataTransfer.files;
        if (archivos.length > 0) {
            procesarArchivo(archivos[0]);
        }
    });
}

function manejarArchivo(event) {
    var archivo = event.target.files[0];
    if (archivo) {
        procesarArchivo(archivo);
    }
}

function procesarArchivo(archivo) {
    if (!archivo.name.endsWith('.json')) {
        mostrarError('Selecciona un archivo JSON');
        return;
    }
    
    var lector = new FileReader();
    lector.onload = function(e) {
        try {
            var datos = JSON.parse(e.target.result);
            if (!validarEstructuraQuiz(datos)) {
                mostrarError('JSON invalido');
                return;
            }
            quizDataPendiente = datos;
            document.getElementById('zona-carga').classList.add('hidden');
            document.getElementById('vista-previa').classList.remove('hidden');
            document.getElementById('previa-titulo').textContent = datos.titulo;
            document.getElementById('previa-info').textContent = datos.preguntas.length + ' preguntas';
        } catch (error) {
            console.error('Error al parsear JSON:', error);
            mostrarError('JSON invalido');
        }
    };
    lector.readAsText(archivo);
}

function validarEstructuraQuiz(datos) {
    if (!datos.titulo) return false;
    if (!datos.preguntas || !Array.isArray(datos.preguntas) || datos.preguntas.length === 0) return false;
    for (var i = 0; i < datos.preguntas.length; i++) {
        var p = datos.preguntas[i];
        if (!p.numero || !p.pregunta) return false;
        if (!p.opciones || !p.opciones.a || !p.opciones.b || !p.opciones.c || !p.opciones.d) return false;
        if (!p.respuesta_correcta) return false;
    }
    return true;
}

async function confirmarCarga() {
    if (!quizDataPendiente) {
        mostrarError('No hay datos');
        return;
    }
    var resultado = await crearQuiz(quizDataPendiente);
    if (resultado) {
        mostrarExito('Cuestionario creado');
        cancelarCarga();
        cambiarPestana('quizzes');
    } else {
        mostrarError('Error al crear cuestionario');
    }
}

function cancelarCarga() {
    quizDataPendiente = null;
    document.getElementById('vista-previa').classList.add('hidden');
    document.getElementById('zona-carga').classList.remove('hidden');
    document.getElementById('input-archivo').value = '';
}

function abrirModalEliminar(quizId) {
    quizIdEliminar = quizId;
    document.getElementById('modal-eliminar').classList.remove('hidden');
}

function cerrarModalEliminar() {
    quizIdEliminar = null;
    document.getElementById('modal-eliminar').classList.add('hidden');
}

async function confirmarEliminacion() {
    if (!quizIdEliminar) return;
    var resultado = await eliminarQuiz(quizIdEliminar);
    cerrarModalEliminar();
    if (resultado) {
        mostrarExito('Cuestionario eliminado');
        await cargarQuizzes();
    } else {
        mostrarError('Error al eliminar');
    }
}

function abrirModalBorrarResultados(quizId) {
    quizIdBorrarResultados = quizId;
    document.getElementById('modal-borrar-resultados').classList.remove('hidden');
}

function cerrarModalBorrarResultados() {
    quizIdBorrarResultados = null;
    document.getElementById('modal-borrar-resultados').classList.add('hidden');
}

async function confirmarBorrarResultados() {
    if (!quizIdBorrarResultados) {
        alert('Error: No hay quiz seleccionado');
        return;
    }
    console.log('Confirmando borrar resultados para quiz:', quizIdBorrarResultados);
    var resultado = await borrarResultadosQuiz(quizIdBorrarResultados);
    console.log('Resultado de borrarResultadosQuiz:', resultado);
    cerrarModalBorrarResultados();
    if (resultado) {
        mostrarExito('Resultados eliminados');
        cambiarPestana('resultados');
    } else {
        mostrarError('Error al borrar resultados');
    }
}

function mostrarError(mensaje) {
    var contenedor = document.getElementById('error-msg');
    if (contenedor) {
        contenedor.innerHTML = '<div class="error-msg">' + mensaje + '</div>';
        setTimeout(function() { contenedor.innerHTML = ''; }, 5000);
    }
}

function mostrarExito(mensaje) {
    var contenedor = document.getElementById('success-msg');
    if (contenedor) {
        contenedor.innerHTML = '<div class="success-msg">' + mensaje + '</div>';
        setTimeout(function() { contenedor.innerHTML = ''; }, 3000);
    }
}