// Data Loader for Solex Frontend

document.addEventListener('DOMContentLoaded', () => {
    loadOperations();
    loadTestimonials();
    loadPaymentMethods();
});

// Load and Render Operations
async function loadOperations() {
    const container = document.getElementById('operations-container');
    if (!container) return;

    try {
        // In a real scenario, this would point to the API, but for static/local simulation often we read the JSON directly
        // However, since we created a PHP API, we should use it if the server supports PHP.
        // If not, we fall back to reading JSON directly if possible, or just the API.
        // Let's assume PHP is running.
        const response = await fetch('admin/api/operations.php?action=list&public=true');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            renderOperations(result.data, container);
        } else {
            container.innerHTML = '<div class="text-center text-slate-500 py-4">No hay operaciones recientes</div>';
        }
    } catch (error) {
        console.error('Error loading operations:', error);
        // Fallback to static or empty
        container.innerHTML = '<div class="text-center text-slate-500 py-4">Información no disponible temporalmente</div>';
    }
}

function renderOperations(operations, container) {
    const html = operations.slice(0, 5).map(op => `
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors">
            <!-- Icono y ID -->
            <div class="md:col-span-3 flex items-center gap-4">
                <div class="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400">
                    <i class="fa-solid fa-receipt"></i>
                </div>
                <div>
                    <span class="block text-white font-bold text-sm tracking-widest">${op.id}</span>
                    <span class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">REF. OPERACIÓN</span>
                </div>
            </div>

            <!-- Fecha -->
            <div class="md:col-span-3">
                <span class="block text-white font-bold text-sm">${op.fecha}</span>
                <span class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">${op.hora}</span>
            </div>

            <!-- Cambio -->
            <div class="md:col-span-3 flex items-center gap-3">
                <div class="flex items-center gap-2">
                    <img src="img/simulador/${getFlagName(op.moneda_envio)}.png" class="w-5 h-3.5 rounded-sm object-cover" onerror="this.src='img/simulador/usa.png'">
                    <span class="text-[10px] font-black text-slate-400">${op.moneda_envio}</span>
                </div>
                <i class="fa-solid fa-arrow-right text-slate-600 text-xs"></i>
                <div class="flex items-center gap-2">
                    <span class="text-[10px] font-black text-emerald-500">${op.moneda_recibo}</span>
                </div>
            </div>

            <!-- Monto y Estado -->
            <div class="md:col-span-3 flex justify-between items-center">
                <div class="text-right mr-4">
                    <span class="block text-white font-bold text-sm track-wider">${formatMoney(op.monto_final, op.moneda_recibo)}</span>
                    <span class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">MONTO RECIBIDO</span>
                </div>
                <span class="${getStatusClass(op.estado)} text-[9px] font-black px-3 py-1.5 rounded-full border border-current bg-opacity-10 backdrop-blur-sm uppercase tracking-wider">
                    ${op.estado}
                </span>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

// Load and Render Testimonials
async function loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    try {
        const response = await fetch('admin/api/testimonials.php?action=list');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            renderTestimonials(result.data, container);
        }
    } catch (error) {
        console.error('Error loading testimonials:', error);
    }
}

function renderTestimonials(testimonials, container) {
    const html = testimonials.map(t => `
        <div class="bg-[#0f172a]/40 backdrop-blur-md border border-white/5 rounded-[2rem] p-8 hover:border-emerald-500/30 transition-all hover:-translate-y-1 duration-300">
            <div class="flex items-center gap-4 mb-6">
                <div class="relative">
                    <img src="${t.foto}" alt="${t.nombre}" class="w-14 h-14 rounded-full object-cover border-2 border-emerald-500/20">
                    <div class="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-[#0f172a]">
                        <i class="fa-solid fa-quote-right text-[8px] text-white"></i>
                    </div>
                </div>
                <div>
                    <h4 class="text-white font-bold text-lg leading-none mb-1">${t.nombre}</h4>
                    <span class="text-[9px] text-emerald-500 font-black uppercase tracking-[0.15em]">${t.ubicacion}</span>
                </div>
            </div>
            
            <p class="text-slate-400 text-sm leading-relaxed italic mb-6">"${t.testimonio}"</p>
            
            <div class="flex gap-1">
                ${renderStars(t.calificacion)}
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

// Load and Render Payment Methods
async function loadPaymentMethods() {
    const container = document.getElementById('payment-methods-container');
    if (!container) return;

    try {
        const response = await fetch('admin/api/payment-methods.php?action=list');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            renderPaymentMethods(result.data, container);
        }
    } catch (error) {
        console.error('Error loading payment methods:', error);
    }
}

function renderPaymentMethods(methods, container) {
    // Filter only active methods
    const activeMethods = methods.filter(m => m.activo);

    // Duplicar para el efecto marquee infinito si son pocos
    const displayMethods = [...activeMethods, ...activeMethods];

    const html = displayMethods.map(m => `
        <div class="flex items-center gap-4 px-8 py-4 bg-white/[0.02] border border-white/5 rounded-full hover:bg-white/[0.05] hover:border-emerald-500/20 transition-all group min-w-[200px]">
            <i class="${m.icono} text-xl transition-transform group-hover:scale-110" style="color: ${m.color}"></i>
            <span class="text-white font-bold text-sm tracking-wider uppercase">${m.nombre}</span>
        </div>
    `).join('');

    container.innerHTML = html;
}

// Helpers
function getFlagName(currencyCode) {
    const map = {
        'PP': 'usa',
        'PEN': 'peru',
        'CLP': 'chile',
        'COP': 'col',
        'USDT': 'brasil',
        'ARS': 'argentina',
        'VES': 'venezuela',
        'VEF': 'venezuela'
    };
    return map[currencyCode] || 'usa';
}

function getStatusClass(status) {
    switch (status) {
        case 'FINALIZADO': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
        case 'PROCESANDO': return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
        case 'PENDIENTE': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
        default: return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
}

function formatMoney(amount, currency) {
    // Simple formatter, you might want to use Intl.NumberFormat
    const symbol = currency === 'PEN' ? 'S/' : (currency === 'VES' || currency === 'VEF' ? 'Bs.' : '$');
    return `${symbol} ${parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}

function renderStars(count) {
    let html = '';
    for (let i = 0; i < 5; i++) {
        if (i < count) {
            html += '<i class="fa-solid fa-star text-emerald-500 text-[10px]"></i>';
        } else {
            html += '<i class="fa-solid fa-star text-slate-700 text-[10px]"></i>';
        }
    }
    return html;
}
