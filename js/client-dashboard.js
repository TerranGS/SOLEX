// Global Vars
const CURRENCIES_LIST = [
    { code: 'PEN', name: 'Soles (Perú)', rate: 1.0 },
    { code: 'BS', name: 'Bolívares (Ves)', rate: 36.5 },
    { code: 'COP', name: 'Pesos (Col)', rate: 3900 },
    { code: 'CLP', name: 'Pesos (Chi)', rate: 950 },
    { code: 'USDT', name: 'USDT (Tether)', rate: 1.0 },
    { code: 'PP', name: 'PayPal (USD)', rate: 1.0 }
];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadMyOperations();
    loadMyAccounts();
    initOrderForm();
    initAccountForm();
});

async function checkAuth() {
    try {
        const response = await fetch('admin/api/auth.php?action=check&role=client');
        const data = await response.json();

        if (!data.logged_in) {
            window.location.href = 'login.html';
        } else {
            document.getElementById('user-name').textContent = data.nombre;
            window.USER_ID = data.id;
            window.USER_NAME = data.nombre;
            window.USER_LEVEL = data.level || 'unverified';
            renderUserLevelBadge(window.USER_LEVEL);

            // Dynamic visibility of verification banner
            const banner = document.getElementById('verification-banner');
            if (banner) {
                if (window.USER_LEVEL === 'unverified') {
                    banner.classList.remove('hidden');
                } else {
                    banner.classList.add('hidden');
                }
            }
        }
    } catch (e) {
        console.error("Auth Error", e);
        window.location.href = 'login.html';
    }
}

function initOrderForm() {
    const btnNew = document.querySelector('button[class*="bg-gradient-to-r from-emerald-500"]');
    if (btnNew) btnNew.onclick = openModal;

    const selectEnvio = document.getElementById('moneda_envio');
    const selectRecibo = document.getElementById('moneda_recibo');
    const inputMonto = document.getElementById('monto_enviar');

    // Populate selects
    let options = '';
    CURRENCIES_LIST.forEach(c => {
        options += `<option value="${c.code}">${c.name}</option>`;
    });
    if (selectEnvio) selectEnvio.innerHTML = options;
    if (selectRecibo) {
        selectRecibo.innerHTML = options;
        selectRecibo.selectedIndex = 1; // Default different
    }

    // Live Calculation
    const updateCalc = () => {
        const from = CURRENCIES_LIST.find(c => c.code === (selectEnvio ? selectEnvio.value : 'PEN'));
        const to = CURRENCIES_LIST.find(c => c.code === (selectRecibo ? selectRecibo.value : 'BS'));
        const amount = parseFloat(inputMonto.value) || 0;

        // Level Benefits (Rate improves based on level)
        const levelsBenefits = {
            'bronce': 0,
            'plata': 0.002, // 0.2%
            'oro': 0.005,   // 0.5%
            'platino': 0.010, // 1.0%
            'diamante': 0.022 // 2.2%
        };
        const benefit = levelsBenefits[window.USER_LEVEL] || 0;

        // Rate = ToRate / FromRate
        let rate = to.rate / from.rate;

        // Apply level benefit (better rate)
        rate = rate * (1 + benefit);

        const total = amount * rate;

        const rateLabel = document.getElementById('label-rate');
        const totalLabel = document.getElementById('label-total');

        if (rateLabel) rateLabel.textContent = `${rate.toFixed(4)} ${to.code}/${from.code}`;
        if (totalLabel) {
            totalLabel.textContent = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(total) + ' ' + to.code;
            if (benefit > 0) {
                totalLabel.innerHTML += ` <span class="text-[10px] text-emerald-400 font-black block mt-1">+${(benefit * 100).toFixed(1)}% BENEFICIO ${window.USER_LEVEL.toUpperCase()}</span>`;
            }
        }
    };

    if (selectEnvio) selectEnvio.onchange = updateCalc;
    if (selectRecibo) selectRecibo.onchange = updateCalc;
    if (inputMonto) inputMonto.oninput = updateCalc;

    // Form Submit
    const form = document.getElementById('orderForm');
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const btn = document.getElementById('btnConfirm');
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando...';

            const fromCode = selectEnvio.value;
            const toCode = selectRecibo.value;
            const amount = parseFloat(inputMonto.value);

            const from = CURRENCIES_LIST.find(c => c.code === fromCode);
            const to = CURRENCIES_LIST.find(c => c.code === toCode);
            const finalAmount = amount * (to.rate / from.rate);

            const now = new Date();
            const data = {
                id: 'SLX-' + Math.floor(Math.random() * 1000000).toString(16).toUpperCase(),
                fecha: now.toLocaleDateString('es-ES'),
                hora: now.toLocaleTimeString('es-ES'),
                moneda_envio: fromCode,
                moneda_recibo: toCode,
                monto_final: finalAmount,
                estado: 'PROCESANDO',
                user_id: window.USER_ID
            };

            try {
                const res = await fetch('admin/api/operations.php?action=create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const json = await res.json();

                if (json.success) {
                    // Redirect to WhatsApp
                    let wsMsg = `Hola Solex! Quiero concretar mi orden ${data.id}.%0A*Envío:* ${amount} ${fromCode}%0A*Recibo:* ${finalAmount.toFixed(2)} ${toCode}`;
                    if (window.SELECTED_ACCOUNT_DETAILS) {
                        wsMsg += `%0A%0A*Datos de recepción:*%0A${encodeURIComponent(window.SELECTED_ACCOUNT_DETAILS)}`;
                        delete window.SELECTED_ACCOUNT_DETAILS; // Clear after use
                    }
                    // Fixed Phone for Solex
                    const phone = "51921312381";
                    window.open(`https://wa.me/${phone}?text=${wsMsg}`, '_blank');

                    closeModal();
                    loadMyOperations();
                    form.reset();
                }
            } catch (err) {
                console.error(err);
                alert("Error al crear operación");
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Generar Ticket y Continuar';
            }
        };
    }
}

