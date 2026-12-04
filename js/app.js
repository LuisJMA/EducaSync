// Estado global de la aplicación EduSync
let estadoApp = {
    rolSeleccionado: 'estudiante',
    usuarioActual: null
};

// Configuración de menús según el rol (RBAC) - Primero el Panel General
const menusPorRol = {
    estudiante: [
        { id: 'inicio-dashboard', texto: '🏠 Panel General' },
        { id: 'asistencia-qr', texto: '📷 Escanear Asistencia QR' },
        { id: 'mis-notas', texto: '📝 Mis Calificaciones (0-20)' },
        { id: 'boletin-pdf', texto: '📄 Descargar Boletín PDF' }
    ],
    docente: [
        { id: 'inicio-dashboard', texto: '🏠 Panel General' },
        { id: 'asistencia-qr', texto: '📲 Generar QR Asistencia' },
        { id: 'cargar-notas', texto: '✍️ Carga de Notas y Actas' },
        { id: 'alertas-riesgo', texto: '⚠️ Alertas de Inasistencia' }
    ],
    admin: [
        { id: 'inicio-dashboard', texto: '🏠 Panel General' },
        { id: 'dashboard-global', texto: '📊 Analítica Institucional' },
        { id: 'gestion-trimestres', texto: '🗓️ Materias y Cierre 23:59' },
        { id: 'usuarios', texto: '👥 Gestión de Usuarios' },
        { id: 'auditoria', texto: '🔒 Bitácora de Auditoría' }
    ]
};

// Respaldo de datos iniciales (en caso de abrir sin servidor local)
const DATOS_RESPALDO = {
    usuarios: [
        { nombre: 'Admin Sistema', usuario: 'admin@uru.edu', cedula: '10000001', password: '123', rol: 'admin' },
        { nombre: 'Prof. Carlos Mendoza', usuario: 'carlos.mendoza@uru.edu', cedula: '15234567', password: '123', rol: 'docente' },
        { nombre: 'Profa. Elena Ríos', usuario: 'elena.rios@uru.edu', cedula: '16987654', password: '123', rol: 'docente' },
        { nombre: "Jean D'Joumblat", usuario: '31085218', cedula: '31085218', password: '123', rol: 'estudiante' },
        { nombre: 'Andrés Pereira', usuario: '29456789', cedula: '29456789', password: '123', rol: 'estudiante' },
        { nombre: 'Luis Gutiérrez', usuario: '30112233', cedula: '30112233', password: '123', rol: 'estudiante' }
    ],
    materias: [
        { codigo: 'ISW-2026', nombre: 'Ingeniería de Software II', seccion: 'D-1', docenteUsuario: 'carlos.mendoza@uru.edu', docenteNombre: 'Prof. Carlos Mendoza', clasesTotales: 24, estudiantes: ['31085218', '29456789', '30112233'] },
        { codigo: 'RED-2026', nombre: 'Redes II', seccion: 'M-3', docenteUsuario: 'carlos.mendoza@uru.edu', docenteNombre: 'Prof. Carlos Mendoza', clasesTotales: 24, estudiantes: ['31085218', '29456789'] },
        { codigo: 'BDD-2026', nombre: 'Bases de Datos', seccion: 'N-1', docenteUsuario: 'elena.rios@uru.edu', docenteNombre: 'Profa. Elena Ríos', clasesTotales: 24, estudiantes: ['31085218', '30112233'] }
    ],
    notas: [
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '31085218', c1: 18, c2: 16, c3: 19 },
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '29456789', c1: 14, c2: 15, c3: 16 },
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '30112233', c1: 11, c2: 10, c3: 12 },
        { materiaCodigo: 'RED-2026', estudianteUsuario: '31085218', c1: 15, c2: 14, c3: 16 },
        { materiaCodigo: 'RED-2026', estudianteUsuario: '29456789', c1: 17, c2: 18, c3: 17 },
        { materiaCodigo: 'BDD-2026', estudianteUsuario: '31085218', c1: 19, c2: 18, c3: 19 },
        { materiaCodigo: 'BDD-2026', estudianteUsuario: '30112233', c1: 9, c2: 11, c3: 10 }
    ],
    asistencias: [
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '31085218', asistencias: 23, inasistencias: 1 },
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '29456789', asistencias: 21, inasistencias: 3 },
        { materiaCodigo: 'ISW-2026', estudianteUsuario: '30112233', asistencias: 18, inasistencias: 6 },
        { materiaCodigo: 'RED-2026', estudianteUsuario: '31085218', asistencias: 22, inasistencias: 2 },
        { materiaCodigo: 'RED-2026', estudianteUsuario: '29456789', asistencias: 24, inasistencias: 0 },
        { materiaCodigo: 'BDD-2026', estudianteUsuario: '31085218', asistencias: 23, inasistencias: 1 },
        { materiaCodigo: 'BDD-2026', estudianteUsuario: '30112233', asistencias: 19, inasistencias: 5 }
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

