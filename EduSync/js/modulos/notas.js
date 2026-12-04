// Módulo de Calificaciones conectado a edusync_materias y edusync_notas

function calcularDefinitiva020(n) {
    return Math.round((Number(n.c1 || 0) * 0.3) + (Number(n.c2 || 0) * 0.3) + (Number(n.c3 || 0) * 0.4));
}

function renderizarModuloNotas(contenedor, rol) {
    const user = estadoApp.usuarioActual;
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');

    if (rol === 'docente' || rol === 'admin') {
        const materiasDisponibles = rol === 'admin'
            ? materiasBD
            : materiasBD.filter(m => m.docenteUsuario === user.usuario);

        if (materiasDisponibles.length === 0) {
            contenedor.innerHTML = `<div class="card-feature"><h3>✍️ Carga de Calificaciones</h3><p>No tienes asignaturas activas asignadas.</p></div>`;
            return;
        }

        const codigoSeleccionado = estadoApp.materiaNotasActiva && materiasDisponibles.some(m => m.codigo === estadoApp.materiaNotasActiva)
            ? estadoApp.materiaNotasActiva
            : materiasDisponibles[0].codigo;
        estadoApp.materiaNotasActiva = codigoSeleccionado;

        const materiaActual = materiasDisponibles.find(m => m.codigo === codigoSeleccionado);
        const alumnosMateria = materiaActual.estudiantes.map(ced => {
            const est = usuariosBD.find(u => u.usuario === ced);
            let regNota = notasBD.find(n => n.materiaCodigo === materiaActual.codigo && n.estudianteUsuario === ced);
            if (!regNota) {
                regNota = { materiaCodigo: materiaActual.codigo, estudianteUsuario: ced, c1: 0, c2: 0, c3: 0 };
                notasBD.push(regNota);
            }
            return {
                usuario: ced,
                nombre: est ? est.nombre : ced,
                nota: regNota
            };
        });
        localStorage.setItem('edusync_notas', JSON.stringify(notasBD));

        const opcionesSelect = materiasDisponibles.map(m =>
            `<option value="${m.codigo}" ${m.codigo === codigoSeleccionado ? 'selected' : ''}>${m.codigo} - ${m.nombre} (Sec. ${m.seccion})</option>`
        ).join('');

        const filasHTML = alumnosMateria.map(item => {
            const def = calcularDefinitiva020(item.nota);
            return `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.75rem;"><strong>${item.nombre}</strong><br><span style="font-size: 0.8rem; color: var(--texto-suave);">${item.usuario}</span></td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${item.nota.c1}" data-materia="${materiaActual.codigo}" data-alumno="${item.usuario}" data-corte="c1" style="width: 64px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaReal(this)"></td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${item.nota.c2}" data-materia="${materiaActual.codigo}" data-alumno="${item.usuario}" data-corte="c2" style="width: 64px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaReal(this)"></td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${item.nota.c3}" data-materia="${materiaActual.codigo}" data-alumno="${item.usuario}" data-corte="c3" style="width: 64px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaReal(this)"></td>
                    <td style="padding: 0.75rem; font-weight: 700; color: ${def >= 10 ? 'var(--primario)' : 'var(--peligro)'};" id="def-${materiaActual.codigo}-${item.usuario}">${def}</td>
                </tr>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 860px; margin: 0 auto;">
                <h3>✍️ Carga de Calificaciones y Actas</h3>
                <p>Selecciona la asignatura para gestionar las notas de sus alumnos inscritos (escala 0–20 enteros).</p>

                <div style="margin: 1rem 0;">
                    <label style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 0.4rem;">Asignatura:</label>
                    <select onchange="cambiarMateriaNotas(this.value)" style="padding: 0.55rem 0.75rem; border: 1px solid var(--borde); border-radius: 8px; min-width: 280px; background: var(--blanco);">
                        ${opcionesSelect}
                    </select>
                </div>
                
                <div style="margin: 1.25rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Estudiante</th>
                                <th style="padding: 0.75rem;">Corte 1 (30%)</th>
                                <th style="padding: 0.75rem;">Corte 2 (30%)</th>
                                <th style="padding: 0.75rem;">Corte 3 (40%)</th>
                                <th style="padding: 0.75rem;">Def. (0-20)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasHTML || '<tr><td colspan="5" style="padding: 1rem;">No hay estudiantes inscritos en esta materia.</td></tr>'}
                        </tbody>
                    </table>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">🔒 Cierre automático de actas programado a las 23:59.</span>
                    <button class="btn-primario" onclick="guardarYBloquearActa('${materiaActual.codigo}')">Guardar y Enviar Acta</button>
                </div>
            </div>
        `;
    } else {
        // Vista exclusiva del estudiante con sus materias y notas
        const misMaterias = materiasBD.filter(m => m.estudiantes.includes(user.usuario));

        const misNotasHTML = misMaterias.map(m => {
            const estNota = notasBD.find(n => n.materiaCodigo === m.codigo && n.estudianteUsuario === user.usuario) || { c1: 0, c2: 0, c3: 0 };
            const def = calcularDefinitiva020(estNota);
            return `
                <div style="background: var(--fondo); padding: 1.25rem; border-radius: 10px; border: 1px solid var(--borde); display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">
                    <div>
                        <h4 style="color: var(--primario);">${m.nombre} (${m.codigo} • Sec. ${m.seccion})</h4>
                        <p style="font-size: 0.82rem; color: var(--texto-suave); margin: 0.2rem 0;">Docente: <strong>${m.docenteNombre}</strong></p>
                        <p style="font-size: 0.85rem; color: var(--texto-suave);">Corte 1 (30%): <strong>${estNota.c1}</strong> | Corte 2 (30%): <strong>${estNota.c2}</strong> | Corte 3 (40%): <strong>${estNota.c3}</strong></p>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 0.8rem; color: var(--texto-suave); display: block;">Definitiva</span>
                        <strong style="font-size: 1.45rem; color: ${def >= 10 ? 'var(--exito)' : 'var(--peligro)'};">${def}/20</strong>
                    </div>
                </div>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 760px; margin: 0 auto;">
                <h3>📝 Mis Calificaciones del Trimestre</h3>
                <p>Consulta tus calificaciones en escala estricta de 0 a 20 enteros.</p>
                <div style="margin-top: 1.5rem;">
                    ${misNotasHTML || '<p>No tienes calificaciones registradas aún.</p>'}
                </div>
            </div>
        `;
    }
}

function cambiarMateriaNotas(codigo) {
    estadoApp.materiaNotasActiva = codigo;
    cargarModulo('cargar-notas');
}

function actualizarNotaReal(input) {
    let val = parseInt(input.value, 10);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 20) val = 20;
    input.value = val;

    const materiaCodigo = input.dataset.materia;
    const alumnoUsuario = input.dataset.alumno;
    const corte = input.dataset.corte;

    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
    let registro = notasBD.find(n => n.materiaCodigo === materiaCodigo && n.estudianteUsuario === alumnoUsuario);

    if (!registro) {
        registro = { materiaCodigo, estudianteUsuario: alumnoUsuario, c1: 0, c2: 0, c3: 0 };
        notasBD.push(registro);
    }

    registro[corte] = val;
    localStorage.setItem('edusync_notas', JSON.stringify(notasBD));

    const def = calcularDefinitiva020(registro);
    const celdaDef = document.getElementById(`def-${materiaCodigo}-${alumnoUsuario}`);
    if (celdaDef) {
        celdaDef.textContent = def;
        celdaDef.style.color = def >= 10 ? 'var(--primario)' : 'var(--peligro)';
    }
}

function guardarYBloquearActa(codigoMateria) {
    registrarAuditoria(estadoApp.usuarioActual.usuario, `Acta de notas guardada para ${codigoMateria}`);
    mostrarToast(`Acta de ${codigoMateria} guardada y registrada en auditoría.`, 'exito');
}