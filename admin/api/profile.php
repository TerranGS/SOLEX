<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['client_logged_in']) || !$_SESSION['client_logged_in']) {
    http_response_code(401);
    echo json_encode(['error' => 'No autorizado']);
    exit;
}

$userId = $_SESSION['client_id'];
$method = $_SERVER['REQUEST_METHOD'];
$usersFile = __DIR__ . '/../../data/users.json';

// Helper functions (same as auth.php)
function getLockedUsers($file)
{
    $fp = fopen($file, 'r+');
    flock($fp, LOCK_SH);
    $data = json_decode(stream_get_contents($fp), true) ?: [];
    return ['fp' => $fp, 'data' => $data];
}

function saveUsersAndRelease($fp, $data)
{
    flock($fp, LOCK_EX);
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    flock($fp, LOCK_UN);
    fclose($fp);
}

try {
    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $action = $_GET['action'] ?? '';

        $lock = getLockedUsers($usersFile);
        $users = $lock['data'];
        $found = false;

        foreach ($users as &$u) {
            if ($u['id'] === $userId) {
                if ($action === 'update_info') {
                    $u['nombre'] = trim($input['nombre'] ?? $u['nombre']);
                    $u['whatsapp'] = trim($input['whatsapp'] ?? $u['whatsapp']);
                    $_SESSION['client_nombre'] = $u['nombre'];
                    $found = true;
                } elseif ($action === 'change_password') {
                    $oldPass = $input['old_password'] ?? '';
                    $newPass = $input['new_password'] ?? '';
                    if (password_verify($oldPass, $u['password'])) {
                        $u['password'] = password_hash($newPass, PASSWORD_DEFAULT);
                        $found = true;
                    } else {
                        throw new Exception('La contraseña actual es incorrecta');
                    }
                }
                break;
            }
        }

        if ($found) {
            saveUsersAndRelease($lock['fp'], $users);
            echo json_encode(['success' => true]);
        } else {
            throw new Exception('Usuario no encontrado o acción fallida');
        }
    }
} catch (Exception $e) {
    if (isset($lock))
        flock($lock['fp'], LOCK_UN);
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
