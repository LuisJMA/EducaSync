// Módulo Administrativo conectado a usuarios, materias, notas, asistencias y auditoría

function renderizarModuloAdmin(contenedor, idModulo) {
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const auditoriaBD = JSON.parse(localStorage.getItem('edusync_auditoria') || '[]');
    const docentes = usuariosBD.filter(u => u.rol === 'docente');

    if (idModulo.includes('usuarios')) {
        const filasUsuarios = usuariosBD.map((u, index) => {
            const esYoMismo = estadoApp.usuarioActual && u.usuario === estadoApp.usuarioActual.usuario;
            return `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.75rem;">
                        <strong>${u.nombre}</strong>
                        ${u.cedula && u.cedula !== u.usuario ? `<br><span style="font-size: 0.8rem; color: var(--texto-suave);">CI: ${u.cedula}</span>` : ''}
                    </td>
                    <td style="padding: 0.75rem;">${u.usuario}</td>
                    <td style="padding: 0.75rem;">
                        <select
                            onchange="cambiarRolUsuarioAdmin(${index}, this.value)"
                            ${esYoMismo ? 'disabled title="No puedes cambiar tu propio rol activo"' : ''}
                            style="padding: 0.35rem 0.5rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco); font-size: 0.82rem; font-weight: 600;"
                        >
                            <option value="estudiante" ${u.rol === 'estudiante' ? 'selected' : ''}>ESTUDIANTE</option>
                            <option value="docente" ${u.rol === 'docente' ? 'selected' : ''}>DOCENTE</option>
                            <option value="admin" ${u.rol === 'admin' ? 'selected' : ''}>ADMIN</option>
                        </select>
                    </td>
                    <td style="padding: 0.75rem; text-align: right;">
                        ${esYoMismo
                            ? '<span style="font-size: 0.8rem; color: var(--texto-suave);">Sesión actual</span>'
                            : `<button class="btn-secundario" style="padding: 0.25rem 0.55rem; font-size: 0.8rem; border-color: var(--peligro); color: var(--peligro);" onclick="eliminarUsuarioAdmin(${index})">Eliminar</button>`
                        }
                    </td>
                </tr>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 960px; margin: 0 auto;">
                <h3>👥 Gestión de Usuarios, Docentes y Administradores</h3>
                <p>Cambia el rol de usuarios existentes o registra directamente nuevas cuentas de <strong>Docente</strong> o <strong>Administrador</strong>.</p>
                
                <div style="margin: 1.5rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Nombre</th>
                                <th style="padding: 0.75rem;">Usuario / Cédula / Correo</th>
                                <th style="padding: 0.75rem;">Rol / Acceso</th>
                                <th style="padding: 0.75rem; text-align: right;">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>${filasUsuarios}</tbody>
                    </table>
                </div>

                <div style="margin-top: 2rem; background: var(--fondo); padding: 1.5rem; border-radius: 10px; border: 1px solid var(--borde);">
                    <h4 style="color: var(--primario); margin-bottom: 0.35rem;">Registrar Nuevo Docente, Administrador o Estudiante</h4>
                    <p style="font-size: 0.84rem; color: var(--texto-suave); margin-bottom: 1rem;">El registro público sigue creando solo estudiantes; desde aquí puedes dar alta a docentes y administradores.</p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 0.85rem;">
                        <input type="text" id="nuevo-usr-nombre" placeholder="Nombre y Apellido" style="padding: 0.55rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <input type="text" id="nuevo-usr-login" placeholder="Correo o Cédula (login)" style="padding: 0.55rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <input type="password" id="nuevo-usr-pass" placeholder="Contraseña" style="padding: 0.55rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <select id="nuevo-usr-rol" style="padding: 0.55rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco); font-weight: 600;">
                            <option value="docente">Docente</option>
                            <option value="admin">Administrador</option>
                            <option value="estudiante">Estudiante</option>
                        </select>
                        <button class="btn-primario" onclick="crearUsuarioAdmin()">Crear Usuario</button>
                    </div>
                </div>
            </div>
        `;
    } else if (idModulo.includes('gestion-trimestres') || idModulo.includes('materias')) {
        const filasMaterias = materiasBD.map(m => `
            <tr style="border-bottom: 1px solid var(--borde);">
                <td style="padding: 0.75rem;">${m.codigo}</td>
                <td style="padding: 0.75rem;">${m.nombre}</td>
                <td style="padding: 0.75rem;">${m.seccion}</td>
                <td style="padding: 0.75rem;">${m.docenteNombre}</td>
                <td style="padding: 0.75rem; text-align: center;">${(m.estudiantes || []).length}</td>
            </tr>
        `).join('');

        const opcionesDocentes = docentes.map(d =>
            `<option value="${d.usuario}">${d.nombre}</option>`
        ).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 920px; margin: 0 auto;">
                <h3>🗓️ Gestión de Asignaturas y Secciones</h3>
                <p>Crea asignaturas y asígnalas a un docente para que aparezcan en su panel.</p>
                
                <div style="margin: 1.5rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Código</th>
                                <th style="padding: 0.75rem;">Asignatura</th>
                                <th style="padding: 0.75rem;">Sección</th>
                                <th style="padding: 0.75rem;">Docente</th>
                                <th style="padding: 0.75rem; text-align: center;">Alumnos</th>
                            </tr>
                        </thead>
                        <tbody>${filasMaterias}</tbody>
                    </table>
                </div>

                <div style="margin-top: 2rem; background: var(--fondo); padding: 1.5rem; border-radius: 10px; border: 1px solid var(--borde);">
                    <h4 style="color: var(--primario); margin-bottom: 0.5rem;">Agregar Nueva Asignatura</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.85rem; margin-top: 1rem;">
                        <input type="text" id="nueva-mat-cod" placeholder="Código (ej. MAT-101)" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <input type="text" id="nueva-mat-nombre" placeholder="Nombre Asignatura" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <input type="text" id="nueva-mat-sec" placeholder="Sección (ej. D-2)" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                        <select id="nueva-mat-docente" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px; background: var(--blanco);">
                            ${opcionesDocentes || `<option value="${estadoApp.usuarioActual.usuario}">${estadoApp.usuarioActual.nombre}</option>`}
                        </select>
                        <button class="btn-primario" onclick="agregarMateriaAdmin()">Registrar</button>
                    </div>
                </div>
            </div>
        `;
    } else {
        const filasAuditoria = auditoriaBD.map(a => `
            <tr style="border-bottom: 1px solid var(--borde); font-size: 0.85rem;">
                <td style="padding: 0.5rem; color: var(--texto-suave);">${a.fecha}</td>
                <td style="padding: 0.5rem; font-weight: 600;">${a.usuario}</td>
                <td style="padding: 0.5rem;">${a.accion}</td>
            </tr>
        `).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 900px; margin: 0 auto;">
                <h3>🔒 Bitácora de Auditoría</h3>
                <p style="margin: 0.5rem 0 1rem; color: var(--texto-suave);">Registro de accesos, registros, notas y cierres del sistema.</p>
                <div style="max-height: 320px; overflow-y: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave); font-size: 0.85rem;">
                                <th style="padding: 0.5rem;">Fecha / Hora</th>
                                <th style="padding: 0.5rem;">Usuario</th>
                                <th style="padding: 0.5rem;">Acción</th>
                            </tr>
                        </thead>
                        <tbody>${filasAuditoria}</tbody>
                    </table>
                </div>
            </div>
        `;
    }
}

function crearUsuarioAdmin() {
    const nombre = document.getElementById('nuevo-usr-nombre').value.trim();
    const login = document.getElementById('nuevo-usr-login').value.trim();
    const password = document.getElementById('nuevo-usr-pass').value;
    const rol = document.getElementById('nuevo-usr-rol').value;

    if (!nombre || !login || !password) {
        mostrarToast('Completa nombre, usuario/correo/cédula y contraseña.', 'advertencia');
        return;
    }

    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    if (usuariosBD.some(u => u.usuario.toLowerCase() === login.toLowerCase())) {
        mostrarToast('Ese usuario, correo o cédula ya existe.', 'advertencia');
        return;
    }

    usuariosBD.push({
        nombre,
        usuario: login,
        cedula: login,
        password,
        rol
    });
    localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));

    // Si se crea un estudiante, inscribirlo en las materias activas como en el registro normal
    if (rol === 'estudiante') {
        const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
        const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
        const asistBD = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');

        materiasBD.forEach(m => {
            if (!m.estudiantes.includes(login)) {
                m.estudiantes.push(login);
            }
            notasBD.push({ materiaCodigo: m.codigo, estudianteUsuario: login, c1: 0, c2: 0, c3: 0 });
            asistBD.push({ materiaCodigo: m.codigo, estudianteUsuario: login, asistencias: 0, inasistencias: 0 });
        });

        localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
        localStorage.setItem('edusync_notas', JSON.stringify(notasBD));
        localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistBD));
    }

    registrarAuditoria(estadoApp.usuarioActual.usuario, `Creó usuario ${login} (${nombre}) con rol ${rol}`);
    mostrarToast(`Usuario ${nombre} creado como ${rol.toUpperCase()}.`, 'exito');
    cargarModulo('usuarios');
}

