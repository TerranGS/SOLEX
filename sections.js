// Secciones adicionales del diseño
document.addEventListener('DOMContentLoaded', function () {
    const main = document.querySelector('main');

    // HTML de las secciones restantes
    const sectionsHTML = `
        <!-- MÉTODOS DE PAGO -->
        <section class="py-32 relative overflow-hidden bg-slate-900/10 border-y border-white/5">
            <div class="max-w-7xl mx-auto px-6 mb-16 text-center">
                <p class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.8em] mb-4">ECOSISTEMA FINANCIERO</p>
                <h4 class="text-3xl md:text-4xl font-black text-white tracking-tighter">Pasarelas de Pago de Clase Mundial</h4>
            </div>
            
            <div class="flex whitespace-nowrap animate-payment-marquee" id="payment-methods-marquee">
                <!-- Se carga dinámicamente desde JSON -->
                <div class="text-center w-full text-slate-500 py-8">Cargando métodos de pago...</div>
            </div>
        </section>


        <!-- HISTORIAL DE TRANSACCIONES -->
        <section id="history" class="py-72 relative bg-slate-900/5">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col lg:flex-row lg:items-end justify-between mb-24 gap-10">
                    <div class="space-y-6">
                        <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[9px] font-black uppercase tracking-[0.3em] border border-emerald-500/20">
                            <i class="fa-solid fa-list-check"></i> Registro de Actividad
                        </div>
                        <h2 class="text-5xl font-black text-white tracking-tighter">Mis <span class="text-slate-500">Operaciones</span></h2>
                        <p class="text-slate-400 font-medium max-w-lg leading-relaxed">Monitorea en tiempo real el progreso de tus envíos de remesas y cambios de divisas con transparencia total.</p>
                    </div>

                </div>

                <!-- Tabla Desktop -->
                <div class="glass-card rounded-[3.5rem] border border-white/5 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.4)] hidden lg:block">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left">
                            <thead>
                                <tr class="bg-slate-900/60 border-b border-white/5">
                                    <th class="px-12 py-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">REF. OPERACIÓN</th>
                                    <th class="px-12 py-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">FECHA / HORA</th>
                                    <th class="px-12 py-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">DETALLE DE CAMBIO</th>
                                    <th class="px-12 py-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">VALOR FINAL</th>
                                    <th class="px-12 py-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">ESTADO ACTUAL</th>
                                </tr>
                            </thead>
                            <tbody id="frontend-operations-table" class="divide-y divide-white/5">
                                <!-- Se carga dinámicamente -->
                                <tr>
                                    <td colspan="5" class="px-12 py-10 text-center text-slate-500 font-medium">Cargando operaciones...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Cards Móviles -->
                <div id="frontend-operations-mobile" class="lg:hidden space-y-4">
                    <div class="text-center text-slate-500 py-8">Cargando operaciones...</div>
                </div>
            </div>
        </section>

        <!-- GUÍA DE USUARIO -->
        <section id="guide" class="py-72 relative overflow-hidden bg-slate-950/20">
            <div class="max-w-7xl mx-auto px-6">
                <div class="text-center mb-36 space-y-6">
                    <div class="inline-flex items-center gap-4 px-5 py-2 bg-emerald-500/5 text-emerald-400 rounded-full text-[9px] font-black uppercase tracking-[0.4em] border border-emerald-500/20">
                        PROTOCOLOS DE OPERACIÓN
                    </div>
                    <h2 class="text-6xl md:text-[5.5rem] font-black text-white tracking-tighter leading-none">
                        Cambio Express <br> en <span class="text-emerald-500 italic">4 simples pasos.</span>
                    </h2>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    <!-- Paso 1 -->
                    <div class="glass-card p-14 rounded-[4rem] border border-white/5 transition-all duration-700 hover:-translate-y-6 flex flex-col h-full">
                        <div class="flex justify-between items-start mb-16">
                            <span class="text-6xl font-black leading-none opacity-10 text-slate-600">01</span>
                            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl border shadow-2xl bg-slate-900 text-emerald-400 border-white/10">
                                <i class="fa-solid fa-calculator"></i>
                            </div>
                        </div>
                        <h3 class="text-2xl font-black mb-6 text-white">Cotiza tu cambio</h3>
                        <p class="text-slate-500 text-sm leading-relaxed font-medium mb-10">
                            Utiliza nuestra calculadora inteligente para ver la tasa real y el monto final que recibirás sin comisiones sorpresa.
                        </p>
                    </div>

                    <!-- Paso 2 - ESPECIAL -->
                    <div class="glass-card p-14 rounded-[4rem] border border-emerald-500/40 bg-emerald-500/5 transition-all duration-700 hover:-translate-y-6 flex flex-col h-full">
                        <div class="flex justify-between items-start mb-16">
                            <span class="text-6xl font-black leading-none opacity-10 text-emerald-400">02</span>
                            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl border shadow-2xl bg-emerald-500 text-white border-emerald-400">
                                <i class="fa-solid fa-user-plus text-emerald-400"></i>
                            </div>
                        </div>
                        <h3 class="text-2xl font-black mb-6 text-emerald-400">Regístrate (Opcional)</h3>
                        <p class="text-slate-500 text-sm leading-relaxed font-medium mb-10">
                            ¡Obtén hasta un 5% adicional! Al realizar la operación con tu cuenta registrada, premiamos tu fidelidad con tasas preferenciales.
                        </p>
                        <div class="mt-auto">
                            <span class="inline-block px-6 py-3 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-full uppercase tracking-widest border border-emerald-500/20">
                                +5% BENEFICIO FIDELIDAD
                            </span>
                        </div>
                    </div>

                    <!-- Paso 3 -->
                    <div class="glass-card p-14 rounded-[4rem] border border-white/5 transition-all duration-700 hover:-translate-y-6 flex flex-col h-full">
                        <div class="flex justify-between items-start mb-16">
                            <span class="text-6xl font-black leading-none opacity-10 text-slate-600">03</span>
                            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl border shadow-2xl bg-slate-900 text-emerald-400 border-white/10">
                                <i class="fa-brands fa-whatsapp"></i>
                            </div>
                        </div>
                        <h3 class="text-2xl font-black mb-6 text-white">Realiza el pago</h3>
                        <p class="text-slate-500 text-sm leading-relaxed font-medium mb-10">
                            Al iniciar la operación serás redirigido a WhatsApp. Envía tu comprobante a nuestro equipo para procesar el cambio.
                        </p>
                    </div>

                    <!-- Paso 4 -->
                    <div class="glass-card p-14 rounded-[4rem] border border-white/5 transition-all duration-700 hover:-translate-y-6 flex flex-col h-full">
                        <div class="flex justify-between items-start mb-16">
                            <span class="text-6xl font-black leading-none opacity-10 text-slate-600">04</span>
                            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl border shadow-2xl bg-slate-900 text-emerald-400 border-white/10">
                                <i class="fa-solid fa-wallet"></i>
                            </div>
                        </div>
                        <h3 class="text-2xl font-black mb-6 text-white">Recibe tus fondos</h3>
                        <p class="text-slate-500 text-sm leading-relaxed font-medium mb-10">
                            ¡Listo! En pocos minutos recibirás el dinero en tu cuenta de destino. Rápido, seguro y garantizado.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- TESTIMONIOS -->
        <section id="testimonials" class="py-32 relative bg-slate-900/5">
            <div class="max-w-7xl mx-auto px-6 mb-16 text-center">
                <p class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] mb-4">RESEÑAS VERIFICADAS</p>
                <h2 class="text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight">Lo que dicen <br> <span class="text-slate-500">nuestros usuarios.</span></h2>
            </div>
            <div class="flex whitespace-nowrap animate-testimonial-slider" id="testimonials-container">
                <!-- Se carga dinámicamente -->
                <div class="text-center w-full text-slate-500 py-8">Cargando testimonios...</div>
            </div>
        </section>

        <!-- FOOTER -->
        <footer class="bg-[#01040f] py-40 border-t border-white/5 relative z-10">
            <div class="max-w-7xl mx-auto px-10">
                <div class="grid grid-cols-1 md:grid-cols-12 gap-20 mb-32">
                    <div class="md:col-span-5 space-y-12">
                        <div class="flex items-center gap-5">
                            <div class="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white border border-white/10 shadow-2xl">
                                <i class="fa-solid fa-money-bill-transfer text-2xl"></i>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-3xl font-black text-white tracking-tighter">SOLEX</span>
                                <span class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">Protocol V3.1</span>
                            </div>
                        </div>
                        <p class="text-slate-500 text-xl leading-relaxed font-medium max-w-md">
                            El estándar de infraestructura para la transferencia de activos digitales en Latinoamérica. Rapidez, seguridad y transparencia radical.
                        </p>
                    </div>
                    
                    <div class="md:col-span-2">
                        <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-white mb-12">OPERACIÓN</h4>
                        <ul class="space-y-8 text-sm font-bold text-slate-500">
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Calculadora</a></li>
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Tasas VIP</a></li>
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Seguridad</a></li>
                        </ul>
                    </div>
                    
                    <div class="md:col-span-2">
                        <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-white mb-12">SOPORTE</h4>
                        <ul class="space-y-8 text-sm font-bold text-slate-500">
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Documentación</a></li>
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Términos</a></li>
                            <li><a href="#" class="hover:text-emerald-400 transition-all">Ayuda</a></li>
                        </ul>
                    </div>

                    <div class="md:col-span-3">
                        <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-white mb-12">ESTADO DE RED</h4>
                        <div class="p-8 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/10 space-y-4">
                            <div class="flex items-center justify-between">
                                <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">SISTEMA</span>
                                <span class="text-[9px] font-black text-emerald-500 uppercase">ONLINE</span>
                            </div>
                            <div class="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div class="h-full bg-emerald-500 w-[99%] shadow-[0_0_10px_#10b981]"></div>
                            </div>
                            <p class="text-[10px] text-slate-600 font-bold uppercase tracking-tight">LATENCIA PROMEDIO: 45MS</p>
                        </div>
                    </div>
                </div>
                <div class="pt-20 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10">
                    <span class="text-[10px] font-black text-slate-700 uppercase tracking-[0.6em]">© 2025 SOLEX ONYX PROTOCOL. ALL RIGHTS RESERVED.</span>
                    <div class="flex gap-10 text-slate-700 text-lg">
                        <i class="fa-brands fa-whatsapp hover:text-emerald-500 transition-colors cursor-pointer"></i>
                        <i class="fa-brands fa-instagram hover:text-emerald-500 transition-colors cursor-pointer"></i>
                        <i class="fa-brands fa-twitter hover:text-emerald-500 transition-colors cursor-pointer"></i>
                    </div>
                </div>
            </div>
        </footer>

        <!-- CHATBOT FLOTANTE -->
        <div class="fixed bottom-10 right-10 z-50">
            <button class="group relative">
                <div class="absolute -inset-4 bg-emerald-600/30 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div class="relative bg-white text-slate-900 w-16 h-16 rounded-2xl flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all transform hover:scale-110 active:scale-95 hover:bg-emerald-600 hover:text-white border border-white/10">
                    <i class="fa-solid fa-headset text-xl"></i>
                    <span class="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#020617] animate-pulse"></span>
                </div>
            </button>
        </div>
    `;

    // Insertar antes del cierre del main
    main.insertAdjacentHTML('beforeend', sectionsHTML);

    // Cargar métodos de pago desde JSON
    loadPaymentMethodsFromJSON();

    // Cargar testimonios desde JSON
    loadTestimonialsFromJSON();

    // Cargar operaciones desde JSON
    loadOperationsFromJSON();
});

