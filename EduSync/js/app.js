// Estado global de la aplicación EduSync
let estadoApp = {
    rolSeleccionado: 'estudiante',
    usuarioActual: null
};

// Configuración de menús según el rol (RBAC)
const menusPorRol = {
    estudiante: [
        { id: 'resumen', texto: '🏠 Mi Resumen Académico' },
        { id: 'asistencia-qr', texto: '📷 Escanear Asistencia QR' },
        { id: 'mis-notas', texto: '📝 Mis Calificaciones (0-20)' },
        { id: 'boletin-pdf', texto: '📄 Descargar Boletín PDF' }
    ],
    docente: [
        { id: 'secciones', texto: '📚 Mis Secciones Asignadas' },
        { id: 'asistencia-qr', texto: '📲 Generar QR Asistencia' },
        { id: 'cargar-notas', texto: '✍️ Carga de Notas y Actas' },
        { id: 'alertas-riesgo', texto: '⚠️ Alertas de Inasistencia' }
    ],
    admin: [
        { id: 'dashboard-global', texto: '📊 Analítica Institucional' },
        { id: 'gestion-trimestres', texto: '🗓️ Trimestres y Cierre 23:59' },
        { id: 'usuarios', texto: '👥 Gestión de Usuarios' },
        { id: 'auditoria', texto: '🔒 Bitácora y Actas Cerradas' }
    ]
};

// Sistema Profesional de Notificaciones Toast
function mostrarToast(mensaje, tipo = 'exito') {
    const contenedor = document.getElementById('toast-contenedor');
    if (!contenedor) return;

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    
    let icono = '✅';
    if (tipo === 'error') icono = '❌';
    if (tipo === 'advertencia') icono = '⚠️';

    toast.innerHTML = `<span>${icono}</span> <span>${mensaje}</span>`;
    contenedor.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Inicializar base de datos local con cuentas de prueba por defecto
function inicializarBaseDatosPrueba() {
    let usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    
    if (usuariosBD.length === 0) {
        usuariosBD = [
            { nombre: 'Jean Estudiante', usuario: 'estudiante@uru.edu', password: '123', rol: 'estudiante' },
            { nombre: 'Prof. Carlos Docente', usuario: 'docente@uru.edu', password: '123', rol: 'docente' },
            { nombre: 'Admin Sistema', usuario: 'admin@uru.edu', password: '123', rol: 'admin' }
        ];
        localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));
    }
}

// Navegación principal SPA con transiciones suaves
function navegarA(idVista) {
    document.querySelectorAll('.vista').forEach(vista => {
        vista.classList.remove('activa');
    });
    const vistaDestino = document.getElementById(idVista);
    if (vistaDestino) {
        vistaDestino.classList.add('activa');
        window.scrollTo(0, 0);
    }
}

// Seleccionar rol en login/registro
function seleccionarRol(boton) {
    document.querySelectorAll('.rol-btn').forEach(btn => btn.classList.remove('activo'));
    boton.classList.add('activo');
    
    estadoApp.rolSeleccionado = boton.dataset.rol;
    
    const nombres = { estudiante: 'Estudiante', docente: 'Docente', admin: 'Administrador' };
    const spanBtn = document.getElementById('texto-rol-btn');
    const spanReg = document.getElementById('texto-rol-reg');
    
    if (spanBtn) spanBtn.textContent = nombres[estadoApp.rolSeleccionado];
    if (spanReg) spanReg.textContent = nombres[estadoApp.rolSeleccionado];
}

