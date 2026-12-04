// Módulo de Reportes, Analítica con Chart.js y Boletines conectado a localStorage

function renderizarModuloReportes(contenedor, rol, idModulo) {
    const user = estadoApp.usuarioActual;
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const notasBD = JSON.parse(localStorage.getItem('edusync_notas') || '[]');
    const asistResumen = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');

    if (rol === 'estudiante') {
        const misMaterias = materiasBD.filter(m => m.estudiantes.includes(user.usuario));

        const filasBoletin = misMaterias.map(m => {
            const nota = notasBD.find(n => n.materiaCodigo === m.codigo && n.estudianteUsuario === user.usuario) || { c1: 0, c2: 0, c3: 0 };
            const def = Math.round((nota.c1 * 0.3) + (nota.c2 * 0.3) + (nota.c3 * 0.4));
            const asist = asistResumen.find(a => a.materiaCodigo === m.codigo && a.estudianteUsuario === user.usuario) || { asistencias: 0, inasistencias: 0 };
            const porcInasist = m.clasesTotales > 0 ? Math.round((asist.inasistencias / m.clasesTotales) * 100) : 0;

            return `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.55rem;"><strong>${m.nombre}</strong> <span style="color: var(--texto-suave);">(${m.codigo} • ${m.docenteNombre})</span></td>
                    <td style="padding: 0.55rem; text-align: center; color: ${porcInasist >= 15 ? 'var(--peligro)' : 'inherit'};">${porcInasist}%</td>
                    <td style="padding: 0.55rem; text-align: right; font-weight: 700;">${def}/20</td>
                </tr>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 760px; margin: 0 auto;">
                <h3>📄 Boletín Oficial del Trimestre</h3>
                <p>Constancia académica generada con tus calificaciones y porcentaje de inasistencia actuales.</p>
                
                <div id="vista-previa-boletin" style="background: var(--blanco); border: 1px solid var(--borde); padding: 1.5rem; border-radius: 10px; margin: 1.5rem 0;">
                    <div style="display: flex; justify-content: space-between; border-bottom: 2px solid var(--primario); padding-bottom: 0.75rem; margin-bottom: 1rem;">
                        <div>
                            <strong style="color: var(--primario); font-size: 1.1rem;">EduSync | Constancia de Notas</strong>
                            <p style="font-size: 0.8rem; color: var(--texto-suave);">Trimestre Académico Activo</p>
                        </div>
                        <span style="font-size: 0.8rem; font-weight: 700; color: var(--exito);">✓ VERIFICADO</span>
                    </div>
                    
                    <p style="font-size: 0.9rem; margin-bottom: 1rem;"><strong>Estudiante:</strong> ${user.nombre} (${user.usuario})</p>
                    
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-bottom: 1rem;">
                        <thead>
                            <tr style="background: var(--fondo); border-bottom: 1px solid var(--borde);">
                                <th style="padding: 0.5rem; text-align: left;">Asignatura</th>
                                <th style="padding: 0.5rem; text-align: center;">Inasist.</th>
                                <th style="padding: 0.5rem; text-align: right;">Definitiva (0-20)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasBoletin || '<tr><td colspan="3" style="padding: 0.75rem;">Sin materias registradas.</td></tr>'}
                        </tbody>
                    </table>
                    <p style="font-size: 0.75rem; color: var(--texto-suave);">Código de validación: EDU-2026-${user.usuario}</p>
                </div>

                <button class="btn-primario btn-full" onclick="exportarBoletinPDF()">🖨️ Imprimir / Guardar como PDF</button>
            </div>
        `;
    } else if (rol === 'docente') {
        const misMaterias = materiasBD.filter(m => m.docenteUsuario === user.usuario);
        const codigosMias = misMaterias.map(m => m.codigo);

        // Promedios reales por corte en las materias del docente
        const notasMias = notasBD.filter(n => codigosMias.includes(n.materiaCodigo));
        const promC1 = notasMias.length ? Math.round(notasMias.reduce((s, n) => s + n.c1, 0) / notasMias.length) : 0;
        const promC2 = notasMias.length ? Math.round(notasMias.reduce((s, n) => s + n.c2, 0) / notasMias.length) : 0;
        const promC3 = notasMias.length ? Math.round(notasMias.reduce((s, n) => s + n.c3, 0) / notasMias.length) : 0;

        // Alertas reales >= 15% de inasistencias
        const alertasEncontradas = [];
        misMaterias.forEach(m => {
            m.estudiantes.forEach(ced => {
                const reg = asistResumen.find(a => a.materiaCodigo === m.codigo && a.estudianteUsuario === ced);
                const inasist = reg ? reg.inasistencias : 0;
                const porc = m.clasesTotales > 0 ? Math.round((inasist / m.clasesTotales) * 100) : 0;
                if (porc >= 15) {
                    const est = usuariosBD.find(u => u.usuario === ced);
                    alertasEncontradas.push({
                        nombre: est ? est.nombre : ced,
                        materia: m.nombre,
                        porc,
                        critico: porc >= 20
                    });
                }
            });
        });

        const htmlAlertas = alertasEncontradas.length > 0
            ? alertasEncontradas.map(al => `
                <div style="background: var(--peligro-suave); border-left: 4px solid var(--peligro); padding: 1rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
                    <div>
                        <strong style="color: var(--peligro);">${al.critico ? '🚨 Riesgo Crítico (≥20%)' : '⚠️ Alerta Temprana (≥15%)'}</strong>
                        <p style="font-size: 0.9rem; margin-top: 0.25rem;">${al.nombre} — <strong>${al.porc}% de inasistencias</strong> en ${al.materia}</p>
                    </div>
                    <button class="btn-secundario" style="border-color: var(--peligro); color: var(--peligro);" onclick="mostrarToast('Alerta enviada a ${al.nombre}.', 'exito')">Notificar</button>
                </div>
            `).join('')
            : `<div style="background: var(--exito-suave); border-left: 4px solid var(--exito); padding: 1rem; border-radius: 8px;">✅ Ningún alumno supera el 15% de inasistencias en tus materias.</div>`;

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 820px; margin: 0 auto;">
                <h3>⚠️ Alertas de Inasistencia y Rendimiento</h3>
                <p>Indicadores calculados en tiempo real para tus secciones asignadas.</p>
                
                <div style="margin: 1.5rem 0; background: var(--blanco); padding: 1rem; border-radius: 10px; border: 1px solid var(--borde);">
                    <canvas id="graficoDocente" height="120"></canvas>
                </div>

                <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.85rem;">
                    ${htmlAlertas}
                </div>
            </div>
        `;

        setTimeout(() => {
            const ctx = document.getElementById('graficoDocente');
            if (ctx) {
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Corte 1 (30%)', 'Corte 2 (30%)', 'Corte 3 (40%)'],
                        datasets: [{
                            label: 'Promedio de Secciones (0-20)',
                            data: [promC1, promC2, promC3],
                            backgroundColor: '#ea580c',
                            borderRadius: 6
                        }]
                    },
                    options: { responsive: true, scales: { y: { beginAtZero: true, max: 20 } } }
                });
            }
        }, 100);
    } else {
        // Admin: analítica institucional con datos reales de localStorage
        const totalEst = usuariosBD.filter(u => u.rol === 'estudiante').length;
        const porcInasistGlobal = asistResumen.length > 0
            ? Math.round(asistResumen.reduce((s, a) => s + Math.round((a.inasistencias / 24) * 100), 0) / asistResumen.length)
            : 0;

        let aprobados = 0, enRiesgoNota = 0, reprobados = 0;
        notasBD.forEach(n => {
            const def = Math.round(n.c1 * 0.3 + n.c2 * 0.3 + n.c3 * 0.4);
            if (def >= 14) aprobados++;
            else if (def >= 10) enRiesgoNota++;
            else reprobados++;
        });

        contenedor.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Estudiantes Activos</span>
                    <h2 style="color: var(--primario); font-size: 2rem; margin-top: 0.25rem;">${totalEst}</h2>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Inasistencia Promedio</span>
                    <h2 style="color: var(--advertencia); font-size: 2rem; margin-top: 0.25rem;">${porcInasistGlobal}%</h2>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Asignaturas Activas</span>
                    <h2 style="color: var(--exito); font-size: 2rem; margin-top: 0.25rem;">${materiasBD.length}</h2>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
                <div class="card-feature">
                    <h3 style="margin-bottom: 1rem;">📊 Estado de Calificaciones</h3>
                    <canvas id="graficoAdminTorta" height="180"></canvas>
                </div>
                <div class="card-feature">
                    <h3 style="margin-bottom: 1rem;">🗓️ Cierre de Trimestre y Actas</h3>
                    <p style="margin-bottom: 1rem; color: var(--texto-suave);">Bloqueo automático programado a las <strong>23:59</strong> de la fecha límite.</p>
                    <button class="btn-primario" onclick="simularCierreGlobal()">Ejecutar Cierre Global de Prueba</button>
                </div>
            </div>
        `;

        setTimeout(() => {
            const ctxTorta = document.getElementById('graficoAdminTorta');
            if (ctxTorta) {
                new Chart(ctxTorta, {
                    type: 'doughnut',
                    data: {
                        labels: ['Sobresaliente/Alto (14-20)', 'Aprobado Ajustado (10-13)', 'Reprobado (<10)'],
                        datasets: [{
                            data: [aprobados, enRiesgoNota, reprobados],
                            backgroundColor: ['#16a34a', '#f59e0b', '#dc2626']
                        }]
                    },
                    options: { responsive: true }
                });
            }
        }, 100);
    }
}

function simularCierreGlobal() {
    registrarAuditoria(estadoApp.usuarioActual.usuario, 'Ejecutó simulación de cierre global de actas (23:59)');
    mostrarToast('Simulación ejecutada: actas selladas y registradas en auditoría.', 'exito');
}

function exportarBoletinPDF() {
    window.print();
}