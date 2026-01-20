let isGenerating = false;
let visualTimer = null;

function logDebug(msg) {
    const cons = document.getElementById('debug-console');
    if (cons) {
        cons.classList.remove('hidden');
        const line = document.createElement('div');
        line.textContent = `> ${msg}`;
        cons.appendChild(line);
        cons.scrollTop = cons.scrollHeight;
    }
    console.log('[Gen]', msg);

    if (msg.includes('Error') || msg.includes('Fallo')) {
        if (cons) cons.classList.remove('hidden');
    }
}

// Check on load
setTimeout(() => {
    logDebug('Generator v2.4 (Wait-First) Loaded');
    if (window.CURRENCIES) logDebug(`Currencies: ${Object.keys(window.CURRENCIES).length} found`);
    else logDebug('Warning: CURRENCIES not found on init');
}, 1000);

async function toggleGenerator() {
    const btn = document.getElementById('btn-toggle-generator');
    const statusText = document.getElementById('gen-status-text');
    const timerElem = document.getElementById('gen-timer');

    if (isGenerating) {
        // DETENER
        isGenerating = false;

        btn.classList.add('bg-slate-200', 'text-slate-500');
        btn.classList.remove('bg-emerald-500', 'text-white', 'animate-pulse');
        statusText.textContent = 'OFF';
        if (timerElem) timerElem.textContent = '';
        if (visualTimer) clearInterval(visualTimer);

        logDebug('Usuario detuvo generador');
        showToast('Generador Detenido', 'info');
    } else {
        // INICIAR
        isGenerating = true;

        btn.classList.remove('bg-slate-200', 'text-slate-500');
        btn.classList.add('bg-emerald-500', 'text-white', 'animate-pulse');
        statusText.textContent = 'ON';

        logDebug('Usuario inició generador (Espera Inicial activada)');
        showToast('Iniciando...', 'success');
        processLoop();
    }
}

async function processLoop() {
    if (!isGenerating) return;

    // 1. FASE DE TRABAJO (WAIT FIRST)
    const timerElem = document.getElementById('gen-timer');
    if (timerElem) timerElem.classList.remove('text-indigo-400');

    // Calcular Delay
    let valInterval = document.getElementById('gen-interval').value.toString().replace(',', '.');
    let minutes = parseFloat(valInterval);
    if (isNaN(minutes) || minutes <= 0) minutes = 1;

    let valCount = document.getElementById('gen-count').value;
    let totalCount = parseInt(valCount) || 1;

    let totalMs = minutes * 60 * 1000;

    // Intervalo Promedio
    const meanMs = Math.floor(totalMs / totalCount);

    // Factor de Aleatoriedad: entre 0.5x y 1.5x del promedio
    const randomFactor = (Math.random() * 1.0) + 0.5;

    // Mínimo 2 segundos
    const nextDelay = Math.max(Math.floor(meanMs * randomFactor), 2000);

    logDebug(`Próxima en ${(nextDelay / 1000).toFixed(1)}s (Rnd: ${randomFactor.toFixed(2)})`);

    const endTime = Date.now() + nextDelay;

    // Iniciar Timer Visual
    if (visualTimer) clearInterval(visualTimer);

    visualTimer = setInterval(() => {
        if (!isGenerating) { clearInterval(visualTimer); return; }

        const remaining = endTime - Date.now();
        if (remaining <= 0) {
            clearInterval(visualTimer);
        } else {
            // Render Time Remaining
            let text = '';
            if (remaining > 3600000) {
                const h = Math.floor(remaining / 3600000);
                const m = Math.floor((remaining % 3600000) / 60000);
                text = `${h}h ${m}m`;
            } else if (remaining > 60000) {
                const m = Math.floor(remaining / 60000);
                const s = Math.floor((remaining % 60000) / 1000);
                text = `${m}m ${s}s`;
            } else {
                const s = (remaining / 1000).toFixed(1);
                text = `${s}s`;
            }
            if (timerElem) timerElem.textContent = text;
        }
    }, 100);

    // Esperar
    await new Promise(r => setTimeout(r, nextDelay));

    if (!isGenerating) return;

    // 2. FASE DE EJECUCIÓN
    if (timerElem) {
        timerElem.textContent = 'Procesando...';
        timerElem.className = 'text-xs font-mono font-bold min-w-[60px] text-indigo-400';
    }

    // Generar 1 operación
    await generateOperation();

    // Recursión
    processLoop();
}

async function runGeneratorBatch() {
    // Legacy support for "Manual Button" which uses exact count immediate
    const valCount = document.getElementById('gen-count').value;
    const count = parseInt(valCount) || 1;

    for (let i = 0; i < count; i++) {
        if (!isGenerating && isGenerating !== undefined) break; // Hack: Manual run doesn't check isGenerating usually?
        await generateOperation();
    }
}

async function generateOperationNow() {
    logDebug('Click Manual Generar');
    const valCount = document.getElementById('gen-count').value;
    const count = parseInt(valCount) || 1;

    for (let i = 0; i < count; i++) {
        await generateOperation();
    }
    showToast('Manual: Operaciones creadas', 'success');
}

async function generateOperation() {
    const currencies = window.CURRENCIES || CURRENCIES || null;

    if (!currencies) {
        const msg = 'Error: CURRENCIES no disponible';
        logDebug(msg);
        showToast(msg, 'error');
        if (isGenerating) {
            isGenerating = false;
            document.getElementById('btn-toggle-generator').click();
        }
        return;
    }

    const currenciesKeys = Object.keys(currencies);
    const fromCode = currenciesKeys[Math.floor(Math.random() * currenciesKeys.length)];
    let toCode = currenciesKeys[Math.floor(Math.random() * currenciesKeys.length)];
    while (toCode === fromCode) toCode = currenciesKeys[Math.floor(Math.random() * currenciesKeys.length)];

    const amount = Math.floor(Math.random() * 5000) + 100;
    const rate = (Math.random() * 1.5) + 0.1;
    const finalAmount = Math.floor(amount * rate);

    const now = new Date();
    const fecha = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const hora = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const id = 'SLX-' + Math.floor(Math.random() * 1000000).toString(16).toUpperCase();

    const data = {
        id: id,
        fecha: fecha,
        hora: hora,
        moneda_envio: fromCode,
        moneda_recibo: toCode,
        monto_final: finalAmount,
        estado: Math.random() > 0.2 ? 'FINALIZADO' : 'PROCESANDO',  // 80% FINALIZADO, 20% PROCESANDO
        user_id: 'admin',
        visible_publica: true
    };

    logDebug(`Generando ${id} (${fromCode}->${toCode})...`);

    try {
        const res = await fetch('api/operations.php?action=create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();

        if (json.success) {
            logDebug(`OK: ${id} creada.`);
            if (typeof loadOperations === 'function') loadOperations();
        } else {
            logDebug(`Fallo API: ${id} - ${json.error || JSON.stringify(json)}`);
            showToast(`Error al generar: ${json.error || 'Desconocido'}`, 'error');
        }

    } catch (e) {
        logDebug(`Error Red/JS: ${e.message}`);
        showToast('Error en generador', 'error');
    }
}