// Registrar evento en bitácora
function registrarAuditoria(usuario, accion) {
    const auditoriaBD = JSON.parse(localStorage.getItem('edusync_auditoria') || '[]');
    const fechaActual = new Date().toISOString().replace('T', ' ').substring(0, 16);
    auditoriaBD.unshift({ fecha: fechaActual, usuario, accion });
    localStorage.setItem('edusync_auditoria', JSON.stringify(auditoriaBD));
}

// Inicializar base de datos local desde JSON o respaldo
async function inicializarBaseDatosPrueba() {
    const yaInicializado = localStorage.getItem('edusync_bd_inicializada');
    if (yaInicializado) return;

    let datos = DATOS_RESPALDO;
    try {
        const resp = await fetch('data/datos_iniciales.json');
        if (resp.ok) {
            datos = await resp.json();
        }
    } catch (e) {
        // Usa DATOS_RESPALDO si se abre sin servidor
    }

    localStorage.setItem('edusync_usuarios', JSON.stringify(datos.usuarios));
    localStorage.setItem('edusync_materias', JSON.stringify(datos.materias));
    localStorage.setItem('edusync_notas', JSON.stringify(datos.notas));
    localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(datos.asistencias));
    localStorage.setItem('edusync_auditoria', JSON.stringify([
        { fecha: '2026-12-04 08:00', usuario: 'sistema', accion: 'Base de datos académica inicializada' }
    ]));
    localStorage.setItem('edusync_bd_inicializada', 'true');
}

// Navegación principal SPA
function navegarA(idVista) {
    document.querySelectorAll('.vista').forEach(vista => vista.classList.remove('activa'));
    const vistaDestino = document.getElementById(idVista);
    if (vistaDestino) {
        vistaDestino.classList.add('activa');
        window.scrollTo(0, 0);
    }
}

// Seleccionar rol en Login
function seleccionarRol(boton) {
    document.querySelectorAll('.rol-btn').forEach(btn => btn.classList.remove('activo'));
    boton.classList.add('activo');
    
    estadoApp.rolSeleccionado = boton.dataset.rol;
    const nombres = { estudiante: 'Estudiante', docente: 'Docente', admin: 'Administrador' };
    const spanBtn = document.getElementById('texto-rol-btn');
    if (spanBtn) spanBtn.textContent = nombres[estadoApp.rolSeleccionado];
}

// Alternar entre Login y Registro (bloqueando selector de rol en registro)
function alternarModoAuth(modo) {
    const formLogin = document.getElementById('form-login');
    const formRegistro = document.getElementById('form-registro');
    const selectorRoles = document.getElementById('selector-roles-login');
    const titulo = document.getElementById('titulo-auth-form');
    const subtitulo = document.getElementById('subtitulo-auth-form');

    if (!formLogin || !formRegistro) return;

    if (modo === 'registro') {
        formLogin.style.display = 'none';
        formRegistro.style.display = 'block';
        if (selectorRoles) selectorRoles.style.display = 'none';
        if (titulo) titulo.textContent = 'Registro de Estudiante';
        if (subtitulo) subtitulo.textContent = 'Crea tu cuenta académica institucional';
    } else {
        formRegistro.style.display = 'none';
        formLogin.style.display = 'block';
        if (selectorRoles) selectorRoles.style.display = 'grid';
        if (titulo) titulo.textContent = 'Iniciar Sesión';
        if (subtitulo) subtitulo.textContent = 'Ingresa tus credenciales institucionales';
    }
}

