// Calculator Admin Module
let calculatorConfig = null;

// Load calculator configuration
async function loadCalculatorConfig() {
    try {
        const response = await fetch('api/calculator.php?action=config');
        const data = await response.json();
        if (data.success) {
            calculatorConfig = data.data;
            renderCalculatorSection();
        }
    } catch (error) {
        console.error('Error loading calculator config:', error);
        showToast('Error al cargar configuración', 'error');
    }
}

// Render the calculator section
function renderCalculatorSection() {
    if (!calculatorConfig) return;

    renderMonedasTab();
    renderComisionesTab();
    renderCuponesTab();
    renderConfigTab();
}

// Render currencies tab
function renderMonedasTab() {
    const container = document.getElementById('monedas-grid');
    if (!container) return;

    const monedas = calculatorConfig.monedas;
    container.innerHTML = Object.entries(monedas).map(([codigo, moneda]) => `
        <div class="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-shadow">
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">${moneda.bandera || '💱'}</span>
                    <span class="font-bold text-slate-800">${codigo}</span>
                </div>
                <span class="text-xs text-slate-500">${moneda.nombre}</span>
            </div>
            <div class="flex items-center gap-2">
                <input type="number" step="0.0001" value="${moneda.tipoCambio}" 
                    id="moneda-${codigo}" 
                    class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-center font-mono font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                <button onclick="updateMoneda('${codigo}')" 
                    class="px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition">
                    <i class="fa-solid fa-check"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Update currency exchange rate
async function updateMoneda(codigo) {
    const input = document.getElementById(`moneda-${codigo}`);
    const tipoCambio = parseFloat(input.value);

    if (isNaN(tipoCambio) || tipoCambio <= 0) {
        showToast('Tipo de cambio inválido', 'error');
        return;
    }

    try {
        const response = await fetch('api/calculator.php?action=updateMoneda', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigo, tipoCambio })
        });
        const data = await response.json();

        if (data.success) {
            calculatorConfig.monedas[codigo].tipoCambio = tipoCambio;
            showToast('Tipo de cambio actualizado', 'success');
        } else {
            showToast(data.error || 'Error al actualizar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Render commissions matrix tab
function renderComisionesTab() {
    const container = document.getElementById('comisiones-matrix');
    if (!container) return;

    const monedas = Object.keys(calculatorConfig.monedas);
    const comisiones = calculatorConfig.comisionesPorPar;

    let html = `
        <div class="overflow-x-auto">
            <table class="w-full text-sm">
                <thead>
                    <tr class="bg-slate-100">
                        <th class="p-2 font-bold text-slate-600 text-left">Origen ↓ / Destino →</th>
                        ${monedas.map(m => `<th class="p-2 font-bold text-slate-600 text-center">${m}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
    `;

    monedas.forEach(origen => {
        html += `<tr class="border-b border-slate-100 hover:bg-slate-50">`;
        html += `<td class="p-2 font-bold text-slate-700">${calculatorConfig.monedas[origen].bandera || ''} ${origen}</td>`;

        monedas.forEach(destino => {
            if (origen === destino) {
                html += `<td class="p-2 text-center text-slate-300">—</td>`;
            } else {
                const par = `${origen}_${destino}`;
                const comision = comisiones[par] || 0;
                const displayValue = (comision * 100).toFixed(2);
                const bgColor = comision > 0 ? 'bg-red-50 text-red-700' : comision < 0 ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-600';

                html += `
                    <td class="p-1">
                        <div class="relative">
                            <input type="number" step="0.01" value="${displayValue}" 
                                id="par-${par}" 
                                onchange="updatePar('${par}')"
                                class="w-full px-2 py-1 text-center text-xs font-mono rounded border border-slate-200 ${bgColor} focus:ring-1 focus:ring-indigo-500">
                            <span class="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">%</span>
                        </div>
                    </td>
                `;
            }
        });

        html += `</tr>`;
    });

    html += `</tbody></table></div>`;

    html += `
        <div class="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p class="text-sm text-amber-800">
                <i class="fa-solid fa-info-circle mr-2"></i>
                <strong>Valores positivos (+)</strong> = Comisión (cobra al usuario) | 
                <strong>Valores negativos (-)</strong> = Bonificación (beneficia al usuario)
            </p>
        </div>
    `;

    container.innerHTML = html;
}

// Update commission for a pair
async function updatePar(par) {
    const input = document.getElementById(`par-${par}`);
    const comisionPorcentaje = parseFloat(input.value);
    const comision = comisionPorcentaje / 100; // Convert from percentage

    try {
        const response = await fetch('api/calculator.php?action=updatePar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ par, comision })
        });
        const data = await response.json();

        if (data.success) {
            calculatorConfig.comisionesPorPar[par] = comision;
            // Update visual feedback
            const bgColor = comision > 0 ? 'bg-red-50 text-red-700' : comision < 0 ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-600';
            input.className = `w-full px-2 py-1 text-center text-xs font-mono rounded border border-slate-200 ${bgColor} focus:ring-1 focus:ring-indigo-500`;
            showToast('Comisión actualizada', 'success');
        } else {
            showToast(data.error || 'Error al actualizar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Render coupons tab
function renderCuponesTab() {
    const container = document.getElementById('cupones-list');
    if (!container) return;

    const cupones = calculatorConfig.cupones || [];

    if (cupones.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-slate-400">
                <i class="fa-solid fa-ticket text-4xl mb-3"></i>
                <p>No hay cupones creados</p>
            </div>
        `;
        return;
    }

    container.innerHTML = cupones.map(cupon => {
        const isExpired = cupon.fechaExpiracion && new Date(cupon.fechaExpiracion) < new Date();
        const statusClass = !cupon.activo || isExpired ? 'opacity-50' : '';
        const statusBadge = !cupon.activo ?
            '<span class="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">Inactivo</span>' :
            isExpired ?
                '<span class="px-2 py-1 bg-amber-100 text-amber-600 text-xs rounded-full">Expirado</span>' :
                '<span class="px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">Activo</span>';

        // Currency filter display
        let filtroText = 'Global (todas las monedas)';
        if (cupon.monedaEnvio && cupon.monedaRecibe) {
            filtroText = `${cupon.monedaEnvio} → ${cupon.monedaRecibe}`;
        } else if (cupon.monedaEnvio) {
            filtroText = `${cupon.monedaEnvio} → Todas`;
        } else if (cupon.monedaRecibe) {
            filtroText = `Todas → ${cupon.monedaRecibe}`;
        }

        return `
            <div class="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between ${statusClass}">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <i class="fa-solid fa-ticket text-white text-xl"></i>
                    </div>
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="font-bold text-slate-800 font-mono">${cupon.codigo}</span>
                            ${statusBadge}
                        </div>
                        <p class="text-sm text-slate-500">${cupon.descripcion}</p>
                        <p class="text-xs text-slate-400">
                            Descuento: <span class="font-bold text-green-600">${(cupon.descuento * 100).toFixed(0)}%</span>
                            | <span class="text-indigo-600">${filtroText}</span>
                            ${cupon.fechaExpiracion ? ` | Expira: ${cupon.fechaExpiracion}` : ''}
                        </p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="toggleCupon(${cupon.id})" 
                        class="p-2 ${cupon.activo ? 'text-amber-500 hover:bg-amber-50' : 'text-green-500 hover:bg-green-50'} rounded-lg transition"
                        title="${cupon.activo ? 'Desactivar' : 'Activar'}">
                        <i class="fa-solid ${cupon.activo ? 'fa-pause' : 'fa-play'}"></i>
                    </button>
                    <button onclick="editCupon(${cupon.id})" 
                        class="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition" title="Editar">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="deleteCupon(${cupon.id})" 
                        class="p-2 text-red-500 hover:bg-red-50 rounded-lg transition" title="Eliminar">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Open add coupon modal
function openAddCuponModal() {
    document.getElementById('cupon-modal-title').textContent = 'Agregar Cupón';
    document.getElementById('cupon-id').value = '';
    document.getElementById('cupon-codigo').value = '';
    document.getElementById('cupon-descripcion').value = '';
    document.getElementById('cupon-descuento').value = '';
    document.getElementById('cupon-moneda-envio').value = '';
    document.getElementById('cupon-moneda-recibe').value = '';
    document.getElementById('cupon-expiracion').value = '';
    document.getElementById('cupon-modal').classList.add('active');
}

// Edit coupon
function editCupon(id) {
    const cupon = calculatorConfig.cupones.find(c => c.id === id);
    if (!cupon) return;

    document.getElementById('cupon-modal-title').textContent = 'Editar Cupón';
    document.getElementById('cupon-id').value = cupon.id;
    document.getElementById('cupon-codigo').value = cupon.codigo;
    document.getElementById('cupon-descripcion').value = cupon.descripcion;
    document.getElementById('cupon-descuento').value = (cupon.descuento * 100).toFixed(0);
    document.getElementById('cupon-moneda-envio').value = cupon.monedaEnvio || '';
    document.getElementById('cupon-moneda-recibe').value = cupon.monedaRecibe || '';
    document.getElementById('cupon-expiracion').value = cupon.fechaExpiracion || '';
    document.getElementById('cupon-modal').classList.add('active');
}

// Close coupon modal
function closeCuponModal() {
    document.getElementById('cupon-modal').classList.remove('active');
}

// Save coupon (add or update)
async function saveCupon() {
    const id = document.getElementById('cupon-id').value;
    const codigo = document.getElementById('cupon-codigo').value.trim().toUpperCase();
    const descripcion = document.getElementById('cupon-descripcion').value.trim();
    const descuentoPorcentaje = parseFloat(document.getElementById('cupon-descuento').value);
    const monedaEnvio = document.getElementById('cupon-moneda-envio').value;
    const monedaRecibe = document.getElementById('cupon-moneda-recibe').value;
    const fechaExpiracion = document.getElementById('cupon-expiracion').value;

    if (!codigo || isNaN(descuentoPorcentaje) || descuentoPorcentaje <= 0) {
        showToast('Complete todos los campos requeridos', 'error');
        return;
    }

    const descuento = descuentoPorcentaje / 100;
    const action = id ? 'updateCupon' : 'addCupon';
    const body = id ?
        { id: parseInt(id), codigo, descripcion, descuento, monedaEnvio, monedaRecibe, fechaExpiracion } :
        { codigo, descripcion, descuento, monedaEnvio, monedaRecibe, fechaExpiracion };

    try {
        const response = await fetch(`api/calculator.php?action=${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await response.json();

        if (data.success) {
            closeCuponModal();
            await loadCalculatorConfig();
            showToast(id ? 'Cupón actualizado' : 'Cupón agregado', 'success');
        } else {
            showToast(data.error || 'Error al guardar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Toggle coupon active status
async function toggleCupon(id) {
    try {
        const response = await fetch('api/calculator.php?action=toggleCupon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await response.json();

        if (data.success) {
            await loadCalculatorConfig();
            showToast('Estado actualizado', 'success');
        } else {
            showToast(data.error || 'Error al actualizar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Delete coupon
async function deleteCupon(id) {
    if (!confirm('¿Está seguro de eliminar este cupón?')) return;

    try {
        const response = await fetch('api/calculator.php?action=deleteCupon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await response.json();

        if (data.success) {
            await loadCalculatorConfig();
            showToast('Cupón eliminado', 'success');
        } else {
            showToast(data.error || 'Error al eliminar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Render config tab
function renderConfigTab() {
    const comisionEnvioInput = document.getElementById('comision-envio-porcentaje');
    const igvInput = document.getElementById('comision-igv');
    const whatsappInput = document.getElementById('config-whatsapp');

    if (comisionEnvioInput) {
        comisionEnvioInput.value = (calculatorConfig.comisionEnvio.porcentaje * 100).toFixed(0);
    }
    if (igvInput) {
        igvInput.value = (calculatorConfig.comisionEnvio.impuestoIGV * 100).toFixed(0);
    }
    if (whatsappInput) {
        whatsappInput.value = calculatorConfig.whatsapp || '';
    }
}

// Update sending commission
async function updateComisionEnvio() {
    const porcentaje = parseFloat(document.getElementById('comision-envio-porcentaje').value) / 100;
    const impuestoIGV = parseFloat(document.getElementById('comision-igv').value) / 100;

    try {
        const response = await fetch('api/calculator.php?action=updateComisionEnvio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ porcentaje, impuestoIGV })
        });
        const data = await response.json();

        if (data.success) {
            calculatorConfig.comisionEnvio.porcentaje = porcentaje;
            calculatorConfig.comisionEnvio.impuestoIGV = impuestoIGV;
            showToast('Configuración actualizada', 'success');
        } else {
            showToast(data.error || 'Error al actualizar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Update WhatsApp number
async function updateWhatsapp() {
    const numero = document.getElementById('config-whatsapp').value.trim();

    try {
        const response = await fetch('api/calculator.php?action=updateWhatsapp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ numero })
        });
        const data = await response.json();

        if (data.success) {
            calculatorConfig.whatsapp = numero;
            showToast('WhatsApp actualizado', 'success');
        } else {
            showToast(data.error || 'Error al actualizar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}

// Tab switching for calculator section
function switchCalculatorTab(tabName) {
    // Hide all tabs (using 'hidden' class from Tailwind)
    document.querySelectorAll('.calculator-tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });

    // Remove active from all tab buttons
    document.querySelectorAll('.calculator-tab-btn').forEach(btn => {
        btn.classList.remove('active', 'bg-indigo-500', 'text-white');
        btn.classList.add('bg-slate-100', 'text-slate-600');
    });

    // Show selected tab
    const selectedTab = document.getElementById(`tab-${tabName}`);
    if (selectedTab) {
        selectedTab.classList.remove('hidden');
    }

    // Activate button
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.classList.remove('bg-slate-100', 'text-slate-600');
        activeBtn.classList.add('active', 'bg-indigo-500', 'text-white');
    }
}

// Initialize when section becomes visible
document.addEventListener('DOMContentLoaded', () => {
    // Load config when calculator section is shown
    const calcNavLink = document.querySelector('[data-section="calculator"]');
    if (calcNavLink) {
        calcNavLink.addEventListener('click', () => {
            if (!calculatorConfig) {
                loadCalculatorConfig();
            }
        });
    }
});
