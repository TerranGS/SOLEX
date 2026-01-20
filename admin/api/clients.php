<?php
session_start();
header('Content-Type: application/json');

// Set Peru timezone
date_default_timezone_set('America/Lima');
// Auth check: only admin
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(401);
    echo json_encode(['error' => 'No autorizado']);
    exit;
}

$usersFile = __DIR__ . '/../../data/users.json';

// Helper para manejo de datos con bloqueo
function getLockedUsers($file)
{
    if (!file_exists($file)) {
        file_put_contents($file, json_encode([]));
    }
    $fp = fopen($file, 'r+');
    if (!$fp)
        return ['fp' => null, 'data' => []];

    flock($fp, LOCK_SH);
    $content = stream_get_contents($fp);
    $data = json_decode($content, true) ?: [];

    return ['fp' => $fp, 'data' => $data];
}

function saveUsersAndRelease($fp, $data)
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

function releaseUsers($fp)
{
    if ($fp) {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            if ($action === 'list') {
                $lock = getLockedUsers($usersFile);
                $users = $lock['data'];
                releaseUsers($lock['fp']);

                // Filter only clients
                $clients = array_values(array_filter($users, function ($u) {
                    return ($u['role'] ?? '') === 'client';
                }));

                echo json_encode(['success' => true, 'data' => $clients]);
            }
            break;

        case 'PUT':
            if ($action === 'update') {
                $input = json_decode(file_get_contents('php://input'), true);
                if (empty($input['id'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'ID de cliente requerido']);
                    exit;
                }

                $lock = getLockedUsers($usersFile);
                $users = $lock['data'];
                $found = false;

                foreach ($users as &$u) {
                    if ($u['id'] === $input['id']) {
                        $u['nombre'] = $input['nombre'] ?? $u['nombre'];
                        $u['email'] = $input['email'] ?? $u['email'];
                        $u['whatsapp'] = $input['whatsapp'] ?? ($u['whatsapp'] ?? '');
                        $u['level'] = $input['level'] ?? ($u['level'] ?? 'bronce');
                        $u['status'] = $input['status'] ?? ($u['status'] ?? 'active');
                        $found = true;
                        break;
                    }
                }

                if ($found) {
                    saveUsersAndRelease($lock['fp'], $users);
                    echo json_encode(['success' => true]);
                } else {
                    releaseUsers($lock['fp']);
                    http_response_code(404);
                    echo json_encode(['error' => 'Cliente no encontrado']);
                }
            }
            break;

        case 'DELETE':
            if ($action === 'delete') {
                $clientId = $_GET['id'] ?? '';
                if (!$clientId) {
                    http_response_code(400);
                    echo json_encode(['error' => 'ID requerido']);
                    exit;
                }

                $lock = getLockedUsers($usersFile);
                $users = $lock['data'];

                $initialCount = count($users);
                $users = array_values(array_filter($users, function ($u) use ($clientId) {
                    return $u['id'] !== $clientId;
                }));

                if (count($users) < $initialCount) {
                    saveUsersAndRelease($lock['fp'], $users);
                    echo json_encode(['success' => true]);
                } else {
                    releaseUsers($lock['fp']);
                    http_response_code(404);
                    echo json_encode(['error' => 'Cliente no encontrado']);
                }
            }
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
