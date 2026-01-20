<?php
session_start();
header('Content-Type: application/json');

// Set Peru timezone
date_default_timezone_set('America/Lima');
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$requestedRole = $_GET['role'] ?? 'admin'; // 'admin' or 'client'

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

if ($action === 'register' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $nombre = trim($input['nombre'] ?? '');
    $email = strtolower(trim($input['email'] ?? ''));
    $whatsapp = trim($input['whatsapp'] ?? '');
    $password = $input['password'] ?? '';

    if (empty($nombre) || empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(['error' => 'Todos los campos son obligatorios']);
        exit;
    }

    $lock = getLockedUsers($usersFile);
    $users = $lock['data'];

    // Check if email exists (Strict check)
    foreach ($users as $user) {
        if (strtolower(trim($user['email'] ?? '')) === $email) {
            releaseUsers($lock['fp']);
            http_response_code(409);
            echo json_encode(['error' => 'El correo ya está registrado']);
            exit;
        }
    }

    $newUser = [
        'id' => uniqid('usr_'),
        'username' => $email,
        'email' => $email,
        'nombre' => $nombre,
        'whatsapp' => $whatsapp,
        'password' => password_hash($password, PASSWORD_DEFAULT),
        'role' => 'client',
        'level' => 'unverified',
        'status' => 'active',
        'created_at' => date('Y-m-d H:i:s')
    ];

    $users[] = $newUser;
    saveUsersAndRelease($lock['fp'], $users);

    // Auto-login
    $_SESSION['client_logged_in'] = true;
    $_SESSION['client_id'] = $newUser['id'];
    $_SESSION['client_nombre'] = $nombre;

    echo json_encode(['success' => true, 'message' => 'Usuario registrado']);
    exit;
}

if ($action === 'login' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $username = strtolower(trim($input['username'] ?? ''));
    $password = $input['password'] ?? '';

    if (empty($username) || empty($password)) {
        http_response_code(400);
        echo json_encode(['error' => 'Credenciales incompletas']);
        exit;
    }

    $lock = getLockedUsers($usersFile);
    $users = $lock['data'];
    releaseUsers($lock['fp']);

    foreach ($users as $user) {
        $uName = strtolower(trim($user['username'] ?? ''));
        $uEmail = strtolower(trim($user['email'] ?? ''));

        if (($uName === $username || $uEmail === $username) && password_verify($password, $user['password'])) {

            $userRole = $user['role'] ?? 'client';
            if ($requestedRole === 'admin' && $userRole !== 'admin') {
                continue;
            }

            if ($userRole === 'admin') {
                // Limpiar sesión de cliente para evitar conflictos
                unset($_SESSION['client_logged_in']);
                unset($_SESSION['client_id']);
                unset($_SESSION['client_nombre']);
                unset($_SESSION['client_email']);
                unset($_SESSION['client_level']);

                $_SESSION['admin_logged_in'] = true;
                $_SESSION['admin_username'] = $user['username'];
                $_SESSION['admin_nombre'] = $user['nombre'];
            } else {
                // Limpiar sesión de admin para evitar conflictos
                unset($_SESSION['admin_logged_in']);
                unset($_SESSION['admin_username']);
                unset($_SESSION['admin_nombre']);

                $_SESSION['client_logged_in'] = true;
                $_SESSION['client_id'] = $user['id'] ?? uniqid('usr_');
                $_SESSION['client_nombre'] = $user['nombre'];
                $_SESSION['client_email'] = $user['email'];
                $_SESSION['client_level'] = $user['level'] ?? 'unverified';
            }

            echo json_encode([
                'success' => true,
                'role' => $userRole,
                'user' => [
                    'nombre' => $user['nombre'],
                    'email' => $user['email'] ?? ''
                ]
            ]);
            exit;
        }
    }

    http_response_code(401);
    echo json_encode(['error' => 'Usuario o contraseña incorrectos']);
    exit;
}

if ($action === 'logout' && $method === 'POST') {
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'check' && $method === 'GET') {
    if ($requestedRole === 'admin') {
        if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in']) {
            echo json_encode([
                'logged_in' => true,
                'role' => 'admin',
                'username' => $_SESSION['admin_username'] ?? '',
                'nombre' => $_SESSION['admin_nombre'] ?? ''
            ]);
        } else {
            echo json_encode(['logged_in' => false]);
        }
    } else {
        if (isset($_SESSION['client_logged_in']) && $_SESSION['client_logged_in']) {
            $userId = $_SESSION['client_id'] ?? '';
            $currentLevel = $_SESSION['client_level'] ?? 'unverified';
            $currentName = $_SESSION['client_nombre'] ?? '';

            // Sincronizar nivel desde JSON para captar cambios administrativos sin relog
            $uFile = __DIR__ . '/../../data/users.json';
            if (file_exists($uFile)) {
                $users = json_decode(file_get_contents($uFile), true) ?: [];
                foreach ($users as $u) {
                    if (($u['id'] ?? '') === $userId) {
                        $currentLevel = $u['level'] ?? 'unverified';
                        $currentName = $u['nombre'] ?? $currentName;
                        // Actualizar sesión para subsiguientes chequeos rápidos
                        $_SESSION['client_level'] = $currentLevel;
                        $_SESSION['client_nombre'] = $currentName;
                        break;
                    }
                }
            }

            echo json_encode([
                'logged_in' => true,
                'role' => 'client',
                'id' => $userId,
                'nombre' => $currentName,
                'level' => $currentLevel
            ]);
        } else {
            echo json_encode(['logged_in' => false]);
        }
    }
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Acción inválida']);
?>