function openModal() {
    const modal = document.getElementById('modalOrder');
    if (modal) modal.classList.remove('hidden');
}

function closeModal() {
    const modal = document.getElementById('modalOrder');
    if (modal) modal.classList.add('hidden');
}

// --- Tab Navigation ---
function switchTab(tab) {
    const historyBtn = document.getElementById('tab-history');
    const accountsBtn = document.getElementById('tab-accounts');
    const historySec = document.getElementById('section-history');
    const accountsSec = document.getElementById('section-accounts');

    if (tab === 'history') {
        historySec.classList.remove('hidden');
        accountsSec.classList.add('hidden');
        historyBtn.classList.add('tab-active', 'text-white');
        historyBtn.classList.remove('text-slate-500');
        accountsBtn.classList.remove('tab-active', 'text-white');
        accountsBtn.classList.add('text-slate-500');
        loadMyOperations();
    } else {
        historySec.classList.add('hidden');
        accountsSec.classList.remove('hidden');
        accountsBtn.classList.add('tab-active', 'text-white');
        accountsBtn.classList.remove('text-slate-500');
        historyBtn.classList.remove('tab-active', 'text-white');
        historyBtn.classList.add('text-slate-500');
        loadMyAccounts();
    }
}

// --- Account Management (Agenda) ---
async function loadMyAccounts() {
    const listContainer = document.getElementById('accounts-list');
    if (!listContainer) return;

    listContainer.innerHTML = `
        <div class="col-span-full text-center py-20">
            <i class="fa-solid fa-circle-notch fa-spin text-4xl text-emerald-500/50"></i>
            <p class="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Sincronizando Agenda...</p>
        </div>
    `;

    try {
        const res = await fetch('admin/api/accounts.php?action=list');
        const json = await res.json();
        if (json.success) renderAccounts(json.data);
    } catch (e) {
        listContainer.innerHTML = '<div class="col-span-full text-center py-8 text-red-400">Error al conectar con el servidor</div>';
    }
}

