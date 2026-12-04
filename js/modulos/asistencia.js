// Módulo de Asistencia con QR real y cámara bajo demanda para Estudiante

let lectorQRInstancia = null;
let camaraQRActiva = false;

async function detenerCamaraQR() {
    if (lectorQRInstancia && camaraQRActiva) {
        try {
            await lectorQRInstancia.stop();
            lectorQRInstancia.clear();
        } catch (e) {
            // Ignorar si ya estaba detenido
        }
    }
    lectorQRInstancia = null;
    camaraQRActiva = false;
}

function renderizarModuloAsistencia(contenedor, rol) {
    // Asegurar que la cámara no quede encendida al cambiar de vista
    detenerCamaraQR();

    const user = estadoApp.usuarioActual;
    const materiasBD = JSON.parse(localStorage.getItem('edusync_materias') || '[]');
    const asistResumen = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');
    const usuariosBD = JSON.parse(localStorage.getItem('edusync_usuarios') || '[]');

    if (rol === 'docente') {
        const misMaterias = materiasBD.filter(m => m.docenteUsuario === user.usuario);
        if (misMaterias.length === 0) {
            contenedor.innerHTML = `<div class="card-feature"><h3>📲 Asistencia QR</h3><p>No tienes materias asignadas.</p></div>`;
            return;
        }

        const codActiva = estadoApp.materiaAsistActiva && misMaterias.some(m => m.codigo === estadoApp.materiaAsistActiva)
            ? estadoApp.materiaAsistActiva
            : misMaterias[0].codigo;
        estadoApp.materiaAsistActiva = codActiva;
        const materiaActual = misMaterias.find(m => m.codigo === codActiva);

        const opcionesSelect = misMaterias.map(m =>
            `<option value="${m.codigo}" ${m.codigo === codActiva ? 'selected' : ''}>${m.codigo} - ${m.nombre} (Sec. ${m.seccion})</option>`
        ).join('');

        const filasAlumnos = materiaActual.estudiantes.map(ced => {
            const est = usuariosBD.find(u => u.usuario === ced);
            const nombreEst = est ? est.nombre : ced;
            const reg = asistResumen.find(a => a.materiaCodigo === materiaActual.codigo && a.estudianteUsuario === ced) || { asistencias: 0, inasistencias: 0 };
            const porcInasist = materiaActual.clasesTotales > 0 ? Math.round((reg.inasistencias / materiaActual.clasesTotales) * 100) : 0;

            return `
                <tr style="border-bottom: 1px solid var(--borde);">
                    <td style="padding: 0.65rem;"><strong>${nombreEst}</strong><br><span style="font-size: 0.8rem; color: var(--texto-suave);">${ced}</span></td>
                    <td style="padding: 0.65rem; text-align: center;">${reg.asistencias} / ${materiaActual.clasesTotales}</td>
                    <td style="padding: 0.65rem; text-align: center; color: ${porcInasist >= 15 ? 'var(--peligro)' : 'var(--texto)'}; font-weight: 600;">${reg.inasistencias} (${porcInasist}%)</td>
                    <td style="padding: 0.65rem; text-align: right;">
                        <button class="btn-primario" style="padding: 0.35rem 0.65rem; font-size: 0.8rem;" onclick="registrarAsistenciaManualDocente('${materiaActual.codigo}', '${ced}', 'presente')">+ Asistió</button>
                        <button class="btn-secundario" style="padding: 0.35rem 0.65rem; font-size: 0.8rem; border-color: var(--peligro); color: var(--peligro);" onclick="registrarAsistenciaManualDocente('${materiaActual.codigo}', '${ced}', 'falta')">+ Falta</button>
                    </td>
                </tr>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 820px; margin: 0 auto;">
                <h3>📲 Generador QR y Control de Asistencia</h3>
                <p>Selecciona tu asignatura para proyectar el código QR o registrar asistencia de tus alumnos.</p>

                <div style="margin: 1rem 0;">
                    <label style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 0.4rem;">Asignatura:</label>
                    <select onchange="cambiarMateriaAsist(this.value)" style="padding: 0.55rem 0.75rem; border: 1px solid var(--borde); border-radius: 8px; min-width: 280px; background: var(--blanco);">
                        ${opcionesSelect}
                    </select>
                </div>

                <div id="qr-box" style="background: var(--fondo); padding: 1.5rem; border-radius: 12px; margin: 1rem 0; border: 2px dashed var(--primario-borde); text-align: center;">
                    <div id="qr-canvas-contenedor" style="display: flex; justify-content: center; margin-bottom: 0.75rem;"></div>
                    <strong id="codigo-qr-texto" style="font-size: 0.95rem; color: var(--primario); word-break: break-all;"></strong>
                    <p style="font-size: 0.82rem; color: var(--texto-suave); margin-top: 0.35rem;">Sesión activa para ${materiaActual.nombre}</p>
                    <div style="display: flex; gap: 0.75rem; justify-content: center; margin-top: 1rem; flex-wrap: wrap;">
                        <button class="btn-primario" onclick="generarNuevoQR('${materiaActual.codigo}', '${materiaActual.seccion}')">Regenerar QR</button>
                        <button class="btn-secundario" onclick="alternarModoOfflineDocente(this)">Modo Offline: Desactivado</button>
                    </div>
                </div>

                <h4 style="margin: 1.25rem 0 0.5rem;">Alumnos de ${materiaActual.nombre}</h4>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave);">
                                <th style="padding: 0.65rem;">Estudiante</th>
                                <th style="padding: 0.65rem; text-align: center;">Asistencias</th>
                                <th style="padding: 0.65rem; text-align: center;">Inasistencias</th>
                                <th style="padding: 0.65rem; text-align: right;">Marcar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filasAlumnos}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        generarNuevoQR(materiaActual.codigo, materiaActual.seccion, true);
    } else if (rol === 'estudiante') {
        const misMaterias = materiasBD.filter(m => m.estudiantes.includes(user.usuario));
        const opcionesEst = misMaterias.map(m =>
            `<option value="${m.codigo}">${m.codigo} - ${m.nombre} (Sec. ${m.seccion})</option>`
        ).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 540px; margin: 0 auto; text-align: center;">
                <h3>📷 Asistencia por Código QR</h3>
                <p>Selecciona la materia y presiona <strong>Escanear QR</strong> para activar la cámara.</p>

                <div style="margin: 1rem 0; text-align: left;">
                    <label for="select-materia-qr-est" style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 0.4rem;">Materia inscrita:</label>
                    <select id="select-materia-qr-est" onchange="onCambioMateriaEstudianteQR()" style="width: 100%; padding: 0.6rem; border: 1px solid var(--borde); border-radius: 8px; background: var(--blanco);">
                        ${opcionesEst || '<option value="">Sin materias asignadas</option>'}
                    </select>
                </div>

                <div style="display: flex; gap: 0.65rem; flex-wrap: wrap; margin-top: 1rem;">
                    <button id="btn-iniciar-qr" class="btn-primario" style="flex: 1; min-width: 170px;" onclick="iniciarEscaneoQRReal()">📷 Escanear QR</button>
                    <button id="btn-detener-qr" class="btn-secundario" style="display: none;" onclick="detenerCamaraQRUI()">Detener cámara</button>
                    <button class="btn-secundario" onclick="simularEscaneoQR()">Simular escaneo</button>
                </div>

                <div id="zona-camara-qr" style="display: none; margin-top: 1.25rem; background: #1c1917; padding: 0.75rem; border-radius: 12px;">
                    <div id="lector-qr-camara" style="width: 100%; border-radius: 8px; overflow: hidden;"></div>
                </div>

                <div id="resultado-asistencia" style="margin-top: 1rem; font-weight: 600; font-size: 0.92rem;"></div>
            </div>
        `;
    } else {
        const filasAdmin = asistResumen.map(a => {
            const mat = materiasBD.find(m => m.codigo === a.materiaCodigo);
            const est = usuariosBD.find(u => u.usuario === a.estudianteUsuario);
            const totalClases = mat ? mat.clasesTotales : 24;
            const porc = Math.round((a.inasistencias / totalClases) * 100);
            return `
                <tr style="border-bottom: 1px solid var(--borde); font-size: 0.88rem;">
                    <td style="padding: 0.6rem;">${est ? est.nombre : a.estudianteUsuario}</td>
                    <td style="padding: 0.6rem;">${mat ? mat.nombre : a.materiaCodigo}</td>
                    <td style="padding: 0.6rem; text-align: center;">${a.asistencias}</td>
                    <td style="padding: 0.6rem; text-align: center; color: ${porc >= 15 ? 'var(--peligro)' : 'var(--texto)'}; font-weight: 600;">${a.inasistencias} (${porc}%)</td>
                </tr>
            `;
        }).join('');

        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 860px; margin: 0 auto;">
                <h3>📊 Control Global de Asistencia e Inasistencias</h3>
                <p style="margin-bottom: 1rem;">Seguimiento acumulado de asistencia por asignatura y estudiante.</p>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 2px solid var(--borde); color: var(--texto-suave); font-size: 0.85rem;">
                                <th style="padding: 0.6rem;">Estudiante</th>
                                <th style="padding: 0.6rem;">Asignatura</th>
                                <th style="padding: 0.6rem; text-align: center;">Asistencias</th>
                                <th style="padding: 0.6rem; text-align: center;">Inasistencias (%)</th>
                            </tr>
                        </thead>
                        <tbody>${filasAdmin}</tbody>
                    </table>
                </div>
            </div>
        `;
    }
}

function cambiarMateriaAsist(codigo) {
    estadoApp.materiaAsistActiva = codigo;
    cargarModulo('asistencia-qr');
}

function generarNuevoQR(codigo, seccion, silencioso = false) {
    const token = Math.floor(1000 + Math.random() * 9000);
    const fecha = new Date().toISOString().slice(0, 10);
    const payloadQR = `EDUSYNC|${codigo}|${seccion}|${fecha}|${token}`;

    const textoEl = document.getElementById('codigo-qr-texto');
    const contEl = document.getElementById('qr-canvas-contenedor');
    if (textoEl) textoEl.textContent = payloadQR;

    if (contEl) {
        contEl.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            new QRCode(contEl, {
                text: payloadQR,
                width: 168,
                height: 168
            });
        } else {
            contEl.innerHTML = `<span style="font-size: 0.85rem; color: var(--texto-suave);">Librería QR no cargada</span>`;
        }
    }

    localStorage.setItem('edusync_qr_activo', JSON.stringify({ payload: payloadQR, codigo, seccion, fecha }));
    if (!silencioso) {
        mostrarToast('Nuevo código QR generado para la sesión.', 'exito');
    }
}

function onCambioMateriaEstudianteQR() {
    const res = document.getElementById('resultado-asistencia');
    if (res) res.textContent = '';
}

async function detenerCamaraQRUI() {
    await detenerCamaraQR();
    const zona = document.getElementById('zona-camara-qr');
    const btnDetener = document.getElementById('btn-detener-qr');
    if (zona) zona.style.display = 'none';
    if (btnDetener) btnDetener.style.display = 'none';
}

async function iniciarEscaneoQRReal() {
    const selectMat = document.getElementById('select-materia-qr-est');
    if (!selectMat || !selectMat.value) {
        mostrarToast('Selecciona primero una materia inscrita.', 'advertencia');
        return;
    }

    if (typeof Html5Qrcode === 'undefined') {
        mostrarToast('No se cargó el lector de cámara; usa "Simular escaneo".', 'advertencia');
        return;
    }

    await detenerCamaraQR();

    const zona = document.getElementById('zona-camara-qr');
    const btnDetener = document.getElementById('btn-detener-qr');
    const resEl = document.getElementById('resultado-asistencia');
    if (zona) zona.style.display = 'block';
    if (btnDetener) btnDetener.style.display = 'inline-block';
    if (resEl) {
        resEl.style.color = 'var(--texto-suave)';
        resEl.textContent = 'Apunta la cámara al código QR de la clase...';
    }

    try {
        lectorQRInstancia = new Html5Qrcode('lector-qr-camara');
        await lectorQRInstancia.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 200, height: 200 } },
            async (textoLeido) => {
                await detenerCamaraQRUI();
                procesarLecturaQR(textoLeido, selectMat.value);
            },
            () => {}
        );
        camaraQRActiva = true;
    } catch (err) {
        await detenerCamaraQRUI();
        mostrarToast('No se pudo abrir la cámara (revisa permisos o usa "Simular escaneo").', 'advertencia');
        if (resEl) {
            resEl.style.color = 'var(--advertencia)';
            resEl.textContent = 'Cámara no disponible o permiso denegado.';
        }
    }
}

function procesarLecturaQR(textoLeido, materiaSeleccionada) {
    const resEl = document.getElementById('resultado-asistencia');
    const partes = String(textoLeido || '').trim().split('|');

    // Formato esperado: EDUSYNC|CODIGO|SECCION|FECHA|TOKEN
    if (partes[0] !== 'EDUSYNC' || !partes[1]) {
        mostrarToast('El QR escaneado no corresponde a EduSync.', 'error');
        if (resEl) {
            resEl.style.color = 'var(--peligro)';
            resEl.textContent = `❌ QR no válido (${textoLeido}).`;
        }
        return;
    }

    const codigoQR = partes[1];
    if (codigoQR !== materiaSeleccionada) {
        mostrarToast(`El QR pertenece a ${codigoQR}, no a ${materiaSeleccionada}.`, 'advertencia');
        if (resEl) {
            resEl.style.color = 'var(--advertencia)';
            resEl.textContent = `⚠️ QR de ${codigoQR}; cambia la materia seleccionada si corresponde.`;
        }
        return;
    }

    registrarAsistenciaEstudianteEnStorage(materiaSeleccionada, textoLeido);
}

function simularEscaneoQR() {
    const selectMat = document.getElementById('select-materia-qr-est');
    if (!selectMat || !selectMat.value) {
        mostrarToast('No tienes una materia seleccionada.', 'advertencia');
        return;
    }
    const qrActivo = JSON.parse(localStorage.getItem('edusync_qr_activo') || 'null');
    const payload = qrActivo && qrActivo.codigo === selectMat.value
        ? qrActivo.payload
        : `EDUSYNC|${selectMat.value}|D-1|${new Date().toISOString().slice(0, 10)}|SIM`;

    registrarAsistenciaEstudianteEnStorage(selectMat.value, payload);
}

function registrarAsistenciaEstudianteEnStorage(materiaCodigo, payloadQR) {
    const contenedorResultado = document.getElementById('resultado-asistencia');
    const estUsuario = estadoApp.usuarioActual.usuario;
    const enLinea = navigator.onLine;

    const historial = JSON.parse(localStorage.getItem('edusync_asistencias') || '[]');
    historial.push({
        fecha: new Date().toLocaleString(),
        materiaCodigo,
        estudianteUsuario: estUsuario,
        qr: payloadQR,
        sincronizado: enLinea
    });
    localStorage.setItem('edusync_asistencias', JSON.stringify(historial));

    const asistResumen = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');
    let reg = asistResumen.find(a => a.materiaCodigo === materiaCodigo && a.estudianteUsuario === estUsuario);
    if (!reg) {
        reg = { materiaCodigo, estudianteUsuario: estUsuario, asistencias: 0, inasistencias: 0 };
        asistResumen.push(reg);
    }
    reg.asistencias += 1;
    localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistResumen));

    if (contenedorResultado) {
        if (enLinea) {
            contenedorResultado.style.color = 'var(--exito)';
            contenedorResultado.textContent = `✅ Asistencia registrada en ${materiaCodigo} (Total: ${reg.asistencias}).`;
        } else {
            contenedorResultado.style.color = 'var(--advertencia)';
            contenedorResultado.textContent = `⚠️ Sin conexión: asistencia guardada localmente en ${materiaCodigo}.`;
        }
    }
    mostrarToast(`Asistencia sumada en ${materiaCodigo}.`, 'exito');
}

function registrarAsistenciaManualDocente(materiaCodigo, estudianteUsuario, tipo) {
    const asistResumen = JSON.parse(localStorage.getItem('edusync_asistencias_resumen') || '[]');
    let reg = asistResumen.find(a => a.materiaCodigo === materiaCodigo && a.estudianteUsuario === estudianteUsuario);
    if (!reg) {
        reg = { materiaCodigo, estudianteUsuario, asistencias: 0, inasistencias: 0 };
        asistResumen.push(reg);
    }

    if (tipo === 'presente') {
        reg.asistencias += 1;
        mostrarToast('Asistencia registrada.', 'exito');
    } else {
        reg.inasistencias += 1;
        mostrarToast('Inasistencia registrada.', 'advertencia');
    }

    localStorage.setItem('edusync_asistencias_resumen', JSON.stringify(asistResumen));
    cargarModulo('asistencia-qr');
}

function alternarModoOfflineDocente(btn) {
    if (btn.textContent.includes('Desactivado')) {
        btn.textContent = 'Modo Offline: Activado';
        btn.style.background = 'var(--advertencia)';
        btn.style.color = '#fff';
        mostrarToast('Modo Offline activado para esta sesión.', 'advertencia');
    } else {
        btn.textContent = 'Modo Offline: Desactivado';
        btn.style.background = '';
        btn.style.color = '';
        mostrarToast('Modo Offline desactivado.', 'exito');
    }
}