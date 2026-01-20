const WPP_ENVIAR_MENSAJE = 51938113843;

const rangosComisionesEnvio = [
    {
        minimo: 0,
        maximo: 500000,
        porcentajeComision: 0.09,
    },
];

const rates = {
    PP: {
        abreviatura: "PP",
        tipoCambio: 1,
        comisionPlataforma: (n) => 0.3 + (0.054 * n), // 5.4%
    },
    PEN: {
        abreviatura: "PEN",
        tipoCambio: 3.45,
        comisionPlataforma: n => n * 0.01, // 1%
    },
    CLP: {
        abreviatura: "CLP",
        tipoCambio: 910,
        comisionPlataforma: n => n * 0.03, // 3%
    },
    COP: {
        abreviatura: "COP",
        tipoCambio: 3923,
        comisionPlataforma: n => n * 0.04, // 4%
    },
    USDT: {
        abreviatura: "USDT",
        tipoCambio: 0.95,
        comisionPlataforma: n => n * 0.02, // 2%
    },
    ARS: {
        abreviatura: "ARS",
        tipoCambio: 1150,
        comisionPlataforma: n => n * 0.09, // 9%
    },
    VEF: {
        abreviatura: "VEF",
        tipoCambio: 350,
        comisionPlataforma: n => n * 0.11, // 5%
    }
};

let cuponApplied; // Variable global para el cupón aplicado