function renderAccounts(accounts) {
    const listContainer = document.getElementById('accounts-list');
    if (accounts.length === 0) {
        listContainer.innerHTML = `
            <div class="col-span-full text-center py-20 border-2 border-dashed border-white/5 rounded-[2.5rem] bg-slate-900/20">
                <div class="w-20 h-20 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center mx-auto mb-6 text-slate-700">
                    <i class="fa-solid fa-address-book text-3xl"></i>
                </div>
                <h4 class="text-white font-black text-xl mb-2">Tu agenda está vacía</h4>
                <p class="text-slate-500 max-w-xs mx-auto text-sm">Guarda tus cuentas para realizar cambios en segundos sin volver a escribir datos.</p>
                <button onclick="openAccountModal()" class="mt-6 text-emerald-400 font-bold hover:underline">
                    Comenzar ahora <i class="fa-solid fa-arrow-right ml-2"></i>
                </button>
            </div>
        `;
        return;
    }

    let html = '';
    accounts.forEach(acc => {
        html += `
            <div class="glass card-glow p-6 rounded-[2rem] transition-all duration-500 group relative">
                <div class="flex justify-between items-start mb-6">
                    <div class="flex items-center gap-4">
                        <div class="w-14 h-14 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center text-2xl text-emerald-400 shadow-inner group-hover:scale-110 transition-transform">
                            <i class="fa-solid fa-vault"></i>
                        </div>
                        <div>
                            <h4 class="text-white font-black text-lg group-hover:text-emerald-400 transition-colors uppercase tracking-tight">${acc.alias}</h4>
                            <div class="flex items-center gap-2 mt-1">
                                <span class="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-black tracking-widest">${acc.currency}</span>
                                <span class="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">Verified Destination</span>
                            </div>
                        </div>
                    </div>
                    <button onclick="deleteAccount('${acc.id}')" class="w-10 h-10 flex items-center justify-center rounded-xl text-slate-700 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <div class="text-sm text-slate-400 font-medium bg-slate-950/50 p-5 rounded-2xl border border-white/5 leading-relaxed break-words font-mono">
                    ${acc.details.replace(/\n/g, '<br>')}
                </div>
                <div class="mt-6 pt-6 border-t border-white/5">
                    <button onclick="useAccount('${acc.id}')" class="w-full py-4 bg-white/5 hover:bg-emerald-500 text-white font-black rounded-xl transition-all duration-300 shadow-xl active:scale-95 flex items-center justify-center gap-2">
                        <i class="fa-solid fa-paper-plane text-xs"></i> Usar esta cuenta
                    </button>
                </div>
                <!-- Subtle decorative curve -->
                <div class="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            </div>
        `;
    });
    listContainer.innerHTML = html;
}

async function deleteAccount(id) {
    if (!confirm('¿Eliminar esta cuenta?')) return;
    try {
        await fetch('admin/api/accounts.php?action=delete', {
            method: 'DELETE',
            body: JSON.stringify({ id })
        });
        loadMyAccounts();
    } catch (e) { alert("Error al eliminar"); }
}

function initAccountForm() {
    const form = document.getElementById('accountForm');
    const select = document.getElementById('acc_currency');
    if (select) {
        let opt = '';
        CURRENCIES_LIST.forEach(c => opt += `<option value="${c.code}">${c.name}</option>`);
        select.innerHTML = opt;
    }

    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const btn = document.getElementById('btnSaveAccount');
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Guardando...';

            const data = {
                alias: document.getElementById('acc_alias').value,
                currency: document.getElementById('acc_currency').value,
                details: document.getElementById('acc_details').value
            };

            try {
                const res = await fetch('admin/api/accounts.php?action=create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if ((await res.json()).success) {
                    closeAccountModal();
                    loadMyAccounts();
                    form.reset();
                }
            } catch (e) { alert("Error al guardar"); }
            finally {
                btn.disabled = false;
                btn.innerHTML = '<i class="fa-solid fa-save mr-2"></i> Guardar en Agenda';
            }
        };
    }
}

function openAccountModal() { document.getElementById('modalAccount').classList.remove('hidden'); }
function closeAccountModal() { document.getElementById('modalAccount').classList.add('hidden'); }

function useAccount(id) {
    // Implement selection logic into order form
    // For now, just open modal and preset some info if possible
    openModal();
    // find account and set receiver currency
    fetch('admin/api/accounts.php?action=list')
        .then(r => r.json())
        .then(res => {
            const acc = res.data.find(a => a.id === id);
            if (acc) {
                document.getElementById('moneda_recibo').value = acc.currency;
                // update calc implicitly
                const event = new Event('change');
                document.getElementById('moneda_recibo').dispatchEvent(event);
                // Optionally store detail for WhatsApp
                window.SELECTED_ACCOUNT_DETAILS = acc.details;
            }
        });
}