// Función para cargar métodos de pago (intenta API, luego JSON, luego fallback)
async function loadPaymentMethodsFromJSON() {
    const container = document.getElementById('payment-methods-marquee');
    if (!container) return;

    let methods = null;

    // Intentar cargar desde la API PHP primero (si hay servidor)
    try {
        const apiResponse = await fetch('admin/api/payment-methods.php?action=list');
        const apiResult = await apiResponse.json();
        if (apiResult.success && apiResult.data) {
            methods = apiResult.data;
        }
    } catch (e) {
        console.log('API no disponible, intentando JSON directo...');
    }

    // Si no hay API, intentar JSON directo
    if (!methods) {
        try {
            const jsonResponse = await fetch('data/payment_methods.json');
            methods = await jsonResponse.json();
        } catch (e) {
            console.log('JSON no disponible, usando fallback...');
        }
    }

    // Renderizar si hay datos
    if (methods && methods.length > 0) {
        const activeMethods = methods.filter(m => m.activo !== false);
        container.innerHTML = activeMethods.map(m => `
            <div class="inline-flex items-center gap-6 px-10 py-8 glass-card rounded-[2.5rem] mx-6 border-white/10 hover:border-emerald-500/40 transition-all duration-500 cursor-default">
                ${m.imagen ? `
                    <img src="${m.imagen}" alt="${m.nombre}" class="w-12 h-12 rounded-full object-contain"
                         onerror="this.style.display='none'; document.getElementById('icon-' + ${m.id}).style.display='flex'">
                    <div id="icon-${m.id}" class="text-4xl hidden items-center justify-center w-12 h-12" style="color: ${m.color || '#10b981'}">
                        <i class="${m.icono || 'fa-solid fa-circle'}"></i>
                    </div>
                ` : `
                    <div class="text-4xl" style="color: ${m.color || '#10b981'}">
                        <i class="${m.icono || 'fa-solid fa-circle'}"></i>
                    </div>
                `}
                <div class="flex flex-col">
                    <span class="text-lg font-black text-white tracking-tight">${m.nombre}</span>
                    <span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${m.descripcion || 'Liquidación Inmediata'}</span>
                </div>
            </div>
        `).join('');
    } else {
        // Fallback estático
        container.innerHTML = `
            <div class="inline-flex items-center gap-6 px-10 py-8 glass-card rounded-[2.5rem] mx-6 border-white/10 hover:border-emerald-500/40 transition-all duration-500 cursor-default">
                <div class="text-4xl" style="color: #0070ba"><i class="fa-brands fa-paypal"></i></div>
                <div class="flex flex-col">
                    <span class="text-lg font-black text-white">Paypal</span>
                    <span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Transferencias rápidas</span>
                </div>
            </div>
            <div class="inline-flex items-center gap-6 px-10 py-8 glass-card rounded-[2.5rem] mx-6 border-white/10 hover:border-emerald-500/40 transition-all duration-500 cursor-default">
                <div class="text-4xl" style="color: #6d1ed4"><i class="fa-solid fa-bolt"></i></div>
                <div class="flex flex-col">
                    <span class="text-lg font-black text-white">Zelle</span>
                    <span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Pagos instantáneos</span>
                </div>
            </div>
            <div class="inline-flex items-center gap-6 px-10 py-8 glass-card rounded-[2.5rem] mx-6 border-white/10 hover:border-emerald-500/40 transition-all duration-500 cursor-default">
                <img src="https://cerberusperu.com/wp-content/uploads/2022/03/logo-yape-cerberus.png" alt="Yape" class="w-12 h-12 rounded-full object-contain">
                <div class="flex flex-col">
                    <span class="text-lg font-black text-white">Yape</span>
                    <span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Billetera peruana</span>
                </div>
            </div>
        `;
    }
}

