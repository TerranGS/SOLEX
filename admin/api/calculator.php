<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$dataFile = __DIR__ . '/../../data/calculator.json';

// Load configuration
function loadConfig()
{
    global $dataFile;
    if (!file_exists($dataFile)) {
        return [
            'monedas' => [],
            'comisionesPorPar' => [],
            'comisionEnvio' => ['porcentaje' => 0.09, 'impuestoIGV' => 0.18],
            'cupones' => [],
            'whatsapp' => ''
        ];
    }
    return json_decode(file_get_contents($dataFile), true);
}

// Save configuration
function saveConfig($config)
{
    global $dataFile;
    file_put_contents($dataFile, json_encode($config, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'config':
        // Get full configuration
        echo json_encode(['success' => true, 'data' => loadConfig()]);
        break;

    case 'publicConfig':
        // Public endpoint - returns config without sensitive data
        $config = loadConfig();
        // Filter only active coupons
        $config['cupones'] = array_values(array_filter($config['cupones'], function ($c) {
            return $c['activo'] && (!isset($c['fechaExpiracion']) || strtotime($c['fechaExpiracion']) >= time());
        }));
        echo json_encode(['success' => true, 'data' => $config]);
        break;

    case 'updateMoneda':
        // Update currency exchange rate
        $input = json_decode(file_get_contents('php://input'), true);
        $codigo = $input['codigo'] ?? '';
        $tipoCambio = floatval($input['tipoCambio'] ?? 0);

        if (empty($codigo) || $tipoCambio <= 0) {
            echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
            break;
        }

        $config = loadConfig();
        if (isset($config['monedas'][$codigo])) {
            $config['monedas'][$codigo]['tipoCambio'] = $tipoCambio;
            saveConfig($config);
            echo json_encode(['success' => true, 'message' => 'Moneda actualizada']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Moneda no encontrada']);
        }
        break;

    case 'updatePar':
        // Update commission for a currency pair
        $input = json_decode(file_get_contents('php://input'), true);
        $par = $input['par'] ?? '';
        $comision = floatval($input['comision'] ?? 0);

        if (empty($par)) {
            echo json_encode(['success' => false, 'error' => 'Par inválido']);
            break;
        }

        $config = loadConfig();
        $config['comisionesPorPar'][$par] = $comision;
        saveConfig($config);
        echo json_encode(['success' => true, 'message' => 'Comisión actualizada']);
        break;

    case 'updateComisionEnvio':
        // Update sending commission
        $input = json_decode(file_get_contents('php://input'), true);

        $config = loadConfig();
        if (isset($input['porcentaje'])) {
            $config['comisionEnvio']['porcentaje'] = floatval($input['porcentaje']);
        }
        if (isset($input['impuestoIGV'])) {
            $config['comisionEnvio']['impuestoIGV'] = floatval($input['impuestoIGV']);
        }
        saveConfig($config);
        echo json_encode(['success' => true, 'message' => 'Comisión de envío actualizada']);
        break;

    case 'addCupon':
        // Add new coupon
        $input = json_decode(file_get_contents('php://input'), true);
        $codigo = trim($input['codigo'] ?? '');
        $descripcion = trim($input['descripcion'] ?? '');
        $descuento = floatval($input['descuento'] ?? 0);
        $monedaEnvio = trim($input['monedaEnvio'] ?? '');
        $monedaRecibe = trim($input['monedaRecibe'] ?? '');
        $fechaExpiracion = $input['fechaExpiracion'] ?? '';

        if (empty($codigo) || $descuento <= 0) {
            echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
            break;
        }

        $config = loadConfig();

        // Check if coupon already exists
        foreach ($config['cupones'] as $cupon) {
            if (strtoupper($cupon['codigo']) === strtoupper($codigo)) {
                echo json_encode(['success' => false, 'error' => 'El cupón ya existe']);
                break 2;
            }
        }

        // Generate new ID
        $maxId = 0;
        foreach ($config['cupones'] as $cupon) {
            if ($cupon['id'] > $maxId)
                $maxId = $cupon['id'];
        }

        $config['cupones'][] = [
            'id' => $maxId + 1,
            'codigo' => strtoupper($codigo),
            'descripcion' => $descripcion,
            'descuento' => $descuento,
            'monedaEnvio' => $monedaEnvio,
            'monedaRecibe' => $monedaRecibe,
            'activo' => true,
            'fechaExpiracion' => $fechaExpiracion
        ];

        saveConfig($config);
        echo json_encode(['success' => true, 'message' => 'Cupón agregado']);
        break;

    case 'updateCupon':
        // Update existing coupon
        $input = json_decode(file_get_contents('php://input'), true);
        $id = intval($input['id'] ?? 0);

        if ($id <= 0) {
            echo json_encode(['success' => false, 'error' => 'ID inválido']);
            break;
        }

        $config = loadConfig();
        $found = false;

        foreach ($config['cupones'] as &$cupon) {
            if ($cupon['id'] === $id) {
                if (isset($input['codigo']))
                    $cupon['codigo'] = strtoupper(trim($input['codigo']));
                if (isset($input['descripcion']))
                    $cupon['descripcion'] = trim($input['descripcion']);
                if (isset($input['descuento']))
                    $cupon['descuento'] = floatval($input['descuento']);
                if (array_key_exists('monedaEnvio', $input))
                    $cupon['monedaEnvio'] = trim($input['monedaEnvio']);
                if (array_key_exists('monedaRecibe', $input))
                    $cupon['monedaRecibe'] = trim($input['monedaRecibe']);
                if (isset($input['fechaExpiracion']))
                    $cupon['fechaExpiracion'] = $input['fechaExpiracion'];
                $found = true;
                break;
            }
        }

        if ($found) {
            saveConfig($config);
            echo json_encode(['success' => true, 'message' => 'Cupón actualizado']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Cupón no encontrado']);
        }
        break;

    case 'toggleCupon':
        // Toggle coupon active status
        $input = json_decode(file_get_contents('php://input'), true);
        $id = intval($input['id'] ?? 0);

        if ($id <= 0) {
            echo json_encode(['success' => false, 'error' => 'ID inválido']);
            break;
        }

        $config = loadConfig();
        $found = false;

        foreach ($config['cupones'] as &$cupon) {
            if ($cupon['id'] === $id) {
                $cupon['activo'] = !$cupon['activo'];
                $found = true;
                break;
            }
        }

        if ($found) {
            saveConfig($config);
            echo json_encode(['success' => true, 'message' => 'Estado del cupón actualizado']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Cupón no encontrado']);
        }
        break;

    case 'deleteCupon':
        // Delete coupon
        $input = json_decode(file_get_contents('php://input'), true);
        $id = intval($input['id'] ?? 0);

        if ($id <= 0) {
            echo json_encode(['success' => false, 'error' => 'ID inválido']);
            break;
        }

        $config = loadConfig();
        $config['cupones'] = array_values(array_filter($config['cupones'], function ($c) use ($id) {
            return $c['id'] !== $id;
        }));

        saveConfig($config);
        echo json_encode(['success' => true, 'message' => 'Cupón eliminado']);
        break;

    case 'validateCupon':
        // Validate coupon code (public endpoint)
        $codigo = strtoupper(trim($_GET['codigo'] ?? ''));

        if (empty($codigo)) {
            echo json_encode(['success' => false, 'valid' => false, 'error' => 'Código vacío']);
            break;
        }

        $config = loadConfig();
        $cuponValido = null;

        foreach ($config['cupones'] as $cupon) {
            if (strtoupper($cupon['codigo']) === $codigo && $cupon['activo']) {
                // Check expiration
                if (!empty($cupon['fechaExpiracion']) && strtotime($cupon['fechaExpiracion']) < time()) {
                    continue;
                }
                $cuponValido = [
                    'codigo' => $cupon['codigo'],
                    'descripcion' => $cupon['descripcion'],
                    'descuento' => $cupon['descuento'],
                    'monedaEnvio' => $cupon['monedaEnvio'] ?? '',
                    'monedaRecibe' => $cupon['monedaRecibe'] ?? ''
                ];
                break;
            }
        }

        if ($cuponValido) {
            echo json_encode(['success' => true, 'valid' => true, 'cupon' => $cuponValido]);
        } else {
            echo json_encode(['success' => true, 'valid' => false, 'error' => 'Cupón inválido o expirado']);
        }
        break;

    case 'updateWhatsapp':
        // Update WhatsApp number
        $input = json_decode(file_get_contents('php://input'), true);
        $numero = trim($input['numero'] ?? '');

        $config = loadConfig();
        $config['whatsapp'] = $numero;
        saveConfig($config);
        echo json_encode(['success' => true, 'message' => 'WhatsApp actualizado']);
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Acción no válida']);
}
?>