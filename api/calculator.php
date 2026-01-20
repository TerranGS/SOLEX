<?php
/**
 * Public API endpoint for calculator configuration
 * This endpoint does not require authentication
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');
// Prevent caching - always get fresh data
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

$dataFile = __DIR__ . '/../data/calculator.json';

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

$action = $_GET['action'] ?? 'config';

switch ($action) {
    case 'config':
        // Get public configuration
        $config = loadConfig();
        // Filter only active and non-expired coupons
        $config['cupones'] = array_values(array_filter($config['cupones'], function ($c) {
            return $c['activo'] && (!isset($c['fechaExpiracion']) || empty($c['fechaExpiracion']) || strtotime($c['fechaExpiracion']) >= time());
        }));
        echo json_encode(['success' => true, 'data' => $config]);
        break;

    case 'validateCupon':
        // Validate coupon code with optional currency filters
        $codigo = strtoupper(trim($_GET['codigo'] ?? ''));
        $monedaEnvio = strtoupper(trim($_GET['monedaEnvio'] ?? ''));
        $monedaRecibe = strtoupper(trim($_GET['monedaRecibe'] ?? ''));

        if (empty($codigo)) {
            echo json_encode(['success' => false, 'valid' => false, 'error' => 'Codigo vacio']);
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

                // Check currency filters
                $cuponMonedaEnvio = strtoupper($cupon['monedaEnvio'] ?? '');
                $cuponMonedaRecibe = strtoupper($cupon['monedaRecibe'] ?? '');

                // If coupon has monedaEnvio filter, check it matches
                if (!empty($cuponMonedaEnvio) && !empty($monedaEnvio) && $cuponMonedaEnvio !== $monedaEnvio) {
                    continue;
                }

                // If coupon has monedaRecibe filter, check it matches
                if (!empty($cuponMonedaRecibe) && !empty($monedaRecibe) && $cuponMonedaRecibe !== $monedaRecibe) {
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
            echo json_encode(['success' => true, 'valid' => false, 'error' => 'Cupon invalido, expirado o no aplica para este par de monedas']);
        }
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Accion no valida']);
}
?>