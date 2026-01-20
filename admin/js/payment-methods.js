// Payment Methods Module

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('payment-methods-grid')) {
        loadPaymentMethods();
    }
});

async function loadPaymentMethods() {
    const grid = document.getElementById('payment-methods-grid');
    if (!grid) return;
    grid.innerHTML = '<div class="text-center w-full col-span-4 py-8 text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</div>';

    try {
        const response = await fetch('api/payment-methods.php?action=list');
        const result = await response.json();

        if (result.success) {
            renderPaymentMethods(result.data);
        } else {
            grid.innerHTML = `<div class="text-center w-full text-red-500">Error: ${result.error}</div>`;
        }
    } catch (error) {
        grid.innerHTML = `<div class="text-center w-full text-red-500">Error de conexión</div>`;
    }
}

function renderPaymentMethods(methods) {
    const grid = document.getElementById('payment-methods-grid');

    if (methods.length === 0) {
        grid.innerHTML = '<div class="text-center w-full col-span-4 text-slate-400">No hay métodos registrados</div>';
        return;
    }

    grid.innerHTML = methods.map(m => `
        <div class="payment-method-card relative group opacity-${m.activo ? '100' : '50'}">
            <div class="absolute top-2 right-2 hidden group-hover:flex gap-2">
                <button onclick='editPaymentMethod(${JSON.stringify(m).replace(/'/g, "&apos;")})' class="btn-edit text-xs p-1">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deletePaymentMethod(${m.id})" class="btn-danger text-xs p-1">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>

            ${m.imagen ? `
                <img src="${m.imagen.startsWith('assets/') ? '../' + m.imagen : m.imagen}" alt="${m.nombre}" class="w-16 h-16 rounded-full object-cover mx-auto mb-4 shadow-lg transition-transform hover:scale-110">
            ` : `
                <div class="w-16 h-16 rounded-full flex items-center justify-center text-2xl text-white mx-auto mb-4 shadow-lg transition-transform hover:scale-110"
                     style="background-color: ${m.color}">
                    <i class="${m.icono}"></i>
                </div>
            `}
            
            <h4 class="font-bold text-slate-900 mb-1">${m.nombre}</h4>
            <p class="text-xs text-slate-500 mb-3">${m.descripcion || ''}</p>
            
            <span class="text-[10px] font-bold px-2 py-1 rounded-full ${m.activo ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}">
                ${m.activo ? 'ACTIVO' : 'INACTIVO'}
            </span>
        </div>
    `).join('');
}

// Modal
const pmModal = document.getElementById('payment-method-modal');
const pmForm = document.getElementById('payment-method-form');

function openPaymentMethodModal(pm = null) {
    pmForm.reset();

    if (pm) {
        document.getElementById('pm-id').value = pm.id;
        document.getElementById('pm-nombre').value = pm.nombre;
        document.getElementById('pm-icono').value = pm.icono || '';
        document.getElementById('pm-imagen').value = pm.imagen || '';
        document.getElementById('pm-color').value = pm.color || '#10b981';
        document.getElementById('pm-descripcion').value = pm.descripcion || '';
        document.getElementById('pm-activo').checked = pm.activo;
    } else {
        document.getElementById('pm-activo').checked = true;
        document.getElementById('pm-color').value = '#10b981';
    }

    pmModal.classList.add('active');
    pmForm.dataset.mode = pm ? 'edit' : 'create';
}

function closePaymentMethodModal() {
    pmModal.classList.remove('active');
}

function editPaymentMethod(pm) {
    openPaymentMethodModal(pm);
}

pmForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const mode = pmForm.dataset.mode;
    const action = mode === 'edit' ? 'update' : 'create';
    const method = mode === 'edit' ? 'PUT' : 'POST';

    const data = {
        id: document.getElementById('pm-id').value,
        nombre: document.getElementById('pm-nombre').value,
        icono: document.getElementById('pm-icono').value,
        imagen: document.getElementById('pm-imagen').value,
        color: document.getElementById('pm-color').value,
        descripcion: document.getElementById('pm-descripcion').value,
        activo: document.getElementById('pm-activo').checked
    };

    try {
        const response = await fetch(`api/payment-methods.php?action=${action}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showToast('Método de pago guardado');
            closePaymentMethodModal();
            loadPaymentMethods();
        } else {
            showToast(result.error || 'Error al guardar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
});

async function deletePaymentMethod(id) {
    if (!confirm('¿Estás seguro de eliminar este método?')) return;

    try {
        const response = await fetch('api/payment-methods.php?action=delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        if ((await response.json()).success) {
            showToast('Método eliminado');
            loadPaymentMethods();
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}
