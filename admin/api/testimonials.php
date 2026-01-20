<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

session_start();

// Simple auth check
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(401);
    echo json_encode(['error' => 'No autorizado']);
    exit;
}

$dataFile = __DIR__ . '/../../data/testimonials.json';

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

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            if ($action === 'list') {
                $lock = getLockedData();
                $testimonials = $lock['data'];
                releaseOnly($lock['fp']);
                echo json_encode(['success' => true, 'data' => $testimonials]);
            }
            break;

        case 'POST':
            if ($action === 'create') {
                $input = json_decode(file_get_contents('php://input'), true);

                if (empty($input['nombre']) || empty($input['testimonio'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Datos incompletos']);
                    exit;
                }

                $lock = getLockedData();
                $testimonials = $lock['data'];

                // Generate new ID
                $maxId = 0;
                foreach ($testimonials as $t) {
                    if ($t['id'] > $maxId)
                        $maxId = $t['id'];
                }
                $input['id'] = $maxId + 1;

                $testimonials[] = $input;
                saveDataAndRelease($lock['fp'], $testimonials);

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
                $testimonials = $lock['data'];
                $updated = false;

                foreach ($testimonials as $key => $testimonial) {
                    if ($testimonial['id'] == $input['id']) {
                        $testimonials[$key] = array_merge($testimonial, $input);
                        $updated = true;
                        break;
                    }
                }

                if ($updated) {
                    saveDataAndRelease($lock['fp'], $testimonials);
                    echo json_encode(['success' => true, 'data' => $input]);
                } else {
                    releaseOnly($lock['fp']);
                    http_response_code(404);
                    echo json_encode(['error' => 'Testimonio no encontrado']);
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
                $testimonials = $lock['data'];
                $filtered = array_filter($testimonials, function ($t) use ($input) {
                    return $t['id'] != $input['id'];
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