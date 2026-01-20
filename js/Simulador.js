// Solex Premium Calculator - Simplified Commission System
// All commissions are controlled from the admin matrix

let WPP_ENVIAR_MENSAJE = '51938113843';
let rates = {};
let comisionesPorPar = {};  // The ONLY commission source
let comisionEnvio = { porcentaje: 0.09, impuestoIGV: 0.18 };
let cupones = [];
let cuponApplied;
let configLoaded = false;

// DOM Elements
let montoEnviarInput, montoRecibirInput, monedaEnviarSelect, monedaRecibirSelect;
let tipoCambioSpan, comisionPlataformaSpan, comisionEnvioSpan, impuestosSpan;
let subtotalSpan, totalConvertirSpan, resultadoFinalSpan;
let cuponIngresadoInput, cuponStatusContainer;
let lastEditedField = null;

// Initialize DOM elements
function initDOMElements() {
    montoEnviarInput = document.querySelector("#montoEnviar");
    montoRecibirInput = document.querySelector("#montoRecibir");
    monedaEnviarSelect = document.querySelector("#montoEnviar_Moneda_icono");
    monedaRecibirSelect = document.querySelector("#montoRecibir_Moneda_icono");
    tipoCambioSpan = document.querySelector("#rate");
    comisionPlataformaSpan = document.querySelector("#comisionPlataforma");
    comisionEnvioSpan = document.querySelector("#comisionEnvio");
    impuestosSpan = document.querySelector("#impuestos");
    subtotalSpan = document.querySelector("#subtotal");
    totalConvertirSpan = document.querySelector("#totalConvertir");
    resultadoFinalSpan = document.querySelector("#resultadoFinal");
    cuponIngresadoInput = document.querySelector("#val_cupon");
    cuponStatusContainer = document.querySelector("#cupon-status-container");

    if (montoEnviarInput) {
        montoEnviarInput.addEventListener("input", () => {
            lastEditedField = 'enviar';
            validarCalculo();
        });
    }
    if (montoRecibirInput) {
        montoRecibirInput.addEventListener("input", () => {
            lastEditedField = 'recibir';
            validarCalculo();
        });
    }

    // Use jQuery for Select2 compatibility
    if (typeof $ !== 'undefined') {
        $('#montoEnviar_Moneda_icono').on('change', handleChangeMonedaEnviarSelect);
        $('#montoRecibir_Moneda_icono').on('change', handleChangeMonedaRecibirSelect);
    } else {
        // Fallback to native events
        if (monedaEnviarSelect) {
            monedaEnviarSelect.addEventListener("change", handleChangeMonedaEnviarSelect);
        }
        if (monedaRecibirSelect) {
            monedaRecibirSelect.addEventListener("change", handleChangeMonedaRecibirSelect);
        }
    }
}

async function loadCalculatorConfig() {
    try {
        const response = await fetch('api/calculator.php?action=config&t=' + Date.now());
        if (!response.ok) throw new Error('API not available');
        const data = await response.json();

        if (data.success) {
            const config = data.data;

            rates = {};
            Object.entries(config.monedas).forEach(([key, moneda]) => {
                rates[key] = {
                    abreviatura: key,
                    tipoCambio: moneda.tipoCambio,
                    nombre: moneda.nombre,
                    bandera: moneda.bandera
                };
            });

            comisionesPorPar = config.comisionesPorPar || {};
            comisionEnvio = config.comisionEnvio || { porcentaje: 0.09, impuestoIGV: 0.18 };
            cupones = config.cupones || [];
            WPP_ENVIAR_MENSAJE = config.whatsapp || '51938113843';

            configLoaded = true;
            console.log('Config loaded:', comisionesPorPar);
        } else {
            throw new Error('API error');
        }
    } catch (error) {
        console.log('Using defaults:', error.message);
        initDefaultConfig();
    }

    if (montoEnviarInput && configLoaded) {
        Calcular();
    }
}

function initDefaultConfig() {
    rates = {
        PP: { abreviatura: "PP", tipoCambio: 1 },
        PEN: { abreviatura: "PEN", tipoCambio: 3.45 },
        CLP: { abreviatura: "CLP", tipoCambio: 910 },
        COP: { abreviatura: "COP", tipoCambio: 3923 },
        USDT: { abreviatura: "USDT", tipoCambio: 0.95 },
        ARS: { abreviatura: "ARS", tipoCambio: 1150 },
        VEF: { abreviatura: "VEF", tipoCambio: 350 }
    };
    comisionesPorPar = {};
    comisionEnvio = { porcentaje: 0.09, impuestoIGV: 0.18 };
    cupones = [];
    configLoaded = true;
}

