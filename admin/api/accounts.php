<?php
session_start();
header('Content-Type: application/json');

// Auth check: allow either admin or client
$isAdmin = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
$isClient = isset($_SESSION['client_logged_in']) && $_SESSION['client_logged_in'] === true;

if (!$isAdmin && !$isClient) {
    http_response_code(401);
    echo json_encode(['error' => 'No autorizado']);
    exit;
}

$dataFile = __DIR__ . '/../../data/accounts.json';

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
                $accounts = $lock['data'];
                releaseOnly($lock['fp']);

                $userId = $_SESSION['client_id'] ?? null;

                // If it's a client, force filter by their ID
                if ($isClient) {
                    $accounts = array_values(array_filter($accounts, function ($acc) use ($userId) {
                        return isset($acc['user_id']) && $acc['user_id'] === $userId;
                    }));
                }
                echo json_encode(['success' => true, 'data' => $accounts]);
            }
            break;

        case 'POST':
            if ($action === 'create') {
                $input = json_decode(file_get_contents('php://input'), true);
                if (empty($input['alias']) || empty($input['currency'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Datos incompletos']);
                    exit;
                }

                $lock = getLockedData();
                $accounts = $lock['data'];
                $input['id'] = uniqid('acc_');
                $input['user_id'] = $_SESSION['client_id'];
                $accounts[] = $input;
                saveDataAndRelease($lock['fp'], $accounts);

                echo json_encode(['success' => true, 'data' => $input]);
            }
            break;

        case 'DELETE':
            if ($action === 'delete') {
                $input = json_decode(file_get_contents('php://input'), true);
                $id = $input['id'] ?? '';
                $userId = $_SESSION['client_id'] ?? '';

                $lock = getLockedData();
                $accounts = $lock['data'];
                $filtered = array_filter($accounts, function ($acc) use ($id, $userId, $isAdmin) {
                    // Clients can only delete their own
                    if (!$isAdmin && $acc['user_id'] !== $userId)
                        return true;
                    return $acc['id'] !== $id;
                });

                saveDataAndRelease($lock['fp'], array_values($filtered));
                echo json_encode(['success' => true]);
            }
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>