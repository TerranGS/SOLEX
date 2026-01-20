// Clients Module - Enhanced Version

let allClientsData = [];

document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (link.dataset.section === 'clients') {
                loadClients();
            }
        });
    });

    if (document.getElementById('clients-section')?.classList.contains('active')) {
        loadClients();
    }

    // Client form submit
    const clientForm = document.getElementById('client-form');
    if (clientForm) {
        clientForm.addEventListener('submit', handleClientFormSubmit);
    }
});

async function loadClients() {
    const tableBody = document.getElementById('clients-table');
    if (!tableBody) return;

    tableBody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i> Cargando clientes...</td></tr>';

    try {
        const response = await fetch('api/clients.php?action=list');
        const result = await response.json();

        if (result.success) {
            allClientsData = result.data;
            renderClients(allClientsData);
            updateClientStats(allClientsData);
        } else {
            tableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-red-500">Error: ${result.error}</td></tr>`;
        }
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-red-500">Error de conexión</td></tr>';
    }
}

function updateClientStats(clients) {
    const total = clients.length;
    const verified = clients.filter(c => (c.level || 'unverified') !== 'unverified').length;
    const unverified = clients.filter(c => (c.level || 'unverified') === 'unverified').length;
    const vip = clients.filter(c => ['oro', 'platino', 'diamante'].includes((c.level || '').toLowerCase())).length;

    document.getElementById('stat-total-clients').textContent = total;
    document.getElementById('stat-verified-clients').textContent = verified;
    document.getElementById('stat-unverified-clients').textContent = unverified;
    document.getElementById('stat-vip-clients').textContent = vip;
}

function filterClients(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
        renderClients(allClientsData);
        return;
    }

    const filtered = allClientsData.filter(c =>
        (c.nombre || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.whatsapp || '').includes(q) ||
        (c.id || '').toLowerCase().includes(q)
    );
    renderClients(filtered);
}