// Procesar Registro: ÚNICAMENTE como Estudiante
function procesarRegistro(event) {
    event.preventDefault();
    const nombre = document.getElementById('reg-nombre').value.trim();
    const usuario = document.getElementById('reg-usuario').value.trim();
    const password = document.getElementById('reg-password').value;

    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    if (usuariosBD.some(u => u.usuario.toLowerCase() === usuario.toLowerCase())) {
        mostrarToast('Esta cédula o correo ya está registrado.', 'advertencia');
        return;
    }

    // Rol forzado a 'estudiante'
    const nuevoEstudiante = {
        nombre,
        usuario,
        cedula: usuario,
        password,
        rol: 'estudiante'
    };

    usuariosBD.push(nuevoEstudiante);
    localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));

    // Inscribir automáticamente al nuevo estudiante en las materias activas para que tenga carga académica
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
    const asistBD = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');

    materiasBD.forEach(m => {
        if (!m.estudiantes.includes(usuario)) {
            m.estudiantes.push(usuario);
        }
        notasBD.push({ materiaCodigo: m.codigo, estudianteUsuario: usuario, c1: 0, c2: 0, c3: 0 });
        asistBD.push({ materiaCodigo: m.codigo, estudianteUsuario: usuario, asistencias: 0, inasistencias: 0 });
    });

    localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
    localStorage.setItem('edusync_notas', JSON.stringify(notasBD));
    localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistBD));

    registrarAuditoria(usuario, `Nuevo estudiante registrado: ${nombre}`);
    mostrarToast(`¡Cuenta de estudiante creada para ${nombre}!`, 'exito');
    document.getElementById('form-registro').reset();
    alternarModoAuth('login');
}

// Procesar Inicio de Sesión
function procesarLogin(event) {
    event.preventDefault();
    const usuarioInput = document.getElementById('login-usuario').value.trim();
    const passwordInput = document.getElementById('login-password').value;
    const rolSeleccionado = estadoApp.rolSeleccionado;

    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const usuarioEncontrado = usuariosBD.find(u => u.usuario.toLowerCase() === usuarioInput.toLowerCase());

    if (!usuarioEncontrado) {
        mostrarToast('Usuario o cédula no registrado en el sistema.', 'error');
        return;
    }

    if (usuarioEncontrado.password !== passwordInput) {
        mostrarToast('Contraseña incorrecta.', 'error');
        return;
    }

    if (usuarioEncontrado.rol !== rolSeleccionado) {
        mostrarToast(`Esta cuenta pertenece al rol "${usuarioEncontrado.rol.toUpperCase()}". Selecciónalo arriba.`, 'advertencia');
        return;
    }

    estadoApp.usuarioActual = usuarioEncontrado;
    localStorage.setItem('edusync_sesion', JSON.stringify(estadoApp.usuarioActual));
    registrarAuditoria(usuarioEncontrado.usuario, `Inicio de sesión (${usuarioEncontrado.rol})`);

    document.getElementById('form-login').reset();
    mostrarToast(`Bienvenido, ${usuarioEncontrado.nombre}`, 'exito');
    construirDashboard();
    navegarA('vista-dashboard');
}

// Construir Dashboard y abrir siempre el Panel General primero
function construirDashboard() {
    if (!estadoApp.usuarioActual) return;
    
    const rol = estadoApp.usuarioActual.rol;
    const nombresRol = { estudiante: 'Estudiante', docente: 'Docente', admin: 'Administrador' };
    
    const badge = document.getElementById('badge-rol-activo');
    if (badge) badge.textContent = `${nombresRol[rol]} | ${estadoApp.usuarioActual.nombre}`;
    
    const menuContenedor = document.getElementById('menu-dinamico');
    if (!menuContenedor) return;
    menuContenedor.innerHTML = '';

    const opciones = menusPorRol[rol] || [];
    opciones.forEach((opcion, index) => {
        const btn = document.createElement('button');
        btn.className = `menu-item ${index === 0 ? 'activo' : ''}`;
        btn.dataset.modulo = opcion.id;
        btn.textContent = opcion.texto;
        btn.onclick = () => activarOpcionMenu(opcion.id);
        menuContenedor.appendChild(btn);
    });

    activarOpcionMenu('inicio-dashboard');
}

// Helper para cambiar de módulo tanto desde el menú como desde tarjetas de acceso rápido
function activarOpcionMenu(idModulo) {
    document.querySelectorAll('.menu-item').forEach(btn => {
        btn.classList.toggle('activo', btn.dataset.modulo === idModulo);
    });
    const activo = document.querySelector(`.menu-item[data-modulo="${idModulo}"]`);
    const tituloMod = document.getElementById('titulo-modulo');
    if (tituloMod && activo) {
        tituloMod.textContent = activo.textContent;
    }
    cargarModulo(idModulo);
}

