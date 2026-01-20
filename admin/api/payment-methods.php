<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

session_start();

// Auth check - Allow GET for public listing, require auth for modifications
$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET') {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        http_response_code(401);
        echo json_encode(['error' => 'No autorizado']);
        exit;
    }
}

$dataFile = __DIR__ . '/../../data/payment_methods.json';

// Función para leer y bloquear datos
function getLockedData()
{
    global $dataFile;
    if (!file_exists($dataFile)) {
        file_put_contents($dataFile, json_encode([]));
    }

    $fp = fopen($dataFile, 'r+');
    if (!$fp)
        return ['fp' => null, 'data' => []];

    flock($fp, LOCK_SH);
    $content = stream_get_contents($fp);
    $data = json_decode($content, true) ?: [];

    return ['fp' => $fp, 'data' => $data];
}

// Función para guardar y liberar
function saveDataAndRelease($fp, $data)
{
    if (!$fp)
        return;
    flock($fp, LOCK_EX);
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
}

function releaseOnly($fp)
{
    if (!$fp)
        return;
    flock($fp, LOCK_UN);
    fclose($fp);
}

$action = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            if ($action === 'list') {
                $lock = getLockedData();
                $methods = $lock['data'];
                releaseOnly($lock['fp']);
                echo json_encode(['success' => true, 'data' => $methods]);
            }
            break;

        case 'POST':
            if ($action === 'create') {
                $input = json_decode(file_get_contents('php://input'), true);

                if (empty($input['nombre'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Datos incompletos']);
                    exit;
                }

                $lock = getLockedData();
                $methods = $lock['data'];

                // Generate new ID
                $maxId = 0;
                foreach ($methods as $m) {
                    if ($m['id'] > $maxId)
                        $maxId = $m['id'];
                }
                $input['id'] = $maxId + 1;

                $methods[] = $input;
                saveDataAndRelease($lock['fp'], $methods);

                echo json_encode(['success' => true, 'data' => $input]);
            }
            break;

        case 'PUT':
            if ($action === 'update') {
                $input = json_decode(file_get_contents('php://input'), true);

                if (empty($input['id'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'ID requerido']);
                    exit;
                }

                $lock = getLockedData();
                $methods = $lock['data'];
                $updated = false;

                foreach ($methods as $key => $method) {
                    if ($method['id'] == $input['id']) {
                        $methods[$key] = array_merge($method, $input);
                        $updated = true;
                        break;
                    }
                }

                if ($updated) {
                    saveDataAndRelease($lock['fp'], $methods);
                    echo json_encode(['success' => true, 'data' => $input]);
                } else {
                    releaseOnly($lock['fp']);
                    http_response_code(404);
                    echo json_encode(['error' => 'Método de pago no encontrado']);
                }
            }
            break;

        case 'DELETE':
            if ($action === 'delete') {
                $input = json_decode(file_get_contents('php://input'), true);

                if (empty($input['id'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'ID requerido']);
                    exit;
                }

                $lock = getLockedData();
                $methods = $lock['data'];
                $filtered = array_filter($methods, function ($m) use ($input) {
                    return $m['id'] != $input['id'];
                });

                saveDataAndRelease($lock['fp'], array_values($filtered));
                echo json_encode(['success' => true]);
            }
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Método no permitido']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error del servidor: ' . $e->getMessage()]);
}
?>