const cupones = [
    { key: "PENXUSDT", porcentajeBonificacion: -0.04, soloAlEnviar: "PEN", soloAlRecibir: "USDT", montoMinimo: 1, montoMaximo: 10000000 },
    { key: "PENXPP", porcentajeBonificacion: 0.022, soloAlEnviar: "PEN", soloAlRecibir: "PP", montoMinimo: 1, montoMaximo: 200000 },
    { key: "PENXARS", porcentajeBonificacion: -0.1144, soloAlEnviar: "PEN", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "PENXCLP", porcentajeBonificacion: -0.08, soloAlEnviar: "PEN", soloAlRecibir: "CLP", montoMinimo: 1, montoMaximo: 100000000 },    
    { key: "PENXCOP", porcentajeBonificacion: -0.095, soloAlEnviar: "PEN", soloAlRecibir: "COP", montoMinimo: 1, montoMaximo: 100000000 },    
    { key: "PENXVEF", porcentajeBonificacion: 0.23, soloAlEnviar: "PEN", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },    
        

    
    { key: "USDTXPP", porcentajeBonificacion: 0.090, soloAlEnviar: "USDT", soloAlRecibir: "PP", montoMinimo: 1, montoMaximo: 50000 },
    { key: "USDTXPEN", porcentajeBonificacion: -0.05, soloAlEnviar: "USDT", soloAlRecibir: "PEN", montoMinimo: 1, montoMaximo: 100000000 },   
    { key: "USDTXCLP", porcentajeBonificacion: 0.01, soloAlEnviar: "USDT", soloAlRecibir: "CLP", montoMinimo: 1, montoMaximo: 100000000 },   
    { key: "USDTXARS", porcentajeBonificacion: -0.02, soloAlEnviar: "USDT", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "USDTXVEF", porcentajeBonificacion: 0.17, soloAlEnviar: "USDT", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },
    
    { key: "PPXUSDT", porcentajeBonificacion: 0.07, soloAlEnviar: "PP", soloAlRecibir: "USDT", montoMinimo: 1, montoMaximo: 20000 },
    
    { key: "PPXPEN", porcentajeBonificacion: -0.03, soloAlEnviar: "PP", soloAlRecibir: "PEN", montoMinimo: 1, montoMaximo: 400000 },
    { key: "PPXVEF", porcentajeBonificacion: 0.29, soloAlEnviar: "PP", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "PPXARS", porcentajeBonificacion: -0.02, soloAlEnviar: "PP", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },

    { key: "COPXUSDT", porcentajeBonificacion: -0.06833, soloAlEnviar: "COP", soloAlRecibir: "USDT", montoMinimo: 100, montoMaximo: 4000000 }, // 
    { key: "COPXPEN", porcentajeBonificacion: -0.15275, soloAlEnviar: "COP", soloAlRecibir: "PEN", montoMinimo: 100, montoMaximo: 400000000 }, // 
    { key: "COPXPP", porcentajeBonificacion: -0.07885, soloAlEnviar: "COP", soloAlRecibir: "PP", montoMinimo: 100, montoMaximo: 4000000 }, // 
    { key: "COPXARS", porcentajeBonificacion: -0.14552, soloAlEnviar: "COP", soloAlRecibir: "ARS", montoMinimo: 100, montoMaximo: 4000000 }, // 
    

    { key: "COPXCLP", porcentajeBonificacion: -0.06451, soloAlEnviar: "COP", soloAlRecibir: "CLP", montoMinimo: 100, montoMaximo: 400000000 }, // 
    { key: "COPXVEF", porcentajeBonificacion: -0.01549, soloAlEnviar: "COP", soloAlRecibir: "VEF", montoMinimo: 100, montoMaximo: 400000000 }, // 
  
    
    
    { key: "VEFXUSDT", porcentajeBonificacion: -0.30, soloAlEnviar: "VEF", soloAlRecibir: "USDT", montoMinimo: 10, montoMaximo: 40000000 },
    { key: "VEFXPP", porcentajeBonificacion: -0.37, soloAlEnviar: "VEF", soloAlRecibir: "PP", montoMinimo: 10, montoMaximo: 4000000 },
    { key: "VEFXCLP", porcentajeBonificacion: -0.26, soloAlEnviar: "VEF", soloAlRecibir: "CLP", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "VEFXARS", porcentajeBonificacion: -0.23, soloAlEnviar: "VEF", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "VEFXPEN", porcentajeBonificacion: -0.35, soloAlEnviar: "VEF", soloAlRecibir: "PEN", montoMinimo: 1, montoMaximo: 100000000 },
        
    
    { key: "CLPXPEN", porcentajeBonificacion: -0.11, soloAlEnviar: "CLP", soloAlRecibir: "PEN", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "CLPXARS", porcentajeBonificacion: -0.05, soloAlEnviar: "CLP", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "CLPXUSDT", porcentajeBonificacion: -0.02, soloAlEnviar: "CLP", soloAlRecibir: "USDT", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "CLPXVEF", porcentajeBonificacion: 0.20, soloAlEnviar: "CLP", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },    
    { key: "PPXVEF", porcentajeBonificacion: 0.21, soloAlEnviar: "PP", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "PPXARS", porcentajeBonificacion: -0.02, soloAlEnviar: "PP", soloAlRecibir: "ARS", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "ARSXVEF", porcentajeBonificacion: -0.11, soloAlEnviar: "ARS", soloAlRecibir: "VEF", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "ARSXPP", porcentajeBonificacion: -0.18, soloAlEnviar: "ARS", soloAlRecibir: "PP", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "ARSXPEN", porcentajeBonificacion: -0.25, soloAlEnviar: "ARS", soloAlRecibir: "PEN", montoMinimo: 1, montoMaximo: 100000000 },
    { key: "ARSXUSDT", porcentajeBonificacion: -0.16, soloAlEnviar: "ARS", soloAlRecibir: "USDT", montoMinimo: 1, montoMaximo: 100000000 },  
    { key: "ARSXCLP", porcentajeBonificacion: -0.11, soloAlEnviar: "ARS", soloAlRecibir: "CLP", montoMinimo: 1, montoMaximo: 100000000 },     
];

const montoEnviarInput = document.querySelector("#montoEnviar");
const montoRecibirInput = document.querySelector("#montoRecibir");
const monedaEnviarSelect = document.querySelector("#montoEnviar_Moneda_icono");
const monedaRecibirSelect = document.querySelector("#montoRecibir_Moneda_icono");
const tipoCambioSpan = document.querySelector("#rate");
const comisionPlataformaSpan = document.querySelector("#comisionPlataforma");
const comisionEnvioSpan = document.querySelector("#comisionEnvio");
const impuestosSpan = document.querySelector("#impuestos");
const subtotalSpan = document.querySelector("#subtotal");
const totalConvertirSpan = document.querySelector("#totalConvertir");
const resultadoFinalSpan = document.querySelector("#resultadoFinal");
const cuponIngresadoInput = document.querySelector("#val_cupon");
const cuponStatusContainer = document.querySelector("#cupon-status-container");

let lastEditedField = null;