function cambiarRolUsuarioAdmin(index, nuevoRol) {
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const target = usuariosBD[index];
    if (!target) return;

    if (estadoApp.usuarioActual && target.usuario === estadoApp.usuarioActual.usuario) {
        mostrarToast('No puedes cambiar el rol de tu propia sesión activa.', 'advertencia');
        cargarModulo('usuarios');
        return;
    }

    const rolAnterior = target.rol;
    if (rolAnterior === nuevoRol) return;

    target.rol = nuevoRol;
    localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));

    // Si pasa a estudiante, asegurar inscripción en materias activas y registros base
    if (nuevoRol === 'estudiante') {
        const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
        const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
        const asistBD = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');

        materiasBD.forEach(m => {
            if (!m.estudiantes.includes(target.usuario)) {
                m.estudiantes.push(target.usuario);
            }
            if (!notasBD.some(n => n.materiaCodigo === m.codigo && n.estudianteUsuario === target.usuario)) {
                notasBD.push({ materiaCodigo: m.codigo, estudianteUsuario: target.usuario, c1: 0, c2: 0, c3: 0 });
            }
            if (!asistBD.some(a => a.materiaCodigo === m.codigo && a.estudianteUsuario === target.usuario)) {
                asistBD.push({ materiaCodigo: m.codigo, estudianteUsuario: target.usuario, asistencias: 0, inasistencias: 0 });
            }
        });

        localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
        localStorage.setItem('edusync_notas', JSON.stringify(notasBD));
        localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistBD));
    }

    registrarAuditoria(estadoApp.usuarioActual.usuario, `Cambió rol de ${target.usuario} de ${rolAnterior} a ${nuevoRol}`);
    mostrarToast(`Rol de ${target.nombre} actualizado a ${nuevoRol.toUpperCase()}.`, 'exito');
    cargarModulo('usuarios');
}

