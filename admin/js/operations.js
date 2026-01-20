// Operations Module

// Load operations on start
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('operations-table')) {
        loadOperations();
    }
});

async function loadOperations(page = 1) {
    const tableBody = document.getElementById('operations-table');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-slate-400">Cargando...</td></tr>';

    try {
        const response = await fetch(`api/operations.php?action=list&page=${page}&limit=10&admin_view=true`);
        const result = await response.json();

        if (result.success) {
            renderOperations(result.data);
            renderAdminPagination(result.pagination);
        } else {
            tableBody.innerHTML = `<tr><td colspan="7" class="px-6 py-4 text-center text-red-500">Error: ${result.error}</td></tr>`;
        }
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-red-500">Error de conexión</td></tr>';
    }
}

function renderAdminPagination(nav) {
    const container = document.getElementById('pagination-operations');
    if (!container) return;

    if (nav.pages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = `
        <button onclick="loadOperations(${nav.page - 1})" ${nav.page <= 1 ? 'disabled' : ''} 
                class="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed">
            <i class="fa-solid fa-chevron-left"></i>
        </button>
        <span class="text-sm font-bold self-center">Página ${nav.page} de ${nav.pages}</span>
        <button onclick="loadOperations(${nav.page + 1})" ${nav.page >= nav.pages ? 'disabled' : ''} 
                class="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed">
            <i class="fa-solid fa-chevron-right"></i>
        </button>
    `;
    container.innerHTML = html;
}

window.CURRENCIES = {
    'PP': { icon: '<img src="../img/simulador/usa.png" class="w-5 h-5 rounded-full object-cover">', name: 'PAYPAL' },
    'USDT': { icon: '<img src="../img/simulador/usa.png" class="w-5 h-5 rounded-full object-cover">', name: 'USDT' },
    'PEN': { icon: '<img src="../img/simulador/peru.png" class="w-5 h-5 rounded-full object-cover">', name: 'SOLES' },
    'BS': { icon: '<img src="../img/simulador/venezuela.png" class="w-5 h-5 rounded-full object-cover">', name: 'BOLIVARES' },
    'COP': { icon: '<img src="../img/simulador/col.png" class="w-5 h-5 rounded-full object-cover">', name: 'PESOS' },
    'CLP': { icon: '<img src="../img/simulador/chile.png" class="w-5 h-5 rounded-full object-cover">', name: 'PESOS' }
};

function renderOperations(operations) {
    const tableBody = document.getElementById('operations-table');

    if (operations.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-slate-400">No hay operaciones registradas</td></tr>';
        return;
    }

    tableBody.innerHTML = operations.map(op => {
        const fromCurrency = CURRENCIES[op.moneda_envio] || { icon: '<i class="fa-solid fa-money-bill text-slate-400"></i>', name: op.moneda_envio };
        const toCurrency = CURRENCIES[op.moneda_recibo] || { icon: '<i class="fa-solid fa-money-bill text-slate-400"></i>', name: op.moneda_recibo };

        // Level coloring
        const rawLevel = (op.cliente_level || 'unverified').toLowerCase();
        const isUnverified = rawLevel === 'unverified';
        const levelClass = isUnverified
            ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
            : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
        const levelText = rawLevel.toUpperCase();

        return `
        <tr class="border-b border-slate-50 hover:bg-slate-50 transition">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">${op.id}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex flex-col gap-1.5">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-black text-slate-900">${op.cliente_nombre || 'Invitado/Gen'}</span>
                        <span class="px-2 py-0.5 rounded-md text-[8px] font-black uppercase border ${levelClass}">
                            ${levelText}
                        </span>
                    </div>
                    <div class="text-[10px] text-slate-500 flex flex-col gap-0.5">
                        ${op.cliente_email ? `<span class="flex items-center gap-1 font-bold text-slate-400"><i class="fa-solid fa-envelope opacity-50 w-3"></i> ${op.cliente_email}</span>` : ''}
                        ${op.cliente_whatsapp ? `<a href="https://wa.me/${op.cliente_whatsapp.replace(/\D/g, '')}" target="_blank" class="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold"><i class="fa-solid fa-whatsapp opacity-50 w-3"></i> ${op.cliente_whatsapp}</a>` : ''}
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                <div class="font-bold">${op.fecha}</div>
                <div class="text-[10px] opacity-70">${op.hora}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                    <span class="inline-flex items-center gap-1.5 font-bold text-slate-700" title="${fromCurrency.name}">${fromCurrency.icon} <span class="text-xs">${op.moneda_envio}</span></span>
                    <i class="fa-solid fa-arrow-right text-[10px] text-slate-300"></i>
                    <span class="inline-flex items-center gap-1.5 font-bold text-emerald-600" title="${toCurrency.name}">${toCurrency.icon} <span class="text-xs">${op.moneda_recibo}</span></span>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                ${op.monto_final}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="status-badge status-${op.estado.toLowerCase()}">${op.estado}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                <button onclick='editOperation(${JSON.stringify(op).replace(/'/g, "&apos;")})' class="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded-lg transition mr-2">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteOperation('${op.id}')" class="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>
    `}).join('');
}

// Modal Handlers
const opModal = document.getElementById('operation-modal');
const opForm = document.getElementById('operation-form');

function openOperationModal(op = null) {
    opForm.reset();

    // Set default date/time for new operations
    if (!op) {
        const now = new Date();
        document.getElementById('op-fecha').value = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        // Can optionally set time somewhere if needed, currently API might handle or hidden
    } else {
        document.getElementById('op-id').value = op.id;
        document.getElementById('op-fecha').value = op.fecha;
        // document.getElementById('op-hora').value = op.hora; // Add if you add input to modal
        document.getElementById('op-moneda-envio').value = op.moneda_envio;
        document.getElementById('op-moneda-recibo').value = op.moneda_recibo;
        document.getElementById('op-monto').value = op.monto_final;
        document.getElementById('op-estado').value = op.estado;

        // Disable ID editing for existing
        document.getElementById('op-id').readOnly = true;
    }

    if (!op) document.getElementById('op-id').readOnly = false;

    opModal.classList.add('active');
    // Store mode (create/edit)
    opForm.dataset.mode = op ? 'edit' : 'create';
}

function closeOperationModal() {
    opModal.classList.remove('active');
}

function editOperation(op) {
    openOperationModal(op);
}

// Form Submit
opForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const mode = opForm.dataset.mode;
    const action = mode === 'edit' ? 'update' : 'create';
    const method = mode === 'edit' ? 'PUT' : 'POST';

    const data = {
        id: document.getElementById('op-id').value,
        fecha: document.getElementById('op-fecha').value,
        hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), // Auto update time or keep original? Simplification: update to now
        moneda_envio: document.getElementById('op-moneda-envio').value,
        moneda_recibo: document.getElementById('op-moneda-recibo').value,
        monto_final: document.getElementById('op-monto').value,
        estado: document.getElementById('op-estado').value
    };

    try {
        const response = await fetch(`api/operations.php?action=${action}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showToast('Operación guardada correctamente');
            closeOperationModal();
            loadOperations();
        } else {
            showToast(result.error || 'Error al guardar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
});

// Delete
async function deleteOperation(id) {
    if (!confirm('¿Estás seguro de eliminar esta operación?')) return;

    try {
        const response = await fetch('api/operations.php?action=delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        const result = await response.json();

        if (result.success) {
            showToast('Operación eliminada');
            loadOperations();
        } else {
            showToast(result.error || 'Error al eliminar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}