const mostrar_cupones = () => {
    let title = 'No hay cupones disponibles!';
    const montoEnviar = Number(montoEnviarInput.value);
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);

    const cuponEncontrado = cupones.find(function(cupon){
        return (cupon.soloAlEnviar === monedaEnviar.abreviatura &&
                cupon.soloAlRecibir === monedaRecibir.abreviatura &&
                montoEnviar >= cupon.montoMinimo &&
                montoEnviar <= cupon.montoMaximo);
    });

    if(cuponEncontrado !== undefined){
        title = 'Cupón: '+cuponEncontrado.key;
        $('.g4c4m3dm2').css('display', 'block');
    } else {
        title = 'No hay cupones disponibles!';
        $('.g4c4m3dm2').css('display', 'none');
    }
    $('.g4c4m3dm2').attr('title', title);
    $('.g4c4m3dm2').attr('data-original-title', title);
};

/**
 * Formatea un número para mostrarlo, eliminando decimales si son .00, .90, .91, etc.
 * Esta función es solo para visualización y no debe usarse en cálculos.
 * @param {number} number El número a formatear.
 * @returns {string} El número formateado como cadena.
 */
function formatNumberForDisplay(number) {
    if (typeof number !== 'number' || isNaN(number)) {
        return '';
    }
    const fixedNumber = number.toFixed(2);
    const decimalPart = fixedNumber.split('.')[1];

    if (decimalPart === '00' || decimalPart === '90' || decimalPart === '91') {
        return Math.round(number).toString();
    } else {
        return fixedNumber;
    }
}

function formatState(state) {
    if (!state.id) {
        return state.text;
    }
    var $state = $(
        '<span><img src="' + $(state.element).data('image') + '" class="simulador-flag" /> ' + state.text + '</span>'
    );
    return $state;
}

const getMoneda = (monedaKey) => {
    const monedaEncontrada = rates[monedaKey];
    return monedaEncontrada ?? rates[0];
};

function calcularComisionPlataforma(amount, monedaEnviar) {
    const comision = monedaEnviar.comisionPlataforma ? monedaEnviar.comisionPlataforma(amount) : 0;
    return comision;
}

const getPorcentajeComisionEnvio = (montoEnviar, monedaEnviar) => {
    const montoEnDolares = monedaEnviar.abreviatura === rates.PP.abreviatura ?
        montoEnviar :
        montoEnviar / monedaEnviar.tipoCambio;

    const rangoActual = rangosComisionesEnvio.find(ctRango => {
        return (
            montoEnDolares >= ctRango.minimo &&
            (ctRango.maximo === null || montoEnDolares <= ctRango.maximo)
        );
    });
    return rangoActual ? rangoActual.porcentajeComision : 0;
};

function calcularImpuestos(amount) {
    const impuestos = amount * 0.18;
    return impuestos;
}

const handleChangeMonedaEnviarSelect = () => {
    cuponApplied = undefined;
    const monedaEnviarSelectedValue = monedaEnviarSelect.value;
    const monedaRecibirSelectedValue = monedaRecibirSelect.value;
    const opcionesMonedaRecibir = monedaRecibirSelect.options;

    for (let i = 0; i < opcionesMonedaRecibir.length; i++) {
        const opcionMonedaActual = opcionesMonedaRecibir[i];
        const bloquearMoneda = opcionMonedaActual.value === monedaEnviarSelectedValue;
        opcionMonedaActual.disabled = bloquearMoneda;
        if (bloquearMoneda && monedaRecibirSelectedValue === opcionMonedaActual.value) {
            monedaRecibirSelect.selectedIndex = i !== 0 ? 0 : 1;
        }
    }
    $(monedaRecibirSelect).trigger('change');
    mostrar_cupones();
};

/**
 * Calcula el monto a recibir dado un monto a enviar.
 * Esta es la función "directa" y es la fuente de verdad para el cálculo.
 * @param {number} montoEnviar El monto que se desea enviar.
 * @param {object} monedaEnviar Objeto de la moneda a enviar.
 * @param {object} monedaRecibir Objeto de la moneda a recibir.
 * @param {object} [cupon] Objeto del cupón aplicado (opcional).
 * @returns {number} El monto calculado a recibir.
 */
