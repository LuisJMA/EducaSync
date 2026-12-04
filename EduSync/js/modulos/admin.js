// Módulo Administrativo Avanzado para EduSync (CRUD de Usuarios, Materias y Auditoría)

function renderizarModuloAdmin(contenedor, idModulo) {
    // Inicializar datos si no existen en localStorage
    let usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    let materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    let auditoriaBD = JSON.parse(localStorage.getItem('edusync_auditoria') || '[{"fecha": "2026-12-03 14:00", "usuario": "admin@uru.edu", "accion": "Inicio de sesión de Administrador"}]');

    if (materiasBD.length === 0) {
        materiasBD = [
            { codigo: 'ISW-2026', nombre: 'Ingeniería de Software II', seccion: 'D-1', docente: 'Prof. Carlos Docente' },
            { codigo: 'RED-2026', nombre: 'Redes II', seccion: 'M-3', docente: 'Prof. Carlos Docente' }
        ];
        localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));
    }

    if (idModulo.includes('usuarios')) {
        // Vista CRUD de Usuarios
        let filasUsuarios = '';
        usuariosBD.forEach((u, index) => {
            filasUsuarios += `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.75rem;">${u.nombre}</td>
                    <td style="padding: 0.75rem;">${u.usuario}</td>
                    <td style="padding: 0.75rem;"><span style="background: var(--fondo); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600;">${u.rol.toUpperCase()}</span></td>
                    <td style="padding: 0.75rem; text-align: right;">
                        <button class="btn-secundario" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; border-color: var(--peligro); color: var(--peligro);" onclick="eliminarUsuarioAdmin(${index})">Eliminar</button>
                    </td>
                </tr>
            `;
        });

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 900px; margin: 0 auto;">
                <h3>👥 Gestión Avanzada de Usuarios</h3>
                <p>Administra los usuarios registrados en el sistema institucional EduSync.</p>
                
                <div style="margin: 1.5rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Nombre</th>
                                <th style="padding: 0.75rem;">Usuario / Cédula</th>
                                <th style="padding: 0.75rem;">Rol</th>
                                <th style="padding: 0.75rem; text-align: right;">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasUsuarios}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else if (idModulo.includes('gestion-trimestres') || idModulo.includes('secciones') || idModulo.includes('materias')) {
        // Vista Gestión de Asignaturas y Secciones
        let filasMaterias = '';
        materiasBD.forEach((m, index) => {
            filasMaterias += `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.75rem;">${m.codigo}</td>
                    <td style="padding: 0.75rem;">${m.nombre}</td>
                    <td style="padding: 0.75rem;">${m.seccion}</td>
                    <td style="padding: 0.75rem;">${m.docente}</td>
                </tr>
            `;
        });

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 900px; margin: 0 auto;">
                <h3>🗓️ Gestión de Asignaturas, Secciones y Trimestre</h3>
                <p>Configura la oferta académica activa y controla el cierre de actas (programado a las 23:59).</p>
                
                <div style="margin: 1.5rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Código</th>
                                <th style="padding: 0.75rem;">Asignatura</th>
                                <th style="padding: 0.75rem;">Sección</th>
                                <th style="padding: 0.75rem;">Docente Asignado</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasMaterias}
                        </tbody>
                    </table>
                </div>

                <div style="margin-top: 2rem; background: var(--fondo); padding: 1.5rem; border-radius: 10px; border: 1px solid var(--borde);">
                    <h4 style="color: var(--primario); margin-bottom: 0.5rem;">Agregar Nueva Asignatura</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1rem;">
                        <input type="text" id="nueva-mat-cod" placeholder="Código (ej. MAT-101)" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px;">
                        <input type="text" id="nueva-mat-nombre" placeholder="Nombre Asignatura" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px;">
                        <input type="text" id="nueva-mat-sec" placeholder="Sección (ej. D-2)" style="padding: 0.5rem; border: 1px solid var(--borde); border-radius: 6px;">
                        <button class="btn-primario" onclick="agregarMateriaAdmin()">Registrar Asignatura</button>
                    </div>
                </div>
            </div>
        `;
    } else {
        // Vista Bitácora de Auditoría y Dashboard Global
        let filasAuditoria = '';
        auditoriaBD.forEach(a => {
            filasAuditoria += `
                <tr style="border-bottom: 1px solid var(--borde); font-size: 0.85rem;">
                    <td style="padding: 0.5rem; color: var(--texto-suave);">${a.fecha}</td>
                    <td style="padding: 0.5rem; font-weight: 600;">${a.usuario}</td>
                    <td style="padding: 0.5rem;">${a.accion}</td>
                </tr>
            `;
        });

        contenedor.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Total Usuarios</span>
                    <h2 style="color: var(--primario); font-size: 2rem; margin-top: 0.25rem;">${usuariosBD.length}</h2>
                    <span style="font-size: 0.8rem; color: var(--exito);">● Registros en BD local</span>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Asignaturas Activas</span>
                    <h2 style="color: var(--texto); font-size: 2rem; margin-top: 0.25rem;">${materiasBD.length}</h2>
                    <span style="font-size: 0.8rem; color: var(--texto-suave);">Trimestre Regular</span>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Estado del Sistema</span>
                    <h2 style="color: var(--exito); font-size: 2rem; margin-top: 0.25rem;">Óptimo</h2>
                    <span style="font-size: 0.8rem; color: var(--texto-suave);">Cierre actas 23:59 ACTIVO</span>
                </div>
            </div>

            <div class="card-feature">
                <h3>🔒 Bitácora de Auditoría en Tiempo Real</h3>
                <p style="margin: 0.5rem 0 1rem; color: var(--texto-suave);">Registro inmutable de eventos del sistema y accesos institucionales.</p>
                <div style="max-height: 250px; overflow-y: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave); font-size: 0.85rem;">
                                <th style="padding: 0.5rem;">Fecha / Hora</th>
                                <th style="padding: 0.5rem;">Usuario</th>
                                <th style="padding: 0.5rem;">Acción Registrada</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasAuditoria}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
}

function eliminarUsuarioAdmin(index) {
    let usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');
    if (usuariosBD[index]) {
        const eliminado = usuariosBD.splice(index, 1);
        localStorage.setItem('edusync_usuarios', JSON.stringify(usuariosBD));
        mostrarToast(`Usuario ${eliminado[0].nombre} eliminado.`, 'exito');
        cargarModulo('usuarios');
    }
}

function agregarMateriaAdmin() {
    const cod = document.getElementById('nueva-mat-cod').value.trim();
    const nombre = document.getElementById('nueva-mat-nombre').value.trim();
    const sec = document.getElementById('nueva-mat-sec').value.trim();

    if (!cod || !nombre || !sec) {
        mostrarToast('Por favor completa todos los campos de la asignatura.', 'advertencia');
        return;
    }

    let materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    materiasBD.push({ codigo: cod, nombre: nombre, seccion: sec, docente: estadoApp.usuarioActual.nombre });
    localStorage.setItem('edusync_materias', JSON.stringify(materiasBD));

    mostrarToast('¡Asignatura registrada con éxito!', 'exito');
    cargarModulo('gestion-trimestres');
}