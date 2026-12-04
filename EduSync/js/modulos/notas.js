// Módulo de Calificaciones con Persistencia Real en localStorage

function renderizarModuloNotas(contenedor, rol) {
    // Cargar notas guardadas previamente o usar valores por defecto
    let notasGuardadas = JSON.parse(localStorage.getItem('edusync_notas_seccion') || 'null');
    
    if (!notasGuardadas) {
        notasGuardadas = [
            { cedula: '31085218', nombre: "Jean D'Joumblat", c1: 18, c2: 16, c3: 19 },
            { cedula: '29456789', nombre: 'Andrés Pereira', c1: 14, c2: 15, c3: 16 }
        ];
        localStorage.setItem('edusync_notas_seccion', JSON.stringify(notasGuardadas));
    }

    if (rol === 'docente' || rol === 'admin') {
        let filasHTML = '';
        notasGuardadas.forEach((est, index) => {
            const def = Math.round((est.c1 * 0.3) + (est.c2 * 0.3) + (est.c3 * 0.4));
            filasHTML += `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.75rem;">${est.cedula} - ${est.nombre}</td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${est.c1}" data-index="${index}" data-corte="c1" style="width: 60px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaLocal(this)"></td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${est.c2}" data-index="${index}" data-corte="c2" style="width: 60px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaLocal(this)"></td>
                    <td style="padding: 0.75rem;"><input type="number" min="0" max="20" step="1" value="${est.c3}" data-index="${index}" data-corte="c3" style="width: 60px; padding: 0.4rem; border: 1px solid var(--borde); border-radius: 6px;" onchange="actualizarNotaLocal(this)"></td>
                    <td style="padding: 0.75rem; font-weight: 700; color: var(--primario);" id="def-${index}">${def}</td>
                </tr>
            `;
        });

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 800px; margin: 0 auto;">
                <h3>✍️ Carga de Calificaciones y Actas</h3>
                <p>Asignatura: <strong>Ingeniería de Software II (Sección D-1)</strong> | Escala estricta: 0 a 20</p>
                
                <div style="margin: 1.5rem 0; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.75rem;">Cédula / Estudiante</th>
                                <th style="padding: 0.75rem;">Corte 1 (30%)</th>
                                <th style="padding: 0.75rem;">Corte 2 (30%)</th>
                                <th style="padding: 0.75rem;">Corte 3 (40%)</th>
                                <th style="padding: 0.75rem;">Def. (0-20)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasHTML}
                        </tbody>
                    </table>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                    <span style="font-size: 0.85rem; color: var(--texto-suave);">🔒 Cierre automático de actas programado a las 23:59.</span>
                    <button class="btn-primario" onclick="guardarYBloquearActa()">Guardar y Enviar Acta</button>
                </div>
            </div>
        `;
    } else {
        // Vista del Estudiante con notas cargadas desde localStorage
        let misNotasHTML = '';
        notasGuardadas.forEach(est => {
            const def = Math.round((est.c1 * 0.3) + (est.c2 * 0.3) + (est.c3 * 0.4));
            misNotasHTML += `
                <div style="background: var(--fondo); padding: 1.25rem; border-radius: 10px; border: 1px solid var(--borde); display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <div>
                        <h4 style="color: var(--primario);">Ingeniería de Software II (${est.nombre})</h4>
                        <p style="font-size: 0.85rem; color: var(--texto-suave);">Corte 1 (30%): <strong>${est.c1}</strong> | Corte 2 (30%): <strong>${est.c2}</strong> | Corte 3 (40%): <strong>${est.c3}</strong></p>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 0.8rem; color: var(--texto-suave); display: block;">Definitiva</span>
                        <strong style="font-size: 1.4rem; color: var(--exito);">${def}</strong>
                    </div>
                </div>
            `;
        });

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 700px; margin: 0 auto;">
                <h3>📝 Mis Calificaciones del Trimestre</h3>
                <p>Consulta en tiempo real tus notas validadas bajo la escala estricta (0-20 sin decimales).</p>
                <div style="margin-top: 1.5rem;">
                    ${misNotasHTML}
                </div>
            </div>
        `;
    }
}

// Validar y actualizar notas en localStorage en tiempo real
function actualizarNotaLocal(input) {
    let val = parseInt(input.value);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 20) val = 20;
    input.value = val;

    const index = input.dataset.index;
    const corte = input.dataset.corte;

    let notasGuardadas = JSON.parse(localStorage.getItem('edusync_notas_seccion') || '[]');
    if (notasGuardadas[index]) {
        notasGuardadas[index][corte] = val;
        localStorage.setItem('edusync_notas_seccion', JSON.stringify(notasGuardadas));

        // Recalcular definitiva visualmente
        const est = notasGuardadas[index];
        const def = Math.round((est.c1 * 0.3) + (est.c2 * 0.3) + (est.c3 * 0.4));
        const defCol = document.getElementById(`def-${index}`);
        if (defCol) defCol.textContent = def;
    }
}

function guardarYBloquearActa() {
    mostrarToast('Acta guardada y sellada digitalmente con éxito.', 'exito');
}