function getLevelBadge(level) {
    const lvl = (level || 'unverified').toLowerCase();
    const badges = {
        'unverified': { icon: 'fa-circle-xmark', text: 'Sin Verificar', class: 'bg-rose-500/10 text-rose-600 border-rose-500/20' },
        'bronce': { icon: 'fa-medal', text: 'Bronce', class: 'bg-amber-600/10 text-amber-700 border-amber-600/20' },
        'plata': { icon: 'fa-medal', text: 'Plata', class: 'bg-slate-400/10 text-slate-600 border-slate-400/20' },
        'oro': { icon: 'fa-trophy', text: 'Oro', class: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
        'platino': { icon: 'fa-gem', text: 'Platino', class: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20' },
        'diamante': { icon: 'fa-crown', text: 'Diamante', class: 'bg-purple-500/10 text-purple-600 border-purple-500/20' }
    };
    const badge = badges[lvl] || badges['unverified'];
    return `<span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border ${badge.class}">
        <i class="fa-solid ${badge.icon}"></i> ${badge.text}
    </span>`;
}

function renderClients(clients) {
    const tableBody = document.getElementById('clients-table');

    if (clients.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-slate-400">No hay clientes registrados</td></tr>';
        return;
    }

    tableBody.innerHTML = clients.map(client => {
        const level = (client.level || 'unverified').toLowerCase();
        const isUnverified = level === 'unverified';
        const statusClass = client.status === 'inactive'
            ? 'bg-slate-100 text-slate-500 border-slate-200'
            : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
        const statusText = client.status === 'inactive' ? 'SUSPENDIDO' : 'ACTIVO';

        return `
        <tr class="border-b border-slate-50 hover:bg-slate-50/80 transition group" data-client-id="${client.id}">
            <td class="px-6 py-5 whitespace-nowrap">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 group-hover:from-indigo-100 group-hover:to-indigo-200 group-hover:text-indigo-500 transition-all shadow-sm">
                        <i class="fa-solid fa-user text-lg"></i>
                    </div>
                    <div>
                        <div class="text-sm font-black text-slate-900">${client.nombre}</div>
                        <div class="text-[9px] text-slate-400 font-bold tracking-widest uppercase">ID: ${client.id}</div>
                        ${client.created_at ? `<div class="text-[9px] text-slate-300 mt-0.5">📅 ${client.created_at.split(' ')[0]}</div>` : ''}
                    </div>
                </div>
            </td>
            <td class="px-6 py-5 whitespace-nowrap">
                <div class="flex flex-col gap-1.5 text-xs">
                    <span class="flex items-center gap-2 text-slate-600 font-medium">
                        <i class="fa-solid fa-envelope w-4 text-slate-300"></i>
                        ${client.email}
                    </span>
                    ${client.whatsapp ? `
                    <a href="https://wa.me/${client.whatsapp.replace(/\D/g, '')}" target="_blank" class="flex items-center gap-2 text-emerald-600 font-black hover:underline transition">
                        <i class="fa-brands fa-whatsapp w-4 text-emerald-400"></i>
                        ${client.whatsapp}
                    </a>
                    ` : '<span class="text-slate-300 italic">Sin WhatsApp</span>'}
                </div>
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-center">
                ${getLevelBadge(level)}
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-center">
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-600">
                    <i class="fa-solid fa-receipt"></i> ${client.operations_count || 0}
                </span>
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-center">
                <span class="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border ${statusClass}">
                    ${statusText}
                </span>
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-right">
                <div class="flex justify-end gap-2">
                    ${isUnverified ? `
                    <button onclick="quickVerify('${client.id}')" title="Verificar a Bronce"
                            class="p-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
                        <i class="fa-solid fa-user-check"></i>
                    </button>` : `
                    <button onclick="quickLevelChange('${client.id}', '${level}')" title="Cambiar Nivel"
                            class="p-2.5 bg-amber-100 text-amber-600 rounded-xl hover:bg-amber-500 hover:text-white transition-all active:scale-95 border border-amber-200">
                        <i class="fa-solid fa-arrow-up-right-dots"></i>
                    </button>`}
                    <button onclick="openClientModal('${client.id}')" 
                            class="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-indigo-500 hover:text-white transition-all active:scale-95 border border-slate-200 hover:border-indigo-400">
                        <i class="fa-solid fa-gear"></i>
                    </button>
                    <button onclick="deleteClient('${client.id}')" 
                            class="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all active:scale-95 border border-rose-100 hover:border-rose-400">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `}).join('');
}

// Modal Functions
function openClientModal(clientId) {
    const client = allClientsData.find(c => c.id === clientId);
    if (!client) return;

    document.getElementById('client-id').value = client.id;
    document.getElementById('client-nombre').value = client.nombre || '';
    document.getElementById('client-email').value = client.email || '';
    document.getElementById('client-whatsapp').value = client.whatsapp || '';
    document.getElementById('client-level').value = (client.level || 'unverified').toLowerCase();
    document.getElementById('client-active').checked = client.status !== 'inactive';

    document.getElementById('client-modal').classList.add('active');
}

function closeClientModal() {
    document.getElementById('client-modal').classList.remove('active');
}

async function handleClientFormSubmit(e) {
    e.preventDefault();

    const data = {
        id: document.getElementById('client-id').value,
        nombre: document.getElementById('client-nombre').value,
        email: document.getElementById('client-email').value,
        whatsapp: document.getElementById('client-whatsapp').value,
        level: document.getElementById('client-level').value,
        status: document.getElementById('client-active').checked ? 'active' : 'inactive'
    };

    try {
        const response = await fetch('api/clients.php?action=update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();

        if (result.success) {
            closeClientModal();
            loadClients();
            if (typeof showToast === 'function') showToast('Cliente actualizado', 'success');
        } else {
            alert(result.error || 'Error al actualizar');
        }
    } catch (error) {
        alert('Error de conexión');
    }
}

async function quickVerify(id) {
    if (!confirm('¿Verificar este usuario y subirlo a nivel BRONCE?')) return;

    try {
        const response = await fetch('api/clients.php?action=update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id, level: 'bronce' })
        });
        const result = await response.json();

        if (result.success) {
            loadClients();
            if (typeof showToast === 'function') showToast('Usuario verificado a Bronce', 'success');
        } else {
            alert(result.error || 'Error al verificar');
        }
    } catch (error) {
        alert('Error de conexión');
    }
}

async function quickLevelChange(id, currentLevel) {
    const levels = ['bronce', 'plata', 'oro', 'platino', 'diamante'];
    const currentIdx = levels.indexOf(currentLevel.toLowerCase());

    const options = levels.map((lvl, idx) => {
        const emoji = ['🥉', '🥈', '🥇', '💎', '👑'][idx];
        const selected = idx === currentIdx ? ' (actual)' : '';
        return `${idx + 1}. ${emoji} ${lvl.toUpperCase()}${selected}`;
    }).join('\n');

    const choice = prompt(`Selecciona nuevo nivel para el usuario:\n\n${options}\n\nEscribe el número (1-5):`);
    if (!choice) return;

    const newIdx = parseInt(choice) - 1;
    if (isNaN(newIdx) || newIdx < 0 || newIdx >= levels.length) {
        alert('Opción inválida');
        return;
    }

    const newLevel = levels[newIdx];
    if (newLevel === currentLevel.toLowerCase()) {
        alert('El usuario ya está en ese nivel');
        return;
    }

    try {
        const response = await fetch('api/clients.php?action=update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id, level: newLevel })
        });
        const result = await response.json();

        if (result.success) {
            loadClients();
            if (typeof showToast === 'function') showToast(`Nivel cambiado a ${newLevel.toUpperCase()}`, 'success');
        } else {
            alert(result.error || 'Error al cambiar nivel');
        }
    } catch (error) {
        alert('Error de conexión');
    }
}

async function deleteClient(id) {
    if (!confirm('¿Estás seguro de eliminar este cliente? Se perderá el acceso a su cuenta.')) return;

    try {
        const response = await fetch(`api/clients.php?action=delete&id=${id}`, { method: 'DELETE' });
        const result = await response.json();

        if (result.success) {
            loadClients();
            if (typeof showToast === 'function') showToast('Cliente eliminado', 'success');
        } else {
            alert(result.error || 'Error al eliminar');
        }
    } catch (error) {
        alert('Error de conexión');
    }
}
