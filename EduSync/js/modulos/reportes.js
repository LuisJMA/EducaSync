// Módulo de Reportes, Analítica Visual con Chart.js y Boletines PDF para EduSync

function renderizarModuloReportes(contenedor, rol, idModulo) {
    if (rol === 'estudiante') {
        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 700px; margin: 0 auto;">
                <h3>📄 Boletín Oficial del Trimestre</h3>
                <p>Genera y descarga tu constancia académica validada con firma digital y código QR de verificación.</p>
                
                <div id="vista-previa-boletin" style="background: var(--blanco); border: 1px solid var(--borde); padding: 1.5rem; border-radius: 10px; margin: 1.5rem 0;">
                    <div style="display: flex; justify-content: space-between; border-bottom: 2px solid var(--primario); padding-bottom: 0.75rem; margin-bottom: 1rem;">
                        <div>
                            <strong style="color: var(--primario); font-size: 1.1rem;">EduSync | Constancia de Notas</strong>
                            <p style="font-size: 0.8rem; color: var(--texto-suave);">Trimestre Académico Activo</p>
                        </div>
                        <span style="font-size: 0.8rem; font-weight: 700; color: var(--exito);">✓ VERIFICADO</span>
                    </div>
                    
                    <p style="font-size: 0.9rem; margin-bottom: 1rem;"><strong>Estudiante:</strong> ${estadoApp.usuarioActual.nombre}</p>
                    
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-bottom: 1rem;">
                        <thead>
                            <tr style="background: var(--fondo); border-bottom: 1px solid var(--borde);">
                                <th style="padding: 0.5rem; text-align: left;">Asignatura</th>
                                <th style="padding: 0.5rem; text-align: center;">Inasist.</th>
                                <th style="padding: 0.5rem; text-align: right;">Definitiva (0-20)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr style="border-bottom: 1px solid var(--borde);">
                                <td style="padding: 0.5rem;">Ingeniería de Software II</td>
                                <td style="padding: 0.5rem; text-align: center;">4%</td>
                                <td style="padding: 0.5rem; text-align: right; font-weight: 700;">18</td>
                            </tr>
                            <tr>
                                <td style="padding: 0.5rem;">Redes II</td>
                                <td style="padding: 0.5rem; text-align: center;">8%</td>
                                <td style="padding: 0.5rem; text-align: right; font-weight: 700;">15</td>
                            </tr>
                        </tbody>
                    </table>
                    <p style="font-size: 0.75rem; color: var(--texto-suave);">Hash de verificación: #EDU-2026-8941-QR</p>
                </div>

                <button class="btn-primario btn-full" onclick="exportarBoletinPDF()">🖨️ Imprimir / Guardar como PDF</button>
            </div>
        `;
    } else if (rol === 'docente') {
        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 800px; margin: 0 auto;">
                <h3>⚠️ Alertas Tempranas de Riesgo Académico y Rendimiento</h3>
                <p>Monitoreo automático de inasistencias acumuladas y distribución de notas de la sección.</p>
                
                <div style="margin: 1.5rem 0; background: var(--blanco); padding: 1rem; border-radius: 10px; border: 1px solid var(--borde);">
                    <canvas id="graficoDocente" height="120"></canvas>
                </div>

                <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.85rem;">
                    <div style="background: var(--peligro-suave); border-left: 4px solid var(--peligro); padding: 1rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong style="color: var(--peligro);">🚨 Alerta Crítica (>20% Inasistencias)</strong>
                            <p style="font-size: 0.9rem; margin-top: 0.25rem;">Luis Gutiérrez — <strong>24% de faltas</strong> en Ingeniería de Software II</p>
                        </div>
                        <button class="btn-secundario" style="border-color: var(--peligro); color: var(--peligro);" onclick="mostrarToast('Notificación enviada al estudiante.', 'exito')">Notificar</button>
                    </div>
                </div>
            </div>
        `;
        
        // Renderizar gráfico de docente
        setTimeout(() => {
            const ctx = document.getElementById('graficoDocente');
            if (ctx) {
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Corte 1 (30%)', 'Corte 2 (30%)', 'Corte 3 (40%)'],
                        datasets: [{
                            label: 'Promedio de Sección (Escala 0-20)',
                            data: [16, 15, 17],
                            backgroundColor: '#ea580c',
                            borderRadius: 6
                        }]
                    },
                    options: { responsive: true, scales: { y: { beginAtZero: true, max: 20 } } }
                });
            }
        }, 100);

    } else {
        // Vista de Administrador con Analítica Visual y Gráficos
        contenedor.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Matrícula Activa</span>
                    <h2 style="color: var(--primario); font-size: 2rem; margin-top: 0.25rem;">3.200</h2>
                    <span style="font-size: 0.8rem; color: var(--exito);">● Concurrencia soportada</span>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Asistencia Promedio</span>
                    <h2 style="color: var(--texto); font-size: 2rem; margin-top: 0.25rem;">89%</h2>
                    <span style="font-size: 0.8rem; color: var(--texto-suave);">Sincronización QR activa</span>
                </div>
                <div class="card-feature">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">Riesgo Deserción (>20%)</span>
                    <h2 style="color: var(--peligro); font-size: 2rem; margin-top: 0.25rem;">42</h2>
                    <span style="font-size: 0.8rem; color: var(--peligro);">Requieren intervención</span>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
                <div class="card-feature">
                    <h3 style="margin-bottom: 1rem;">📊 Distribución de Aprobación</h3>
                    <canvas id="graficoAdminTorta" height="180"></canvas>
                </div>
                <div class="card-feature">
                    <h3 style="margin-bottom: 1rem;">📈 Concurrencia Trimestral</h3>
                    <canvas id="graficoAdminLinea" height="180"></canvas>
                </div>
            </div>

            <div class="card-feature">
                <h3>🗓️ Control de Cierre de Trimestre y Actas</h3>
                <p style="margin: 0.5rem 0 1rem; color: var(--texto-suave);">El motor de bloqueo automático está programado para ejecutarse a las <strong>23:59</strong> de la fecha límite.</p>
                <button class="btn-primario" onclick="mostrarToast('🔒 Simulación ejecutada: Todas las actas del trimestre han sido selladas.', 'exito')">Ejecutar Cierre Global de Prueba</button>
            </div>
        `;

        // Renderizar gráficos de administrador
        setTimeout(() => {
            const ctxTorta = document.getElementById('graficoAdminTorta');
            if (ctxTorta) {
                new Chart(ctxTorta, {
                    type: 'doughnut',
                    data: {
                        labels: ['Aprobados (10-20)', 'En Proceso (10-13)', 'Reprobados (<10)'],
                        datasets: [{
                            data: [78, 15, 7],
                            backgroundColor: ['#16a34a', '#f59e0b', '#dc2626']
                        }]
                    },
                    options: { responsive: true }
                });
            }

            const ctxLinea = document.getElementById('graficoAdminLinea');
            if (ctxLinea) {
                new Chart(ctxLinea, {
                    type: 'line',
                    data: {
                        labels: ['Semana 1', 'Semana 4', 'Semana 8', 'Semana 12'],
                        datasets: [{
                            label: 'Asistencia Global (%)',
                            data: [92, 88, 85, 89],
                            borderColor: '#ea580c',
                            backgroundColor: 'rgba(234, 88, 12, 0.1)',
                            fill: true,
                            tension: 0.3
                        }]
                    },
                    options: { responsive: true, scales: { y: { beginAtZero: false, min: 70, max: 100 } } }
                });
            }
        }, 100);
    }
}

function exportarBoletinPDF() {
    window.print();
}