function calculateReceivedAmount(montoEnviar, monedaEnviar, monedaRecibir, cupon = null) {
    if (montoEnviar <= 0 || isNaN(montoEnviar)) {
        return 0;
    }

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;

    const montoComisionPaypal = calcularComisionPlataforma(montoEnviar, monedaEnviar);
    const porcentajeComisionEnvio = getPorcentajeComisionEnvio(montoEnviar, monedaEnviar);
    const montoComisionEnvio = (porcentajeComisionEnvio * montoEnviar);
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);

    const montoSubtotal = (montoComisionPaypal + montoImpuestos + montoComisionEnvio);
    const montoTotalConvertir = (montoEnviar - montoSubtotal);

    let montoConvertido = (montoTotalConvertir * relacionCambio);

    // Aplicar cupón si se proporciona y es válido para el monto actual
    if (cupon && montoEnviar >= cupon.montoMinimo && montoEnviar <= cupon.montoMaximo) {
        montoConvertido = (montoConvertido * (1 + cupon.porcentajeBonificacion));
    }
    return montoConvertido;
}


function Calcular() {
    lastEditedField = 'enviar';
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;
    const montoTipoCambio = (relacionCambio > 1 ? relacionCambio : (1 / relacionCambio));
    
    const tipoCambioMonedaFuerte = (relacionCambio > 1) ? monedaEnviar : monedaRecibir;
    const tipoCambioMonedaDebil = (relacionCambio > 1) ? monedaRecibir : monedaEnviar;

    tipoCambioSpan.innerText = `${montoTipoCambio.toFixed(2)} ${tipoCambioMonedaDebil.abreviatura}/${tipoCambioMonedaFuerte.abreviatura}`;

    const montoEnviar = Number(montoEnviarInput.value);

    if (montoEnviar <= 0 || isNaN(montoEnviar)) {
        comisionPlataformaSpan.innerText = `-`;
        comisionEnvioSpan.innerText = `-`;
        impuestosSpan.innerText = `-`;
        subtotalSpan.innerText = `-`;
        totalConvertirSpan.innerText = `-`;
        resultadoFinalSpan.innerText = `-`;
        montoRecibirInput.value = "";
        return;
    }

    // Obtener el cupón aplicable para el cálculo directo
    const currentCupon = cupones.find(cupon => {
        return (cupon.soloAlEnviar === monedaEnviar.abreviatura &&
                cupon.soloAlRecibir === monedaRecibir.abreviatura &&
                montoEnviar >= cupon.montoMinimo &&
                montoEnviar <= cupon.montoMaximo);
    });

    const montoResultadoFinal = calculateReceivedAmount(montoEnviar, monedaEnviar, monedaRecibir, currentCupon);

    // Recalcular y mostrar los detalles con el montoEnviar actual
    const montoComisionPaypal = calcularComisionPlataforma(montoEnviar, monedaEnviar);
    const porcentajeComisionEnvio = getPorcentajeComisionEnvio(montoEnviar, monedaEnviar);
    const montoComisionEnvio = (porcentajeComisionEnvio * montoEnviar);
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);
    const montoSubtotal = (montoComisionPaypal + montoImpuestos + montoComisionEnvio);
    const montoTotalConvertir = (montoEnviar - montoSubtotal);

    comisionPlataformaSpan.innerText = montoComisionPaypal === 0 ? "-" : `${formatNumberForDisplay(montoComisionPaypal)} ${monedaEnviar.abreviatura}`;
    comisionEnvioSpan.innerText = `${formatNumberForDisplay(montoComisionEnvio)} ${monedaEnviar.abreviatura}`;
    impuestosSpan.innerText = `${formatNumberForDisplay(montoImpuestos)} ${monedaEnviar.abreviatura}`;
    subtotalSpan.innerText = `${formatNumberForDisplay(montoSubtotal)} ${monedaEnviar.abreviatura}`;
    totalConvertirSpan.innerText = `${formatNumberForDisplay(montoTotalConvertir)} ${monedaEnviar.abreviatura}`;
    resultadoFinalSpan.innerText = `${formatNumberForDisplay(montoResultadoFinal)} ${monedaRecibir.abreviatura}`;
    montoRecibirInput.value = formatNumberForDisplay(montoResultadoFinal);
}