// Alternar entre Login y Registro
function alternarModoAuth(modo) {
    const formLogin = document.getElementById('form-login');
    const formRegistro = document.getElementById('form-registro');
    const titulo = document.getElementById('titulo-auth-form');
    const subtitulo = document.getElementById('subtitulo-auth-form');

    if (!formLogin || !formRegistro) return;

    if (modo === 'registro') {
        formLogin.style.display = 'none';
        formRegistro.style.display = 'block';
        if (titulo) titulo.textContent = 'Crear Cuenta';
        if (subtitulo) subtitulo.textContent = 'Regístrate para acceder a EduSync';
    } else {
        formRegistro.style.display = 'none';
        formLogin.style.display = 'block';
        if (titulo) titulo.textContent = 'Iniciar Sesión';
        if (subtitulo) subtitulo.textContent = 'Ingresa tus credenciales institucionales';
    }
}

// Procesar Registro Real de Nuevo Usuario
function procesarRegistro(event) {
    event.preventDefault();
    const nombreInput = document.getElementById('reg-nombre');
    const usuarioInput = document.getElementById('reg-usuario');
    const passwordInput = document.getElementById('reg-password');

    if (!nombreInput || !usuarioInput || !passwordInput) return;

    const nombre = nombreInput.value.trim();
    const usuario = usuarioInput.value.trim();
    const password = passwordInput.value;
    const rol = estadoApp.rolSeleccionado;

    let usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');

    const existe = usuariosBD.find(u => u.usuario === usuario);
    if (existe) {
        mostrarToast('Este correo o cédula ya se encuentra registrado.', 'advertencia');
        return;
    }

    const nuevoUsuario = { nombre, usuario, password, rol };
    usuariosBD.push(nuevoUsuario);
    localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));

    mostrarToast(`¡Cuenta creada con éxito para ${nombre}!`, 'exito');
    document.getElementById('form-registro').reset();
    alternarModoAuth('login');
}

// Procesar Inicio de Sesión
function procesarLogin(event) {
    event.preventDefault();
    const usuarioInputEl = document.getElementById('login-usuario');
    const passwordInputEl = document.getElementById('login-password');

    if (!usuarioInputEl || !passwordInputEl) return;

    const usuarioInput = usuarioInputEl.value.trim();
    const passwordInput = passwordInputEl.value;
    const rolSeleccionado = estadoApp.rolSeleccionado;

    let usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const usuarioEncontrado = usuariosBD.find(u => u.usuario === usuarioInput);

    if (!usuarioEncontrado) {
        mostrarToast('Usuario o cédula no registrado en el sistema.', 'error');
        return;
    }

    if (usuarioEncontrado.password !== passwordInput) {
        mostrarToast('Contraseña incorrecta.', 'error');
        return;
    }

    if (usuarioEncontrado.rol !== rolSeleccionado) {
        mostrarToast(`Tu cuenta pertenece al rol "${usuarioEncontrado.rol.toUpperCase()}".`, 'advertencia');
        return;
    }

    estadoApp.usuarioActual = usuarioEncontrado;
    localStorage.setItem('edusync_sesion', JSON.stringify(estadoApp.usuarioActual));

    // Registrar en auditoría de prueba
    let auditoriaBD = JSON.parse(localStorage.getItem('edusync_auditoria') || '[]');
    const fechaActual = new Date().toISOString().replace('T', ' ').substring(0, 16);
    auditoriaBD.unshift({ fecha: fechaActual, usuario: usuarioEncontrado.usuario, accion: `Inicio de sesión (${usuarioEncontrado.rol})` });
    localStorage.setItem('edusync_auditoria', JSON.stringify(auditoriaBD));

    document.getElementById('form-login').reset();
    mostrarToast(`Bienvenido de nuevo, ${usuarioEncontrado.nombre}`, 'exito');
    construirDashboard();
    navegarA('vista-dashboard');
}