async function loadMyOperations(page = 1) {
    const listContainer = document.getElementById('history-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<div class="text-center py-8 text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Cargando historial...</div>';

    try {
        const res = await fetch(`admin/api/operations.php?action=list&page=${page}&limit=10`);
        const json = await res.json();

        if (json.success) {
            renderHistory(json.data);
            renderPagination(json.pagination, 'history');
        } else {
            listContainer.innerHTML = `<div class="text-center py-8 text-red-400">Error: ${json.error || 'No se pudieron cargar los datos'}</div>`;
        }
    } catch (e) {
        console.error(e);
        listContainer.innerHTML = '<div class="text-center py-8 text-slate-500">Sin conexión</div>';
    }
}

function renderPagination(nav, type) {
    const containerId = type === 'history' ? 'pagination-history' : 'pagination-accounts';
    const container = document.getElementById(containerId);
    if (!container) return;

    if (nav.pages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = `
        <div class="flex items-center justify-center gap-4 mt-8 pb-4">
            <button onclick="${type === 'history' ? 'loadMyOperations' : 'loadMyAccounts'}(${nav.page - 1})" 
                    ${nav.page <= 1 ? 'disabled' : ''} 
                    class="p-2 px-4 rounded-lg bg-slate-800 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition">
                <i class="fa-solid fa-chevron-left mr-2"></i> Anterior
            </button>
            <span class="text-slate-400 text-sm font-bold">Página ${nav.page} de ${nav.pages}</span>
            <button onclick="${type === 'history' ? 'loadMyOperations' : 'loadMyAccounts'}(${nav.page + 1})" 
                    ${nav.page >= nav.pages ? 'disabled' : ''} 
                    class="p-2 px-4 rounded-lg bg-slate-800 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition">
                Siguiente <i class="fa-solid fa-chevron-right ml-2"></i>
            </button>
        </div>
    `;
    container.innerHTML = html;
}

async function renderHistory(operations) {
    const listContainer = document.getElementById('history-list');

    if (operations.length === 0) {
        listContainer.innerHTML = `
            <div class="text-center py-20 border-2 border-dashed border-white/5 rounded-[2.5rem] bg-slate-900/20">
                <div class="w-20 h-20 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center mx-auto mb-6 text-slate-700">
                    <i class="fa-solid fa-receipt text-3xl"></i>
                </div>
                <h4 class="text-white font-black text-xl mb-2">No hay movimientos</h4>
                <p class="text-slate-500 max-w-xs mx-auto text-sm">Tus operaciones aparecerán aquí en cuanto realices tu primera cotización.</p>
            </div>
        `;
        return;
    }

    const getIcon = (code) => {
        const map = {
            'PP': 'img/simulador/usa.png',
            'USDT': 'img/simulador/usa.png',
            'PEN': 'img/simulador/peru.png',
            'BS': 'img/simulador/venezuela.png',
            'COP': 'img/simulador/col.png',
            'CLP': 'img/simulador/chile.png',
            'ARS': 'img/simulador/argentina.png'
        };
        const src = map[code] || 'img/simulador/usa.png';
        return `<img src="${src}" class="w-7 h-7 rounded-full object-cover border-2 border-slate-700 shadow-lg">`;
    };

    let html = '';
    operations.forEach(op => {
        const isCompleted = op.estado === 'FINALIZADO';
        let statusClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        let statusIcon = 'fa-clock';

        if (isCompleted) {
            statusClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            statusIcon = 'fa-check-circle';
        } else if (op.estado === 'CANCELADO') {
            statusClass = 'bg-red-500/10 text-red-400 border-red-500/20';
            statusIcon = 'fa-circle-xmark';
        }

        const montoF = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(op.monto_final || 0);

        html += `
            <div class="glass card-glow group relative p-6 sm:p-8 rounded-[2.5rem] transition-all duration-500">
                <div class="flex flex-col lg:flex-row justify-between items-center gap-8">
                    
                    <div class="flex items-center gap-6 w-full lg:w-auto">
                        <div class="hidden sm:flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-slate-950 border border-white/5 text-slate-500 shadow-inner group-hover:border-emerald-500/30 transition-colors">
                             <span class="text-lg font-black text-white leading-none">${op.fecha.split('/')[0]}</span>
                             <span class="text-[9px] uppercase font-black tracking-widest mt-1 opacity-50">ENE</span> 
                        </div>
                        
                        <div class="flex-1">
                            <div class="flex items-center gap-3 mb-1">
                                <span class="text-white font-black text-xl tracking-tighter">${op.id}</span>
                                <span class="px-3 py-1 rounded-full text-[10px] font-black tracking-widest border uppercase ${statusClass}">
                                    <i class="fa-solid ${statusIcon} mr-1.5"></i> ${op.estado}
                                </span>
                            </div>
                            <div class="text-slate-500 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                                <span>${op.fecha}</span>
                                <span class="w-1 h-1 rounded-full bg-slate-800"></span>
                                <span>${op.hora}</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex items-center justify-center gap-5 bg-slate-950/50 px-8 py-4 rounded-[1.5rem] border border-white/5 w-full lg:w-auto shadow-inner">
                        <div class="flex flex-col items-center gap-1">
                            ${getIcon(op.moneda_envio)} 
                            <span class="font-black text-xs text-slate-400 tracking-widest">${op.moneda_envio}</span>
                        </div>
                        <div class="flex flex-col items-center">
                            <i class="fa-solid fa-chevron-right text-slate-700 text-xs animate-pulse"></i>
                        </div>
                        <div class="flex flex-col items-center gap-1">
                            ${getIcon(op.moneda_recibo)}
                            <span class="font-black text-xs text-emerald-400 tracking-widest">${op.moneda_recibo}</span>
                        </div>
                    </div>

                    <div class="text-center lg:text-right w-full lg:w-40 border-t lg:border-t-0 lg:border-l border-white/5 pt-6 lg:pt-0 lg:pl-8">
                        <p class="text-slate-500 text-[10px] uppercase font-black tracking-[0.2em] mb-1">Monto Final</p>
                        <p class="text-white font-black text-3xl tracking-tighter group-hover:text-emerald-400 transition-colors">${montoF}</p>
                    </div>

                </div>
                <!-- Hover decoration -->
                <div class="absolute inset-0 rounded-[2.5rem] bg-gradient-to-r from-emerald-500/0 via-emerald-500/[0.02] to-emerald-500/0 opacity-0 group-hover:opacity-100 transition duration-1000 pointer-events-none"></div>
            </div>
        `;
    });

    listContainer.innerHTML = html;
}

function renderUserLevelBadge(level) {
    const container = document.getElementById('user-level-container');
    if (!container) return;

    const levels = {
        'unverified': { label: 'No Verificado', classes: 'from-slate-700 to-slate-900 border border-white/5', icon: 'fa-user-slash' },
        'bronce': { label: 'Bronce', classes: 'from-orange-400 to-orange-600', icon: 'fa-certificate' },
        'plata': { label: 'Plata', classes: 'from-slate-300 to-slate-500', icon: 'fa-shield-halved' },
        'oro': { label: 'Oro', classes: 'from-amber-400 to-amber-600', icon: 'fa-crown' },
        'platino': { label: 'Platino', classes: 'from-indigo-400 to-indigo-600', icon: 'fa-gem' },
        'diamante': { label: 'Diamante', classes: 'from-cyan-400 to-cyan-600', icon: 'fa-bolt-lightning' }
    };

    const l = levels[level] || levels.unverified;
    container.innerHTML = `
        <div class="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${l.classes} text-white text-[10px] font-black uppercase tracking-widest shadow-lg">
            <i class="fa-solid ${l.icon}"></i>
            <span>${l.label}</span>
        </div>
    `;
}

// --- Settings & Profile ---
function openSettingsModal() {
    const modal = document.getElementById('modalSettings');
    if (modal) {
        modal.classList.remove('hidden');
        // Pre-fill with session data if available (or fetch)
        document.getElementById('set_name').value = window.USER_NAME || '';
    }
}

function closeSettingsModal() {
    const modal = document.getElementById('modalSettings');
    if (modal) modal.classList.add('hidden');
}

function initSettingsForms() {
    const infoForm = document.getElementById('settingsForm');
    if (infoForm) {
        infoForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = document.getElementById('btnUpdateInfo');
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Guardando...';

            const data = {
                nombre: document.getElementById('set_name').value,
                whatsapp: document.getElementById('set_whatsapp').value
            };

            try {
                const res = await fetch('admin/api/profile.php?action=update_info', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const json = await res.json();
                if (json.success) {
                    alert("Perfil actualizado correctamente");
                    location.reload();
                } else {
                    alert(json.error || "Error al actualizar");
                }
            } catch (err) {
                alert("Error de conexión");
            } finally {
                btn.disabled = false;
                btn.innerHTML = 'Guardar Cambios';
            }
        };
    }

    const passForm = document.getElementById('passwordForm');
    if (passForm) {
        passForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = document.getElementById('btnUpdatePass');
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando...';

            const data = {
                old_password: document.getElementById('set_old_pass').value,
                new_password: document.getElementById('set_new_pass').value
            };

            try {
                const res = await fetch('admin/api/profile.php?action=change_password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const json = await res.json();
                if (json.success) {
                    alert("Contraseña actualizada correctamente");
                    passForm.reset();
                } else {
                    alert(json.error || "Error al actualizar contraseña");
                }
            } catch (err) {
                alert("Error de conexión");
            } finally {
                btn.disabled = false;
                btn.innerHTML = 'Actualizar Contraseña';
            }
        };
    }
}

function sendVerificationTicket() {
    const phone = "51921312381";
    const msg = `Hola Solex! Soy ${window.USER_NAME} y quiero verificar mi cuenta para subir de nivel y obtener beneficios. Mi ID es ${window.USER_ID}.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// Add to DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    initSettingsForms();
});