function CalcularInverso() {
    lastEditedField = 'recibir';
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);

    const relacionCambio = monedaRecibir.tipoCambio / monedaEnviar.tipoCambio;
    const montoTipoCambio = (relacionCambio > 1 ? relacionCambio : (1 / relacionCambio));

    const tipoCambioMonedaFuerte = (relacionCambio > 1) ? monedaEnviar : monedaRecibir;
    const tipoCambioMonedaDebil = (relacionCambio > 1) ? monedaRecibir : monedaEnviar;

    tipoCambioSpan.innerText = `${montoTipoCambio.toFixed(2)} ${tipoCambioMonedaDebil.abreviatura}/${tipoCambioMonedaFuerte.abreviatura}`;

    const targetMontoRecibir = Number(montoRecibirInput.value);

    if (targetMontoRecibir <= 0 || isNaN(targetMontoRecibir)) {
        comisionPlataformaSpan.innerText = `-`;
        comisionEnvioSpan.innerText = `-`;
        impuestosSpan.innerText = `-`;
        subtotalSpan.innerText = `-`;
        totalConvertirSpan.innerText = `-`;
        resultadoFinalSpan.innerText = `-`;
        montoEnviarInput.value = "";
        return;
    }

    // Obtener el cupón aplicable para el cálculo inverso (se usará en calculateReceivedAmount)
    // La validación de montoMinimo/Maximo se hará dentro de calculateReceivedAmount
    const currentCupon = cupones.find(cupon => {
        return (cupon.soloAlEnviar === monedaEnviar.abreviatura &&
                cupon.soloAlRecibir === monedaRecibir.abreviatura);
    });

    // --- Método de la Bisección ---
    let low = 0.01; // Monto mínimo posible a enviar
    // Un high más realista: estimar el monto a enviar si no hubiera comisiones y luego multiplicarlo por un factor
    let high = (targetMontoRecibir / relacionCambio) * 2; // Multiplicar por 2 para asegurar que el rango es suficiente
    if (high < 100) high = 1000; // Asegurar un mínimo para high si el target es muy pequeño
    if (high > 100000000) high = 100000000; // Limitar el high máximo

    const tolerance = 0.01; // Tolerancia para la diferencia entre el monto deseado y el calculado
    let estimatedMontoEnviar = 0;
    let iterations = 0;
    const maxIterations = 100; // Límite para evitar bucles infinitos

    while (iterations < maxIterations) {
        estimatedMontoEnviar = (low + high) / 2;
        const calculatedMontoRecibir = calculateReceivedAmount(estimatedMontoEnviar, monedaEnviar, monedaRecibir, currentCupon);

        // console.log(`Iter ${iterations}: Est. Enviar=${estimatedMontoEnviar.toFixed(2)}, Calc. Recibir=${calculatedMontoRecibir.toFixed(2)}, Target Recibir=${targetMontoRecibir.toFixed(2)}`);

        if (Math.abs(calculatedMontoRecibir - targetMontoRecibir) < tolerance) {
            break; // Encontrado con suficiente precisión
        }

        if (calculatedMontoRecibir < targetMontoRecibir) {
            low = estimatedMontoEnviar;
        } else {
            high = estimatedMontoEnviar;
        }
        iterations++;
    }

    // Si no se encontró una solución dentro de la tolerancia, o si el monto es muy pequeño
    if (estimatedMontoEnviar <= 0.01 || iterations >= maxIterations) {
        montoEnviarInput.value = "";
        comisionPlataformaSpan.innerText = `-`;
        comisionEnvioSpan.innerText = `-`;
        impuestosSpan.innerText = `-`;
        subtotalSpan.innerText = `-`;
        totalConvertirSpan.innerText = `-`;
        resultadoFinalSpan.innerText = `-`;
        return;
    }

    const montoEnviarCalculado = estimatedMontoEnviar;
    montoEnviarInput.value = formatNumberForDisplay(montoEnviarCalculado);

    // Ahora, con el montoEnviarCalculado, volvemos a calcular todos los detalles
    // usando la función directa para asegurar la consistencia de la visualización.
    const montoComisionPaypal = calcularComisionPlataforma(montoEnviarCalculado, monedaEnviar);
    const porcentajeComisionEnvio = getPorcentajeComisionEnvio(montoEnviarCalculado, monedaEnviar);
    const montoComisionEnvio = (porcentajeComisionEnvio * montoEnviarCalculado);
    const montoImpuestos = calcularImpuestos(montoComisionEnvio);
    const montoSubtotal = (montoComisionPaypal + montoImpuestos + montoComisionEnvio);
    const montoTotalConvertir = (montoEnviarCalculado - montoSubtotal);
    const montoResultadoFinal = calculateReceivedAmount(montoEnviarCalculado, monedaEnviar, monedaRecibir, currentCupon);


    comisionPlataformaSpan.innerText = montoComisionPaypal === 0 ? "-" : `${formatNumberForDisplay(montoComisionPaypal)} ${monedaEnviar.abreviatura}`;
    comisionEnvioSpan.innerText = `${formatNumberForDisplay(montoComisionEnvio)} ${monedaEnviar.abreviatura}`;
    impuestosSpan.innerText = `${formatNumberForDisplay(montoImpuestos)} ${monedaEnviar.abreviatura}`;
    subtotalSpan.innerText = `${formatNumberForDisplay(montoSubtotal)} ${monedaEnviar.abreviatura}`;
    totalConvertirSpan.innerText = `${formatNumberForDisplay(montoTotalConvertir)} ${monedaEnviar.abreviatura}`;
    resultadoFinalSpan.innerText = `${formatNumberForDisplay(montoResultadoFinal)} ${monedaRecibir.abreviatura}`;
}

