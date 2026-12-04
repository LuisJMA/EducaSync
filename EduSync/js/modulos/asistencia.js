// Módulo de Asistencia (QR + Offline-First) para EduSync

function renderizarModuloAsistencia(contenedor, rol) {
    if (rol === 'docente') {
        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 600px; margin: 0 auto; text-align: center;">
                <h3>📲 Generador de Código QR de Asistencia</h3>
                <p>Proyecta este código en el aula para que los estudiantes registren su asistencia en tiempo real.</p>
                
                <div id="qr-box" style="background: var(--fondo); padding: 2rem; border-radius: 12px; margin: 1.5rem 0; border: 2px dashed var(--primario-borde);">
                    <div style="font-size: 4rem; margin-bottom: 0.5rem;">📷</div>
                    <strong id="codigo-qr-texto" style="font-size: 1.2rem; color: var(--primario);">QR-CLASE-#3085-TRIMESTRE</strong>
                    <p style="font-size: 0.85rem; color: var(--texto-suave); margin-top: 0.5rem;">Expira en: <span id="timer-qr">60</span>s</p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="btn-primario" onclick="generarNuevoQR()">Regenerar QR</button>
                    <button class="btn-secundario" onclick="alternarModoOfflineDocente(this)">Modo Offline: Desactivado</button>
                </div>
            </div>
        `;
    } else if (rol === 'estudiante') {
        contenedor.innerHTML = `
            <div class="card-feature" style="max-width: 500px; margin: 0 auto; text-align: center;">
                <h3>📷 Escáner de Asistencia en Aula</h3>
                <p>Apunta con la cámara de tu dispositivo al código QR proyectado por el docente.</p>
                
                <div style="background: #1c1917; color: #fff; height: 220px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 1.5rem 0; position: relative;">
                    <div style="border: 2px dashed var(--primario); width: 140px; height: 140px; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                        <span style="font-size: 0.8rem; color: #a8a29e;">[ Visor de Cámara ]</span>
                    </div>
                </div>

                <button class="btn-primario btn-full" onclick="simularEscaneoQR()">Simular Escaneo Exitoso</button>
                
                <div id="resultado-asistencia" style="margin-top: 1rem; font-weight: 600; font-size: 0.95rem;"></div>
            </div>
        `;
    } else {
        contenedor.innerHTML = `
            <div class="card-feature">
                <h3>📊 Auditoría Global de Asistencia</h3>
                <p>Vista general del administrador para supervisar el cumplimiento de asistencia en todas las secciones activas.</p>
            </div>
        `;
    }
}

// Funciones de interacción del módulo
function generarNuevoQR() {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    document.getElementById('codigo-qr-texto').textContent = `QR-CLASE-#${randomCode}-TRIMESTRE`;
    alert('¡Nuevo código QR generado para la sesión!');
}

function simularEscaneoQR() {
    const contenedorResultado = document.getElementById('resultado-asistencia');
    const enLinea = navigator.onLine;

    const registro = {
        fecha: new Date().toLocaleString(),
        materia: 'Ingeniería de Software II',
        estado: 'Asistió'
    };

    // Guardar en localStorage (Soporte Offline-First)
    let historial = JSON.parse(localStorage.getItem('edusync_asistencias') || '[]');
    historial.push(registro);
    localStorage.setItem('edusync_asistencias', JSON.stringify(historial));

    if (enLinea) {
        contenedorResultado.style.color = 'var(--exito)';
        contenedorResultado.textContent = '✅ ¡Asistencia registrada y sincronizada con el servidor!';
    } else {
        contenedorResultado.style.color = 'var(--advertencia)';
        contenedorResultado.textContent = '⚠️ Sin conexión: Asistencia guardada localmente (Se sincronizará al reconectar).';
    }
}

function alternarModoOfflineDocente(btn) {
    if (btn.textContent.includes('Desactivado')) {
        btn.textContent = 'Modo Offline: Activado (Simulado)';
        btn.style.background = 'var(--advertencia)';
        btn.style.color = '#fff';
        alert('Modo Offline activado: Las asistencias se almacenarán localmente.');
    } else {
        btn.textContent = 'Modo Offline: Desactivado';
        btn.style.background = '';
        btn.style.color = '';
    }
}