function eliminarUsuarioAdmin(index) {
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const eliminado = usuariosBD[index];
    if (!eliminado) return;

    if (eliminado.rol === 'admin') {
        const adminsRestantes = usuariosBD.filter((u, i) => i !== index && u.rol === 'admin').length;
        if (adminsRestantes === 0) {
            mostrarToast('Debe quedar al menos un administrador en el sistema.', 'advertencia');
            return;
        }
    }

    usuariosBD.splice(index, 1);
    localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));

    // Limpiar de materias, notas y asistencias
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]').map(m => ({
        ...m,
        estudiantes: (m.estudiantes || []).filter(id => id !== eliminado.usuario)
    }));
    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]').filter(n => n.estudianteUsuario !== eliminado.usuario);
    const asistBD = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]').filter(a => a.estudianteUsuario !== eliminado.usuario);

    localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
    localStorage.setItem('edusync_notas', JSON.stringify(notasBD));
    localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistBD));

    registrarAuditoria(estadoApp.usuarioActual.usuario, `Eliminó al usuario ${eliminado.usuario} (${eliminado.nombre})`);
    mostrarToast(`Usuario ${eliminado.nombre} eliminado.`, 'exito');
    cargarModulo('usuarios');
}

function agregarMateriaAdmin() {
    const cod = document.getElementById('nueva-mat-cod').value.trim().toUpperCase();
    const nombre = document.getElementById('nueva-mat-nombre').value.trim();
    const sec = document.getElementById('nueva-mat-sec').value.trim().toUpperCase();
    const docenteUsuario = document.getElementById('nueva-mat-docente').value;

    if (!cod || !nombre || !sec) {
        mostrarToast('Completa código, nombre y sección.', 'advertencia');
        return;
    }

    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    const docenteObj = usuariosBD.find(u => u.usuario === docenteUsuario);
    const estudiantesIniciales = usuariosBD.filter(u => u.rol === 'estudiante').map(e => e.usuario);

    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    if (materiasBD.some(m => m.codigo === cod)) {
        mostrarToast('Ya existe una asignatura con ese código.', 'advertencia');
        return;
    }

    materiasBD.push({
        codigo: cod,
        nombre,
        seccion: sec,
        docenteUsuario,
        docenteNombre: docenteObj ? docenteObj.nombre : docenteUsuario,
        clasesTotales: 24,
        estudiantes: estudiantesIniciales
    });

    localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
    registrarAuditoria(estadoApp.usuarioActual.usuario, `Registró asignatura ${cod} (${nombre})`);
    mostrarToast('Asignatura registrada con éxito.', 'exito');
    cargarModulo('gestion-trimestres');
}