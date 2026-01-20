<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Set Peru timezone
date_default_timezone_set('America/Lima');

session_start();

// Auth check: allow either admin, client, or public list
$isAdmin = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
$isClient = isset($_SESSION['client_logged_in']) && $_SESSION['client_logged_in'] === true;
$action = $_GET['action'] ?? '';

// IMPORTANTE: Definir SIEMPRE $isPublicRequest para que esté disponible en toda la lógica
$isPublicRequest = isset($_GET['public']) && $_GET['public'] === 'true';

if (!$isAdmin && !$isClient) {
    // Only allow 'list' action for public users IF they explicitly request public data
    if ($_SERVER['REQUEST_METHOD'] !== 'GET' || $action !== 'list' || !$isPublicRequest) {
        http_response_code(401);
        echo json_encode(['error' => 'No autorizado']);
        exit;
    }
}

$dataFile = __DIR__ . '/../../data/operations.json';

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

    // Bloqueo compartido para lectura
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

    // Bloqueo exclusivo para escritura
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

// Determinar acción
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            // Headers Anti-Caché para asegurar actualización inmediata (F5)
            header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
            header("Cache-Control: post-check=0, pre-check=0", false);
            header("Pragma: no-cache");

            if ($action === 'list') {
                $lock = getLockedData();
                $operations = $lock['data'];
                releaseOnly($lock['fp']);

                $userId = $_SESSION['client_id'] ?? null;
                $requestAdminView = isset($_GET['admin_view']) && $_GET['admin_view'] === 'true';

                // 1. Filtrado por contexto
                if ($isAdmin && $requestAdminView) {
                    // Admin ve todo SOLO si lo pide explícitamente (para el Panel Admin)
                } elseif (($isClient || ($isAdmin && !$requestAdminView)) && !$isPublicRequest) {
                    // Si es cliente, o es admin pero está en una vista de usuario (Dashboard), filtrar por su ID
                    $filterId = $userId;
                    if ($isAdmin && !$isClient)
                        $filterId = 'admin';

                    $operations = array_values(array_filter($operations, function ($op) use ($filterId) {
                        return isset($op['user_id']) && $op['user_id'] === $filterId;
                    }));
                } else {
                    // Público: PRIVACIDAD ESTRICTA
                    $uFile = __DIR__ . '/../../data/users.json';
                    $users = json_decode(file_get_contents($uFile), true) ?: [];
                    $publicUserIds = [];
                    // $unverifiedUserIds = []; // No longer strictly needed if we just check inclusion

                    $publicLevels = ['bronce', 'plata', 'oro', 'platino', 'diamante'];

                    foreach ($users as $u) {
                        $uid = (string) ($u['id'] ?? ($u['username'] ?? ''));
                        if ($uid === '')
                            continue;
                        $lvl = strtolower($u['level'] ?? 'unverified');
                        if (in_array($lvl, $publicLevels)) {
                            $publicUserIds[] = $uid;
                        }
                    }

                    $operations = array_values(array_filter($operations, function ($op) use ($publicUserIds) {
                        $opUid = (string) ($op['user_id'] ?? '');

                        // 1. El Administrador es SIEMPRE público
                        if ($opUid === 'admin')
                            return true;

                        // 2. Legacy: Admin por nombre
                        if ($opUid === '' && isset($op['cliente_nombre']) && $op['cliente_nombre'] === 'Administrador')
                            return true;

                        // 3. Flag explícito 'visible_publica' (Snapshot al crear)
                        // SOLO operaciones con este flag en true son públicas.
                        // Esto asegura que usuarios no verificados nunca aparezcan,
                        // y que el nivel al momento de CREAR la operación es lo que cuenta.
                        if (isset($op['visible_publica'])) {
                            return $op['visible_publica'] === true;
                        }

                        // 4. FALLBACK RESTRINGIDO: Si no hay flag, NO mostrar en público.
                        // Esto protege operaciones antiguas sin flag y cualquier error de guardado.
                        return false;
                    }));

                    // FIXED: Eliminated incorrect array_slice(0, 50) that was truncating to oldest operations.
                    // Data will be reversed (Newest First) and Paginated below.
                }

                // Enriquecimiento para Admin
                if ($isAdmin) {
                    $uFile = __DIR__ . '/../../data/users.json';
                    $users = json_decode(file_get_contents($uFile), true) ?: [];
                    $uMap = [];
                    foreach ($users as $u) {
                        $uMap[$u['id'] ?? 'none'] = [
                            'nombre' => $u['nombre'] ?? 'Usuario',
                            'email' => $u['email'] ?? '',
                            'whatsapp' => $u['whatsapp'] ?? '',
                            'level' => strtolower($u['level'] ?? 'unverified')
                        ];
                    }
                }

                $operations = array_reverse($operations);

                $page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
                $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 10;
                if (!$isAdmin && !$isClient)
                    $limit = 10;

                $offset = ($page - 1) * $limit;
                $total = count($operations);
                $pagedData = array_slice($operations, $offset, $limit);

                if ($isAdmin) {
                    foreach ($pagedData as &$op) {
                        $uid = $op['user_id'] ?? '';
                        if ($uid === 'admin') {
                            $op['cliente_nombre'] = 'Administrador';
                            $op['cliente_email'] = 'admin@solex.com';
                            $op['cliente_whatsapp'] = '';
                            $op['cliente_level'] = 'diamante';
                        } else {
                            $info = $uMap[$uid] ?? null;
                            $op['cliente_nombre'] = $info['nombre'] ?? 'Invitado';
                            $op['cliente_email'] = $info['email'] ?? '';
                            $op['cliente_whatsapp'] = $info['whatsapp'] ?? '';
                            $op['cliente_level'] = $info['level'] ?? 'unverified';
                        }
                    }
                    unset($op); // Seguridad contra referencias persistentes
                }

                if ($action === 'debug_paths') {
                    echo json_encode([
                        'dataFile' => realpath($dataFile),
                        'usersFile' => realpath(__DIR__ . '/../../data/users.json'),
                        'dir' => __DIR__,
                        'session' => $_SESSION
                    ]);
                    exit;
                }

                echo json_encode([
                    'success' => true,
                    'data' => $pagedData,
                    'pagination' => [
                        'total' => $total,
                        'page' => $page,
                        'limit' => $limit,
                        'pages' => ceil($total / $limit)
                    ]
                ]);
            }
            break;

        case 'POST':
            if ($action === 'create') {
                $input = json_decode(file_get_contents('php://input'), true);
                $userId = $_SESSION['client_id'] ?? 'admin';
                $isAdminSession = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;

                $userLevel = 'unverified'; // Default seguro
                $targetUserId = $input['user_id'] ?? ($isAdminSession ? 'admin' : $userId);

                if ($targetUserId === 'admin') {
                    $userLevel = 'diamante';
                } else {
                    $uFile = __DIR__ . '/../../data/users.json';
                    $users = json_decode(file_get_contents($uFile), true) ?: [];
                    foreach ($users as $u) {
                        if ($u['id'] === $targetUserId) {
                            $userLevel = strtolower($u['level'] ?? 'unverified');
                            break;
                        }
                    }
                }

                $lock = getLockedData();
                $operations = $lock['data'];

                if (!$isAdminSession) {
                    $tenMins = time() - 600;
                    $recent = array_filter($operations, function ($op) use ($userId, $tenMins) {
                        return ($op['user_id'] ?? '') === $userId && ($op['timestamp'] ?? 0) > $tenMins;
                    });

                    $max = 3; // Default for 'bronce'
                    if ($userLevel === 'unverified') {
                        $max = 1;
                    } elseif ($userLevel === 'plata') {
                        $max = 5;
                    } elseif ($userLevel === 'oro') {
                        $max = 10;
                    } elseif ($userLevel === 'platino') {
                        $max = 20;
                    } elseif ($userLevel === 'diamante') {
                        $max = 999;
                    }

                    if (count($recent) >= $max) {
                        releaseOnly($lock['fp']);
                        http_response_code(429);
                        echo json_encode(['error' => 'Límite alcanzado.']);
                        exit;
                    }
                }

                $input['id'] = 'SLX-' . strtoupper(substr(uniqid(), -6));
                $input['user_id'] = $isAdminSession ? 'admin' : $userId;
                $input['timestamp'] = time();
                $input['fecha'] = date('d/m/Y');
                $input['hora'] = date('H:i:s');
                $input['estado'] = $isAdminSession ? ($input['estado'] ?? 'FINALIZADO') : 'PROCESANDO';

                // Visibility Logic: Bronce en adelante son públicos.
                $publicLevels = ['bronce', 'plata', 'oro', 'platino', 'diamante'];
                $isPublicTier = in_array($userLevel, $publicLevels);

                // Si es admin, puede elegir si es pública, pero por defecto los tiers bajos no lo son
                // Si es admin, SIEMPRE visible (Req 3: "se mostraran en la web principal").
                // Si es usuario, depende de su nivel (Req 1 y 2).
                if ($isAdminSession) {
                    $input['visible_publica'] = true;
                } else {
                    $input['visible_publica'] = $isPublicTier;
                }

                $operations[] = $input;
                saveDataAndRelease($lock['fp'], $operations);
                echo json_encode(['success' => true, 'data' => $input]);
            }
            break;

        case 'PUT':
            if ($action === 'update') {
                $input = json_decode(file_get_contents('php://input'), true);
                $lock = getLockedData();
                foreach ($lock['data'] as &$op) {
                    if ($op['id'] === $input['id']) {
                        $op = array_merge($op, $input);
                        saveDataAndRelease($lock['fp'], $lock['data']);
                        echo json_encode(['success' => true]);
                        exit;
                    }
                }
                releaseOnly($lock['fp']);
                http_response_code(404);
            }
            break;

        case 'DELETE':
            if ($action === 'delete') {
                $input = json_decode(file_get_contents('php://input'), true);
                $lock = getLockedData();
                $newData = array_values(array_filter($lock['data'], function ($op) use ($input) {
                    return $op['id'] !== $input['id'];
                }));
                saveDataAndRelease($lock['fp'], $newData);
                echo json_encode(['success' => true]);
            }
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>