const mostrar_cupones = () => {
    if (typeof $ !== 'undefined' && cupones.length > 0) {
        $('.g4c4m3dm2').css('display', 'block');
    }
};

function formatNumberForDisplay(number) {
    if (typeof number !== 'number' || isNaN(number)) return '';
    const fixed = number.toFixed(2);
    return fixed.endsWith('.00') ? Math.round(number).toString() : fixed;
}

function formatState(state) {
    if (!state.id) return state.text;
    return $('<span><img src="' + $(state.element).data('image') + '" class="simulador-flag" /> ' + state.text + '</span>');
}

const getMoneda = (key) => rates[key] || Object.values(rates)[0];

// Get commission for a currency pair FROM THE MATRIX
function getComisionPorPar(origen, destino) {
    const key = `${origen}_${destino}`;
    const comision = comisionesPorPar[key];
    // Convert percentage to decimal (e.g., 5.20 -> 0.052)
    return comision !== undefined ? comision : 0;
}

const getPorcentajeComisionEnvio = () => comisionEnvio.porcentaje;
const calcularImpuestos = (amount) => amount * comisionEnvio.impuestoIGV;

const handleChangeMonedaEnviarSelect = () => {
    // Clear any applied coupon when currency changes
    cuponApplied = undefined;
    clearCuponStatus();

    if (!monedaEnviarSelect || !monedaRecibirSelect) return;

    const enviarValue = monedaEnviarSelect.value;
    for (let i = 0; i < monedaRecibirSelect.options.length; i++) {
        const opt = monedaRecibirSelect.options[i];
        opt.disabled = opt.value === enviarValue;
        if (opt.disabled && monedaRecibirSelect.value === opt.value) {
            monedaRecibirSelect.selectedIndex = i !== 0 ? 0 : 1;
        }
    }
    if (typeof $ !== 'undefined') $(monedaRecibirSelect).trigger('change');
    mostrar_cupones();
};

const handleChangeMonedaRecibirSelect = () => {
    // Clear any applied coupon when receive currency changes
    cuponApplied = undefined;
    clearCuponStatus();
    validarCalculo();
};

// Clear coupon visual status
function clearCuponStatus() {
    if (cuponStatusContainer) {
        cuponStatusContainer.className = "";
    }
}

/**
 * SIMPLIFIED CALCULATION
 * The matrix commission is the ONLY commission applied to the pair
 * Positive = user pays (receives less)
 * Negative = bonus (user receives more)
 */
function calculateReceivedAmount(montoEnviar, monedaEnviar, monedaRecibir, cuponPromo = null) {
    if (montoEnviar <= 0 || isNaN(montoEnviar)) return 0;

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;

    // Get the commission from the matrix (already in decimal form)
    const comisionPar = getComisionPorPar(monedaEnviar.abreviatura, monedaRecibir.abreviatura);

    // Calculate commission amount
    const montoComisionPar = montoEnviar * Math.abs(comisionPar);

    // Sending commission and taxes
    const montoComisionEnvio = getPorcentajeComisionEnvio() * montoEnviar;
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);

    // Total deductions (only if commission is positive - user pays)
    let montoSubtotal;
    if (comisionPar >= 0) {
        // Positive commission = deduct from amount
        montoSubtotal = montoComisionPar + montoComisionEnvio + montoImpuestos;
    } else {
        // Negative commission = only deduct sending fees
        montoSubtotal = montoComisionEnvio + montoImpuestos;
    }

    const montoTotalConvertir = montoEnviar - montoSubtotal;

    // Convert
    let montoConvertido = montoTotalConvertir * relacionCambio;

    // If negative commission (bonus), ADD to the result
    if (comisionPar < 0) {
        const bonificacion = montoConvertido * Math.abs(comisionPar);
        montoConvertido = montoConvertido + bonificacion;
    }

    // Apply promo coupon if any
    if (cuponPromo && cuponPromo.descuento) {
        montoConvertido = montoConvertido * (1 + cuponPromo.descuento);
    }

    return montoConvertido;
}