// Construir Dashboard según el Rol
function construirDashboard() {
    if (!estadoApp.usuarioActual) return;
    
    const rol = estadoApp.usuarioActual.rol;
    const nombresRol = { estudiante: 'Estudiante', docente: 'Docente', admin: 'Administrador' };
    
    const badge = document.getElementById('badge-rol-activo');
    if (badge) badge.textContent = `Rol: ${nombresRol[rol]} | ${estadoApp.usuarioActual.nombre}`;
    
    const menuContenedor = document.getElementById('menu-dinamico');
    if (!menuContenedor) return;
    
    menuContenedor.innerHTML = '';

    const opciones = menusPorRol[rol] || [];
    opciones.forEach((opcion, index) => {
        const btn = document.createElement('button');
        btn.className = `menu-item ${index === 0 ? 'activo' : ''}`;
        btn.textContent = opcion.texto;
        btn.onclick = () => {
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('activo'));
            btn.classList.add('activo');
            const tituloMod = document.getElementById('titulo-modulo');
            if (tituloMod) tituloMod.textContent = opcion.texto;
            cargarModulo(opcion.id);
        };
        menuContenedor.appendChild(btn);
    });

    const tituloMod = document.getElementById('titulo-modulo');
    if (tituloMod && opciones.length > 0) {
        tituloMod.textContent = opciones[0].texto;
        cargarModulo(opciones[0].id);
    }
}

// Cargar Módulos Dinámicamente según ID y Permisos
function cargarModulo(idModulo) {
    const contenedor = document.getElementById('contenedor-modulos');
    if (!contenedor || !estadoApp.usuarioActual) return;
    
    contenedor.innerHTML = ''; 

    // Módulo de Asistencia
    if (idModulo.includes('asistencia') || idModulo.includes('qr')) {
        if (typeof renderizarModuloAsistencia === 'function') {
            renderizarModuloAsistencia(contenedor, estadoApp.usuarioActual.rol);
        }
    } 
    // Módulo de Calificaciones
    else if (idModulo.includes('notas') || idModulo.includes('cargar-notas') || idModulo.includes('mis-notas')) {
        if (typeof renderizarModuloNotas === 'function') {
            renderizarModuloNotas(contenedor, estadoApp.usuarioActual.rol);
        }
    } 
    // Módulo Administrativo (Admin)
    else if (idModulo.includes('dashboard-global') || idModulo.includes('gestion-trimestres') || idModulo.includes('usuarios') || idModulo.includes('auditoria')) {
        if (typeof renderizarModuloAdmin === 'function') {
            renderizarModuloAdmin(contenedor, idModulo);
        }
    } 
    // Módulo de Reportes, Boletines y Alertas
    else if (idModulo.includes('reportes') || idModulo.includes('boletin') || idModulo.includes('riesgo') || idModulo.includes('resumen') || idModulo.includes('secciones')) {
        if (typeof renderizarModuloReportes === 'function') {
            renderizarModuloReportes(contenedor, estadoApp.usuarioActual.rol, idModulo);
        }
    } 
    // Fallback genérico
    else {
        contenedor.innerHTML = `
            <div class="card-feature">
                <h3>Módulo: ${idModulo.toUpperCase()}</h3>
                <p>Bienvenido, <strong>${estadoApp.usuarioActual.nombre}</strong>. Tienes permisos de nivel <strong>${estadoApp.usuarioActual.rol.toUpperCase()}</strong>.</p>
            </div>
        `;
    }
}

// Cerrar Sesión
function cerrarSesion() {
    localStorage.removeItem('edusync_sesion');
    estadoApp.usuarioActual = null;
    mostrarToast('Sesión cerrada correctamente.', 'exito');
    navegarA('vista-landing');
}

// Inicializar base de datos y comprobar sesión activa al cargar la página
window.addEventListener('DOMContentLoaded', () => {
    inicializarBaseDatosPrueba();

    const sesionGuardada = localStorage.getItem('edusync_sesion');
    if (sesionGuardada) {
        try {
            estadoApp.usuarioActual = JSON.parse(sesionGuardada);
            construirDashboard();
            navegarA('vista-dashboard');
        } catch (e) {
            localStorage.removeItem('edusync_sesion');
        }
    }
});