// Panel General (Vista de entrada antes de elegir módulo)
function renderizarPanelGeneral(contenedor) {
    const user = estadoApp.usuarioActual;
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
    const asistBD = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');

    if (user.rol === 'estudiante') {
        const misMaterias = materiasBD.filter(m => m.estudiantes.includes(user.usuario));
        const alertas = [];

        let tarjetasMaterias = misMaterias.map(m => {
            const nota = notasBD.find(n => n.materiaCodigo === m.codigo && n.estudianteUsuario === user.usuario) || { c1: 0, c2: 0, c3: 0 };
            const def = Math.round((nota.c1 * 0.3) + (nota.c2 * 0.3) + (nota.c3 * 0.4));
            const asist = asistBD.find(a => a.materiaCodigo === m.codigo && a.estudianteUsuario === user.usuario) || { asistencias: 0, inasistencias: 0 };
            const porcInasist = m.clasesTotales > 0 ? Math.round((asist.inasistencias / m.clasesTotales) * 100) : 0;

            if (porcInasist >= 15) {
                alertas.push(`⚠️ Tienes <strong>${porcInasist}%</strong> de inasistencias en <strong>${m.nombre}</strong> (límite permitido: 20%).`);
            }

            return `
                <div class="card-feature">
                    <span class="badge">${m.codigo} • Sec. ${m.seccion}</span>
                    <h3 style="margin-top: 0.75rem;">${m.nombre}</h3>
                    <p style="margin-bottom: 0.75rem;"><strong>Docente:</strong> ${m.docenteNombre}</p>
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; padding-top: 0.75rem; border-top: 1px solid var(--borde);">
                        <span>Definitiva: <strong style="color: var(--primario);">${def}/20</strong></span>
                        <span>Inasistencias: <strong style="color: ${porcInasist >= 15 ? 'var(--peligro)' : 'var(--exito)'};">${porcInasist}%</strong></span>
                    </div>
                </div>
            `;
        }).join('');

        const bloqueNotificaciones = alertas.length > 0
            ? alertas.map(a => `<div style="background: var(--peligro-suave); border-left: 4px solid var(--peligro); padding: 0.85rem 1rem; border-radius: 8px; margin-bottom: 0.75rem; font-size: 0.9rem;">${a}</div>`).join('')
            : `<div style="background: var(--exito-suave); border-left: 4px solid var(--exito); padding: 0.85rem 1rem; border-radius: 8px; margin-bottom: 0.75rem; font-size: 0.9rem;">✅ Sin alertas críticas: tu asistencia y notas están al día.</div>`;

        contenedor.innerHTML = `
            <div class="card-feature" style="margin-bottom: 1.5rem;">
                <h3>🔔 Notificaciones y Resumen Académico</h3>
                <p style="margin-bottom: 1rem;">Bienvenido, <strong>${user.nombre}</strong>. Aquí tienes el estado general de tus asignaturas inscritas.</p>
                ${bloqueNotificaciones}
                <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1rem;">
                    <button class="btn-primario" onclick="activarOpcionMenu('asistencia-qr')">📷 Escanear Asistencia QR</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('mis-notas')">📝 Ver Mis Notas</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('boletin-pdf')">📄 Boletín PDF</button>
                </div>
            </div>
            <h3 style="margin-bottom: 1rem;">📚 Mis Materias Inscritas (${misMaterias.length})</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
                ${tarjetasMaterias || '<p>No tienes materias asignadas todavía.</p>'}
            </div>
        `;
    } else if (user.rol === 'docente') {
        const misMaterias = materiasBD.filter(m => m.docenteUsuario === user.usuario);

        let tarjetasDocente = misMaterias.map(m => {
            const listaAlumnos = m.estudiantes.map(ced => {
                const est = usuariosBD.find(u => u.usuario === ced);
                return est ? `${est.nombre} (${est.usuario})` : ced;
            });

            return `
                <div class="card-feature">
                    <span class="badge">${m.codigo} • Sección ${m.seccion}</span>
                    <h3 style="margin-top: 0.75rem;">${m.nombre}</h3>
                    <p style="margin-bottom: 0.5rem;"><strong>Alumnos inscritos (${listaAlumnos.length}):</strong></p>
                    <ul style="padding-left: 1.2rem; font-size: 0.88rem; color: var(--texto-suave); margin-bottom: 1rem;">
                        ${listaAlumnos.map(al => `<li style="margin-bottom: 0.25rem;">${al}</li>`).join('')}
                    </ul>
                </div>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="margin-bottom: 1.5rem;">
                <h3>🔔 Panel General del Docente</h3>
                <p style="margin-bottom: 1rem;">Bienvenido, <strong>${user.nombre}</strong>. Tienes <strong>${misMaterias.length}</strong> sección(es) asignada(s) este trimestre. Selecciona una acción rápida o un módulo lateral:</p>
                <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                    <button class="btn-primario" onclick="activarOpcionMenu('asistencia-qr')">📲 Generar QR de Clase</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('cargar-notas')">✍️ Cargar Notas</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('alertas-riesgo')">⚠️ Revisar Riesgo de Inasistencia</button>
                </div>
            </div>
            <h3 style="margin-bottom: 1rem;">📚 Materias que Impartes y Alumnos Inscritos</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
                ${tarjetasDocente || '<p>No tienes materias asignadas.</p>'}
            </div>
        `;
    } else {
        // Panel General del Administrador
        const totalEstudiantes = usuariosBD.filter(u => u.rol === 'estudiante').length;
        const totalDocentes = usuariosBD.filter(u => u.rol === 'docente').length;
        const enRiesgo = asistBD.filter(a => (a.inasistencias / 24) * 100 >= 20).length;
        const promedioGlobal = notasBD.length > 0
            ? Math.round(notasBD.reduce((acc, n) => acc + Math.round(n.c1 * 0.3 + n.c2 * 0.3 + n.c3 * 0.4), 0) / notasBD.length)
            : 0;

        contenedor.innerHTML = `
            <div class="card-feature" style="margin-bottom: 1.5rem;">
                <h3>🔔 Panorama General Institucional</h3>
                <p style="margin-bottom: 1rem;">Bienvenido, <strong>${user.nombre}</strong>. Resumen en tiempo real del trimestre activo:</p>
                <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                    <button class="btn-primario" onclick="activarOpcionMenu('usuarios')">👥 Gestionar Estudiantes y Usuarios</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('gestion-trimestres')">🗓️ Gestionar Materias</button>
                    <button class="btn-secundario" onclick="activarOpcionMenu('dashboard-global')">📊 Ver Analítica y Gráficos</button>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Estudiantes Registrados</span>
                    <h2 style="color: var(--primario); font-size: 2rem; margin-top: 0.25rem;">${totalEstudiantes}</h2>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Docentes Activos</span>
                    <h2 style="color: var(--texto); font-size: 2rem; margin-top: 0.25rem;">${totalDocentes}</h2>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Promedio General Notas</span>
                    <h2 style="color: var(--exito); font-size: 2rem; margin-top: 0.25rem;">${promedioGlobal}/20</h2>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Casos Riesgo (>20% Faltas)</span>
                    <h2 style="color: var(--peligro); font-size: 2rem; margin-top: 0.25rem;">${enRiesgo}</h2>
                </div>
            </div>
        `;
    }
}

// Cargar Módulos Dinámicamente según ID y Permisos
function cargarModulo(idModulo) {
    const contenedor = document.getElementById('contenedor-modulos');
    if (!contenedor || !estadoApp.usuarioActual) return;
    contenedor.innerHTML = '';

    if (idModulo === 'inicio-dashboard') {
        renderizarPanelGeneral(contenedor);
    } else if (idModulo.includes('asistencia') || idModulo.includes('qr')) {
        if (typeof renderizarModuloAsistencia === 'function') {
            renderizarModuloAsistencia(contenedor, estadoApp.usuarioActual.rol);
        }
    } else if (idModulo.includes('notas') || idModulo.includes('cargar-notas') || idModulo.includes('mis-notas')) {
        if (typeof renderizarModuloNotas === 'function') {
            renderizarModuloNotas(contenedor, estadoApp.usuarioActual.rol);
        }
    } else if (idModulo.includes('dashboard-global') || idModulo.includes('gestion-trimestres') || idModulo.includes('usuarios') || idModulo.includes('auditoria')) {
        if (typeof renderizarModuloAdmin === 'function') {
            renderizarModuloAdmin(contenedor, idModulo);
        }
    } else if (idModulo.includes('reportes') || idModulo.includes('boletin') || idModulo.includes('riesgo')) {
        if (typeof renderizarModuloReportes === 'function') {
            renderizarModuloReportes(contenedor, estadoApp.usuarioActual.rol, idModulo);
        }
    }
}

// Cerrar Sesión
function cerrarSesion() {
    localStorage.removeItem('edusync_sesion');
    estadoApp.usuarioActual = null;
    mostrarToast('Sesión cerrada correctamente.', 'exito');
    navegarA('vista-landing');
}

// Inicializar base de datos y comprobar sesión activa al cargar
window.addEventListener('DOMContentLoaded', async () => {
    await inicializarBaseDatosPrueba();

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