function Calcular() {
    if (!configLoaded || !montoEnviarInput || !monedaEnviarSelect || !monedaRecibirSelect) return;

    lastEditedField = 'enviar';
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;
    const montoTipoCambio = relacionCambio > 1 ? relacionCambio : (1 / relacionCambio);
    const monedaFuerte = relacionCambio > 1 ? monedaEnviar : monedaRecibir;
    const monedaDebil = relacionCambio > 1 ? monedaRecibir : monedaEnviar;

    if (tipoCambioSpan) tipoCambioSpan.innerText = `${montoTipoCambio.toFixed(2)} ${monedaDebil.abreviatura}/${monedaFuerte.abreviatura}`;

    const montoEnviar = Number(montoEnviarInput.value);

    if (montoEnviar <= 0 || isNaN(montoEnviar)) {
        if (comisionPlataformaSpan) comisionPlataformaSpan.innerText = `-`;
        if (comisionEnvioSpan) comisionEnvioSpan.innerText = `-`;
        if (impuestosSpan) impuestosSpan.innerText = `-`;
        if (subtotalSpan) subtotalSpan.innerText = `-`;
        if (totalConvertirSpan) totalConvertirSpan.innerText = `-`;
        if (resultadoFinalSpan) resultadoFinalSpan.innerText = `-`;
        if (montoRecibirInput) montoRecibirInput.value = "";
        return;
    }

    // Calculate values for display
    const comisionPar = getComisionPorPar(monedaEnviar.abreviatura, monedaRecibir.abreviatura);
    const montoComisionPar = montoEnviar * Math.abs(comisionPar);
    const montoComisionEnvio = getPorcentajeComisionEnvio() * montoEnviar;
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);

    let montoSubtotal;
    if (comisionPar >= 0) {
        montoSubtotal = montoComisionPar + montoComisionEnvio + montoImpuestos;
    } else {
        montoSubtotal = montoComisionEnvio + montoImpuestos;
    }
    const montoTotalConvertir = montoEnviar - montoSubtotal;
    const montoResultadoFinal = calculateReceivedAmount(montoEnviar, monedaEnviar, monedaRecibir, cuponApplied);

    // Display - show commission as "Comision par" instead of "Comision plataforma"
    if (comisionPlataformaSpan) {
        if (comisionPar >= 0) {
            comisionPlataformaSpan.innerText = montoComisionPar === 0 ? "-" : `${formatNumberForDisplay(montoComisionPar)} ${monedaEnviar.abreviatura}`;
        } else {
            // Negative = bonus, show as green/positive indicator
            comisionPlataformaSpan.innerText = `+${formatNumberForDisplay(montoComisionPar)} (bonus)`;
        }
    }
    if (comisionEnvioSpan) comisionEnvioSpan.innerText = `${formatNumberForDisplay(montoComisionEnvio)} ${monedaEnviar.abreviatura}`;
    if (impuestosSpan) impuestosSpan.innerText = `${formatNumberForDisplay(montoImpuestos)} ${monedaEnviar.abreviatura}`;
    if (subtotalSpan) subtotalSpan.innerText = `${formatNumberForDisplay(montoSubtotal)} ${monedaEnviar.abreviatura}`;
    if (totalConvertirSpan) totalConvertirSpan.innerText = `${formatNumberForDisplay(montoTotalConvertir)} ${monedaEnviar.abreviatura}`;
    if (resultadoFinalSpan) resultadoFinalSpan.innerText = `${formatNumberForDisplay(montoResultadoFinal)} ${monedaRecibir.abreviatura}`;
    if (montoRecibirInput) montoRecibirInput.value = formatNumberForDisplay(montoResultadoFinal);
}