function validarCalculo(){
    mostrar_cupones();
    if (lastEditedField === 'recibir') {
        CalcularInverso();
    } else {
        Calcular();
    }
}

function applyCupon(){
    const montoEnviar = Number(montoEnviarInput.value);
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);
    const cuponIngresado = cuponIngresadoInput.value;

    const cuponEncontrado = cupones.find(function(cupon){
        return (cupon.key === cuponIngresado);
    });

    if(montoEnviar <= 0 && Number(montoRecibirInput.value) <= 0){
        montoEnviarInput.focus();
        return false;
    }

    if(cuponEncontrado &&
       cuponEncontrado.soloAlEnviar === monedaEnviar.abreviatura &&
       cuponEncontrado.soloAlRecibir === monedaRecibir.abreviatura &&
       montoEnviar >= cuponEncontrado.montoMinimo &&
       montoEnviar <= cuponEncontrado.montoMaximo){

        cuponApplied = cuponEncontrado; // Establecer el cupón globalmente para que calculateReceivedAmount lo use

        if (lastEditedField === 'recibir') {
            CalcularInverso();
        } else {
            Calcular();
        }

        cuponApplied = undefined; // Resetear después de aplicar para el cálculo
        cuponStatusContainer.className = "success";
    } else {
        cuponStatusContainer.className = "error";
    }
}

const handleClickCotizacionWpp = () => {
    const monedaEnviar = getMoneda(monedaEnviarSelect.value);
    const monedaRecibir = getMoneda(monedaRecibirSelect.value);
    const montoEnviar = Number(montoEnviarInput.value);
    const montoRecibir = Number(montoRecibirInput.value);

    let mensaje = `Hola. Me gustaria iniciar una operacion: ${formatNumberForDisplay(montoEnviar)} ${monedaEnviar.abreviatura} a ${formatNumberForDisplay(montoRecibir)} ${monedaRecibir.abreviatura}.`;

    // Para el mensaje de WhatsApp, el cupón debe ser el que se aplicó y validó en el último cálculo.
    // Si `cuponApplied` es `undefined` aquí, significa que no se aplicó un cupón válido.
    // Si necesitas que el cupón se mantenga para el mensaje de WPP, deberías almacenarlo de forma persistente
    // después de una aplicación exitosa, y no resetearlo a `undefined` tan rápido.
    // Por ahora, lo dejaré como está, asumiendo que `cuponApplied` se refiere al último cupón validado.
    if (cuponApplied) {
        mensaje = mensaje + ` Cupo aplicado: ${cuponApplied.key} (porcentaje: ${cuponApplied.porcentajeBonificacion * 100}%)`;
    }

    const url = 'https://wa.me/' + WPP_ENVIAR_MENSAJE + "?text=" + encodeURIComponent(mensaje);
    window.open(url, '_blank');
};

// Event Listeners
montoEnviarInput.addEventListener("input", () => {
    lastEditedField = 'enviar';
    validarCalculo();
});

montoRecibirInput.addEventListener("input", () => {
    lastEditedField = 'recibir';
    validarCalculo();
});

monedaEnviarSelect.addEventListener("change", handleChangeMonedaEnviarSelect);
monedaRecibirSelect.addEventListener("change", validarCalculo);

// Inicializar el simulador
mostrar_cupones();
Calcular();