// Función para cargar testimonios (intenta API, luego JSON)
async function loadTestimonialsFromJSON() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    let testimonials = null;

    try {
        const apiResponse = await fetch('admin/api/testimonials.php?action=list');
        const apiResult = await apiResponse.json();
        if (apiResult.success && apiResult.data) {
            testimonials = apiResult.data;
        }
    } catch (e) {
        console.log('API Testimonios no disponible');
    }

    if (!testimonials) {
        try {
            const jsonResponse = await fetch('data/testimonials.json');
            testimonials = await jsonResponse.json();
        } catch (e) {
            console.log('JSON Testimonios no disponible');
        }
    }

    if (testimonials && testimonials.length > 0) {
        const activeTestimonials = testimonials.filter(t => t.activo !== false);
        container.innerHTML = activeTestimonials.map(t => {
            const stars = Array(parseInt(t.calificacion || 5)).fill('<i class="fa-solid fa-star"></i>').join('');
            return `
                <div class="inline-block w-[380px] whitespace-normal mx-4">
                    <div class="glass-card p-10 rounded-[2.5rem] border border-white/5 relative h-full flex flex-col shadow-2xl">
                        <div class="flex items-center gap-4 mb-8">
                            <img src="${t.foto}" alt="${t.nombre}" class="w-14 h-14 rounded-2xl border-2 border-white/10 shadow-xl object-cover"
                                 onerror="this.src='https://i.pravatar.cc/150?u=${t.id}'">
                            <div>
                                <h5 class="font-black text-white text-lg tracking-tight">${t.nombre}</h5>
                                <p class="text-[8px] font-bold text-emerald-500 uppercase tracking-widest mt-0.5">${t.ubicacion}</p>
                            </div>
                        </div>
                        <p class="text-slate-400 text-base leading-relaxed font-medium mb-8 italic opacity-80">"${t.testimonio}"</p>
                        <div class="flex gap-1.5 text-emerald-500 text-[10px] mt-auto">
                            ${stars}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        // Fallback: mostrar mensaje vacío o dejar el loading
        container.innerHTML = '<div class="text-center w-full text-slate-500 py-8">No hay testimonios disponibles en este momento.</div>';
    }
}

const CURRENCIES = {
    'PP': { icon: '<img src="img/simulador/usa.png" class="w-5 h-5 rounded-full object-cover">', name: 'PAYPAL' },
    'USDT': { icon: '<img src="img/simulador/brasil.png" class="w-5 h-5 rounded-full object-cover">', name: 'USDT' },
    'PEN': { icon: '<img src="img/simulador/peru.png" class="w-5 h-5 rounded-full object-cover">', name: 'PEN' },
    'VEF': { icon: '<img src="img/simulador/venezuela.png" class="w-5 h-5 rounded-full object-cover">', name: 'VES' },
    'COP': { icon: '<img src="img/simulador/col.png" class="w-5 h-5 rounded-full object-cover">', name: 'COP' },
    'CLP': { icon: '<img src="img/simulador/chile.png" class="w-5 h-5 rounded-full object-cover">', name: 'CLP' },
    'ARS': { icon: '<img src="img/simulador/argentina.png" class="w-5 h-5 rounded-full object-cover">', name: 'ARS' },
    'USD': { icon: '<img src="img/simulador/usa.png" class="w-5 h-5 rounded-full object-cover">', name: 'USD' }
};

// Función para cargar operaciones con paginación
async function loadOperationsFromJSON() {
    const tableBody = document.getElementById('frontend-operations-table');
    if (!tableBody) return;

    let operations = [];

    try {
        const apiResponse = await fetch('admin/api/operations.php?action=list&public=true');
        const apiResult = await apiResponse.json();
        if (apiResult.success && apiResult.data) {
            operations = apiResult.data;
        }
    } catch (e) {
        console.log('API Ops error');
    }

    if (!operations || operations.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="px-12 py-10 text-center text-slate-500 font-medium">No hay operaciones públicas recientes.</td></tr>';
        return;
    }

    // 1. El backend ya ordena de más reciente a más antiguo (array_reverse en PHP)
    // No hacemos reverse aquí para mantener ese orden.

    // 2. Limitar a 50 operaciones (10 páginas)
    const MAX_ITEMS = 50;
    const allOperations = operations.slice(0, MAX_ITEMS);

    // 3. Sistema de Paginación
    const ITEMS_PER_PAGE = 5;
    let currentPage = 1;
    const totalPages = Math.ceil(allOperations.length / ITEMS_PER_PAGE);

    const renderPage = (page) => {
        currentPage = page;
        const start = (page - 1) * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const pageItems = allOperations.slice(start, end);

        tableBody.innerHTML = pageItems.map(op => {
            const sendCurr = CURRENCIES[op.moneda_envio] || { icon: '💱', name: op.moneda_envio };
            const recvCurr = CURRENCIES[op.moneda_recibo] || { icon: '💱', name: op.moneda_recibo };

            const isProcessing = op.estado === 'PROCESANDO';
            const statusClass = isProcessing
                ? 'text-sky-400 bg-sky-500/10 border-sky-500/20 animate-pulse'
                : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

            const statusIcon = isProcessing ? '<span class="w-1 h-1 bg-current rounded-full animate-ping"></span>' : '';

            // Formato de moneda para monto
            const monto = (typeof op.monto_final === 'number') ? op.monto_final : parseFloat(op.monto_final.replace(/[^0-9.-]+/g, ""));
            const montoFormatted = isNaN(monto) ? op.monto_final : monto.toLocaleString(undefined, { minimumFractionDigits: 2 });

            // IDs de moneda para el texto (ej. S/, Bs., $)
            let symbol = "";
            // Lógica simple de símbolo
            if (op.moneda_recibo === 'PEN') symbol = 'S/';
            else if (op.moneda_recibo === 'USD' || op.moneda_recibo === 'PP' || op.moneda_recibo === 'USDT') symbol = '$';
            else if (op.moneda_recibo === 'VEF' || op.moneda_recibo === 'VES') symbol = 'Bs.';
            else symbol = '';

            return `
                <tr class="hover:bg-white/[0.03] transition-all group cursor-pointer animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <td class="px-12 py-10">
                        <div class="flex items-center gap-4">
                            <div class="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center text-slate-600">
                                <i class="fa-solid fa-receipt text-[10px]"></i>
                            </div>
                            <span class="mono-font text-xs font-black text-white">${op.id}</span>
                        </div>
                    </td>
                    <td class="px-12 py-10">
                        <div class="flex flex-col">
                            <span class="text-sm font-bold text-slate-300">${op.fecha}</span>
                            <span class="mono-font text-[10px] text-slate-600 uppercase mt-0.5">${op.hora}</span>
                        </div>
                    </td>
                    <td class="px-12 py-10">
                        <div class="flex items-center gap-3">
                            <div class="flex flex-col items-center">
                                <span class="text-xs scale-110">${sendCurr.icon}</span>
                                <span class="mono-font text-[10px] font-black text-slate-500 mt-1">${sendCurr.name}</span>
                            </div>
                            <i class="fa-solid fa-arrow-right-long text-slate-800 text-xs"></i>
                            <div class="flex flex-col items-center">
                                <span class="text-xs scale-110">${recvCurr.icon}</span>
                                <span class="mono-font text-[10px] font-black text-emerald-500 mt-1">${recvCurr.name}</span>
                            </div>
                        </div>
                    </td>
                    <td class="px-12 py-10">
                        <div class="flex flex-col">
                            <span class="text-[10px] text-slate-600 font-black uppercase mb-1">Monto recibido</span>
                            <span class="mono-font text-base font-black text-white">${symbol} ${montoFormatted}</span>
                        </div>
                    </td>
                    <td class="px-12 py-10 text-right">
                        <span class="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] border ${statusClass}">
                            ${statusIcon}
                            ${op.estado}
                        </span>
                    </td>
                </tr>
            `;
        }).join('');

        // Renderizar cards móviles
        const mobileContainer = document.getElementById('frontend-operations-mobile');
        if (mobileContainer) {
            mobileContainer.innerHTML = pageItems.map(op => {
                const sendCurr = CURRENCIES[op.moneda_envio] || { icon: '💱', name: op.moneda_envio };
                const recvCurr = CURRENCIES[op.moneda_recibo] || { icon: '💱', name: op.moneda_recibo };

                const isProcessing = op.estado === 'PROCESANDO';
                const statusClass = isProcessing
                    ? 'text-sky-400 bg-sky-500/10 border-sky-500/20'
                    : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

                const monto = (typeof op.monto_final === 'number') ? op.monto_final : parseFloat(op.monto_final.replace(/[^0-9.-]+/g, ""));
                const montoFormatted = isNaN(monto) ? op.monto_final : monto.toLocaleString(undefined, { minimumFractionDigits: 2 });

                let symbol = "";
                if (op.moneda_recibo === 'PEN') symbol = 'S/';
                else if (op.moneda_recibo === 'USD' || op.moneda_recibo === 'PP' || op.moneda_recibo === 'USDT') symbol = '$';
                else if (op.moneda_recibo === 'VEF' || op.moneda_recibo === 'VES') symbol = 'Bs.';

                return `
                    <div class="glass-card rounded-2xl border border-white/5 p-5 space-y-4">
                        <div class="flex justify-between items-start">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center text-slate-600">
                                    <i class="fa-solid fa-receipt text-[10px]"></i>
                                </div>
                                <div>
                                    <span class="mono-font text-xs font-black text-white block">${op.id}</span>
                                    <span class="text-[10px] text-slate-600">${op.fecha} • ${op.hora}</span>
                                </div>
                            </div>
                            <span class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-wider border ${statusClass}">
                                ${op.estado}
                            </span>
                        </div>
                        <div class="flex items-center justify-between pt-2 border-t border-white/5">
                            <div class="flex items-center gap-2">
                                <span class="text-sm">${sendCurr.icon}</span>
                                <span class="mono-font text-[10px] font-bold text-slate-400">${sendCurr.name}</span>
                                <i class="fa-solid fa-arrow-right text-slate-700 text-[10px]"></i>
                                <span class="text-sm">${recvCurr.icon}</span>
                                <span class="mono-font text-[10px] font-bold text-emerald-500">${recvCurr.name}</span>
                            </div>
                            <div class="text-right">
                                <span class="mono-font text-base font-black text-white">${symbol} ${montoFormatted}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        renderPaginationControls();
    };

    const renderPaginationControls = () => {
        // Buscar el contenedor de paginación o crearlo si no existe
        let paginationContainer = document.getElementById('ops-pagination');
        if (!paginationContainer) {
            paginationContainer = document.createElement('div');
            paginationContainer.id = 'ops-pagination';
            paginationContainer.className = 'flex justify-center gap-2 mt-8';
            tableBody.closest('.glass-card').after(paginationContainer); // Insertar después de la tarjeta de la tabla
        }

        let controlsHTML = '';

        // Botón Anterior
        controlsHTML += `
            <button onclick="changePageOps(${currentPage - 1})" 
                class="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed text-slate-600' : 'text-emerald-500 hover:bg-emerald-500/10'}" 
                ${currentPage === 1 ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-left text-xs"></i>
            </button>
        `;

        // Botones de Número (limitados a rango cercano si son muchos, pero 10 es manejable)
        for (let i = 1; i <= totalPages; i++) {
            controlsHTML += `
                <button onclick="changePageOps(${i})" 
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black transition-all border ${currentPage === i ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'text-slate-500 border-white/5 hover:border-white/20 hover:text-white'}">
                    ${i}
                </button>
            `;
        }

        // Botón Siguiente
        controlsHTML += `
             <button onclick="changePageOps(${currentPage + 1})" 
                class="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed text-slate-600' : 'text-emerald-500 hover:bg-emerald-500/10'}" 
                ${currentPage === totalPages ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-right text-xs"></i>
            </button>
        `;

        paginationContainer.innerHTML = controlsHTML;
    };

    // Exponer función de cambio de página al global scope
    window.changePageOps = (page) => {
        if (page < 1 || page > totalPages) return;
        renderPage(page);
    };

    // Renderizar página inicial
    renderPage(1);
}