function CalcularInverso() {
    if (!configLoaded || !montoRecibirInput || !monedaEnviarSelect || !monedaRecibirSelect) return;

    lastEditedField = 'recibir';
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;
    const montoTipoCambio = relacionCambio > 1 ? relacionCambio : (1 / relacionCambio);
    const monedaFuerte = relacionCambio > 1 ? monedaEnviar : monedaRecibir;
    const monedaDebil = relacionCambio > 1 ? monedaRecibir : monedaEnviar;

    if (tipoCambioSpan) tipoCambioSpan.innerText = `${montoTipoCambio.toFixed(2)} ${monedaDebil.abreviatura}/${monedaFuerte.abreviatura}`;

    const targetRecibir = Number(montoRecibirInput.value);

    if (targetRecibir <= 0 || isNaN(targetRecibir)) {
        if (comisionPlataformaSpan) comisionPlataformaSpan.innerText = `-`;
        if (comisionEnvioSpan) comisionEnvioSpan.innerText = `-`;
        if (impuestosSpan) impuestosSpan.innerText = `-`;
        if (subtotalSpan) subtotalSpan.innerText = `-`;
        if (totalConvertirSpan) totalConvertirSpan.innerText = `-`;
        if (resultadoFinalSpan) resultadoFinalSpan.innerText = `-`;
        if (montoEnviarInput) montoEnviarInput.value = "";
        return;
    }

    // Bisection method
    let low = 0.01, high = Math.max((targetRecibir / relacionCambio) * 3, 1000);
    if (high > 100000000) high = 100000000;
    let estimated = 0, iter = 0;

    while (iter < 100) {
        estimated = (low + high) / 2;
        const calc = calculateReceivedAmount(estimated, monedaEnviar, monedaRecibir, cuponApplied);
        if (Math.abs(calc - targetRecibir) < 0.01) break;
        if (calc < targetRecibir) low = estimated; else high = estimated;
        iter++;
    }

    if (estimated <= 0.01 || iter >= 100) {
        if (montoEnviarInput) montoEnviarInput.value = "";
        return;
    }

    if (montoEnviarInput) montoEnviarInput.value = formatNumberForDisplay(estimated);

    // Display details
    const comisionPar = getComisionPorPar(monedaEnviar.abreviatura, monedaRecibir.abreviatura);
    const montoComisionPar = estimated * Math.abs(comisionPar);
    const montoComisionEnvio = getPorcentajeComisionEnvio() * estimated;
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);
    let montoSubtotal = comisionPar >= 0 ? montoComisionPar + montoComisionEnvio + montoImpuestos : montoComisionEnvio + montoImpuestos;
    const montoTotalConvertir = estimated - montoSubtotal;
    const montoResultado = calculateReceivedAmount(estimated, monedaEnviar, monedaRecibir, cuponApplied);

    if (comisionPlataformaSpan) {
        comisionPlataformaSpan.innerText = comisionPar >= 0
            ? (montoComisionPar === 0 ? "-" : `${formatNumberForDisplay(montoComisionPar)} ${monedaEnviar.abreviatura}`)
            : `+${formatNumberForDisplay(montoComisionPar)} (bonus)`;
    }
    if (comisionEnvioSpan) comisionEnvioSpan.innerText = `${formatNumberForDisplay(montoComisionEnvio)} ${monedaEnviar.abreviatura}`;
    if (impuestosSpan) impuestosSpan.innerText = `${formatNumberForDisplay(montoImpuestos)} ${monedaEnviar.abreviatura}`;
    if (subtotalSpan) subtotalSpan.innerText = `${formatNumberForDisplay(montoSubtotal)} ${monedaEnviar.abreviatura}`;
    if (totalConvertirSpan) totalConvertirSpan.innerText = `${formatNumberForDisplay(montoTotalConvertir)} ${monedaEnviar.abreviatura}`;
    if (resultadoFinalSpan) resultadoFinalSpan.innerText = `${formatNumberForDisplay(montoResultado)} ${monedaRecibir.abreviatura}`;
}

function validarCalculo() {
    mostrar_cupones();
    lastEditedField === 'recibir' ? CalcularInverso() : Calcular();
}

async function applyCupon() {
    if (!montoEnviarInput || !monedaEnviarSelect || !monedaRecibirSelect) return;
    const codigo = cuponIngresadoInput?.value?.trim().toUpperCase();
    if (!codigo) { if (cuponStatusContainer) cuponStatusContainer.className = "error"; return; }

    // Get current selected currencies
    const monedaEnvio = monedaEnviarSelect.value;
    const monedaRecibe = monedaRecibirSelect.value;

    try {
        const res = await fetch(`api/calculator.php?action=validateCupon&codigo=${encodeURIComponent(codigo)}&monedaEnvio=${monedaEnvio}&monedaRecibe=${monedaRecibe}`);
        const data = await res.json();
        if (data.success && data.valid) {
            cuponApplied = data.cupon;
            validarCalculo();
            if (cuponStatusContainer) cuponStatusContainer.className = "success";
        } else {
            cuponApplied = undefined;
            validarCalculo();
            if (cuponStatusContainer) cuponStatusContainer.className = "error";
        }
    } catch (e) {
        if (cuponStatusContainer) cuponStatusContainer.className = "error";
    }
}

const handleClickCotizacionWpp = () => {
    if (!montoEnviarInput || !monedaEnviarSelect) return;
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);
    let msg = `Hola. Operacion: ${formatNumberForDisplay(Number(montoEnviarInput.value))} ${monedaEnviar.abreviatura} a ${formatNumberForDisplay(Number(montoRecibirInput.value))} ${monedaRecibir.abreviatura}.`;
    if (cuponApplied) msg += ` Cupon: ${cuponApplied.codigo}`;
    window.open('https://wa.me/' + WPP_ENVIAR_MENSAJE + "?text=" + encodeURIComponent(msg), '_blank');
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initDOMElements();
    loadCalculatorConfig();
});
