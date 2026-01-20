<?php
// Visitor Tracking API
// Tracks unique visitors, page views, and country

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Set Peru timezone
date_default_timezone_set('America/Lima');

$dataFile = __DIR__ . '/../../data/visitors.json';
$action = $_GET['action'] ?? 'track';

// Ensure data directory exists
if (!file_exists(dirname($dataFile))) {
    mkdir(dirname($dataFile), 0755, true);
}

// Load existing data
function loadData($file)
{
    if (!file_exists($file)) {
        return [
            'total_views' => 0,
            'unique_visitors' => 0,
            'visitors' => [],
            'daily_stats' => [],
            'hourly_today' => [],
            'countries' => []
        ];
    }
    $data = json_decode(file_get_contents($file), true);
    if (!isset($data['countries']))
        $data['countries'] = [];
    return $data;
}

// Save data
function saveData($file, $data)
{
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT));
}

// Get visitor identifier (IP + User Agent hash)
function getVisitorId()
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $ua = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
    return md5($ip . $ua);
}

// Get real IP (behind proxy/cloudflare)
function getRealIP()
{
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        return $_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $ips = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        return trim($ips[0]);
    }
    if (!empty($_SERVER['HTTP_X_REAL_IP'])) {
        return $_SERVER['HTTP_X_REAL_IP'];
    }
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}

// Get country from IP using ip-api.com (free, 45 requests/min)
function getCountryFromIP($ip)
{
    // Skip local IPs
    if ($ip === '127.0.0.1' || $ip === '::1' || strpos($ip, '192.168.') === 0 || strpos($ip, '10.') === 0) {
        return ['code' => 'XX', 'name' => 'Local', 'flag' => '🏠'];
    }

    // Cache file to reduce API calls
    $cacheFile = __DIR__ . '/../../data/ip_cache.json';
    $cache = file_exists($cacheFile) ? json_decode(file_get_contents($cacheFile), true) : [];

    // Check cache first (cache for 7 days)
    if (isset($cache[$ip]) && time() - $cache[$ip]['time'] < 604800) {
        return $cache[$ip]['data'];
    }

    try {
        $ctx = stream_context_create(['http' => ['timeout' => 2]]);
        $response = @file_get_contents("http://ip-api.com/json/{$ip}?fields=status,countryCode,country", false, $ctx);

        if ($response) {
            $data = json_decode($response, true);
            if ($data['status'] === 'success') {
                $result = [
                    'code' => $data['countryCode'] ?? 'XX',
                    'name' => $data['country'] ?? 'Unknown',
                    'flag' => getCountryFlag($data['countryCode'] ?? 'XX')
                ];

                // Cache the result
                $cache[$ip] = ['time' => time(), 'data' => $result];
                file_put_contents($cacheFile, json_encode($cache));

                return $result;
            }
        }
    } catch (Exception $e) {
        // Silent fail
    }

    return ['code' => 'XX', 'name' => 'Unknown', 'flag' => '🌍'];
}

// Get flag emoji from country code
function getCountryFlag($code)
{
    $flags = [
        'PE' => '🇵🇪',
        'VE' => '🇻🇪',
        'CO' => '🇨🇴',
        'CL' => '🇨🇱',
        'AR' => '🇦🇷',
        'EC' => '🇪🇨',
        'MX' => '🇲🇽',
        'US' => '🇺🇸',
        'ES' => '🇪🇸',
        'BR' => '🇧🇷',
        'BO' => '🇧🇴',
        'PY' => '🇵🇾',
        'UY' => '🇺🇾',
        'CR' => '🇨🇷',
        'PA' => '🇵🇦',
        'GT' => '🇬🇹',
        'HN' => '🇭🇳',
        'SV' => '🇸🇻',
        'NI' => '🇳🇮',
        'DO' => '🇩🇴',
        'CU' => '🇨🇺',
        'PR' => '🇵🇷',
        'CA' => '🇨🇦',
        'GB' => '🇬🇧',
        'DE' => '🇩🇪',
        'FR' => '🇫🇷',
        'IT' => '🇮🇹',
        'PT' => '🇵🇹',
        'XX' => '🌍'
    ];
    return $flags[$code] ?? '🌍';
}

switch ($action) {
    case 'track':
        // Track a page view
        $data = loadData($dataFile);
        $visitorId = getVisitorId();
        $today = date('Y-m-d');
        $hour = date('H');
        $now = time();
        $ip = getRealIP();

        // Increment total views
        $data['total_views']++;

        // Check if new unique visitor (not seen in last 24 hours)
        $isNewVisitor = true;
        if (isset($data['visitors'][$visitorId])) {
            $lastVisit = $data['visitors'][$visitorId]['last_visit'] ?? 0;
            if ($now - $lastVisit < 86400) { // 24 hours
                $isNewVisitor = false;
            }
        }

        if ($isNewVisitor) {
            $data['unique_visitors']++;

            // Get country for new visitors
            $country = getCountryFromIP($ip);
            $countryCode = $country['code'];

            if (!isset($data['countries'][$countryCode])) {
                $data['countries'][$countryCode] = [
                    'name' => $country['name'],
                    'flag' => $country['flag'],
                    'count' => 0
                ];
            }
            $data['countries'][$countryCode]['count']++;
        }

        // Update visitor record
        $data['visitors'][$visitorId] = [
            'last_visit' => $now,
            'visits' => ($data['visitors'][$visitorId]['visits'] ?? 0) + 1,
            'first_seen' => $data['visitors'][$visitorId]['first_seen'] ?? $now
        ];

        // Daily stats
        if (!isset($data['daily_stats'][$today])) {
            $data['daily_stats'][$today] = ['views' => 0, 'unique' => 0, 'visitors' => []];
        }
        $data['daily_stats'][$today]['views']++;
        if (!in_array($visitorId, $data['daily_stats'][$today]['visitors'])) {
            $data['daily_stats'][$today]['visitors'][] = $visitorId;
            $data['daily_stats'][$today]['unique'] = count($data['daily_stats'][$today]['visitors']);
        }

        // Hourly stats for today
        if (!isset($data['hourly_today'][$hour])) {
            $data['hourly_today'][$hour] = 0;
        }
        $data['hourly_today'][$hour]++;

        // Clean old daily stats (keep last 30 days)
        $cutoff = date('Y-m-d', strtotime('-30 days'));
        foreach (array_keys($data['daily_stats']) as $date) {
            if ($date < $cutoff) {
                unset($data['daily_stats'][$date]);
            }
        }

        // Clean old visitors (not seen in 7 days)
        $visitorCutoff = $now - (7 * 86400);
        foreach ($data['visitors'] as $vid => $vdata) {
            if ($vdata['last_visit'] < $visitorCutoff) {
                unset($data['visitors'][$vid]);
            }
        }

        saveData($dataFile, $data);

        echo json_encode([
            'success' => true,
            'total_views' => $data['total_views'],
            'unique_visitors' => $data['unique_visitors']
        ]);
        break;

    case 'stats':
        // Get statistics (for admin panel)
        session_start();
        if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
            http_response_code(401);
            echo json_encode(['error' => 'No autorizado']);
            exit;
        }

        $data = loadData($dataFile);
        $today = date('Y-m-d');
        $yesterday = date('Y-m-d', strtotime('-1 day'));

        // Calculate stats
        $todayStats = $data['daily_stats'][$today] ?? ['views' => 0, 'unique' => 0];
        $yesterdayStats = $data['daily_stats'][$yesterday] ?? ['views' => 0, 'unique' => 0];

        // Last 7 days
        $last7Days = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = date('Y-m-d', strtotime("-$i days"));
            $dayName = date('D', strtotime("-$i days"));
            $last7Days[] = [
                'date' => $date,
                'day' => $dayName,
                'views' => $data['daily_stats'][$date]['views'] ?? 0,
                'unique' => $data['daily_stats'][$date]['unique'] ?? 0
            ];
        }

        // Sort countries by count
        $countries = $data['countries'] ?? [];
        uasort($countries, function ($a, $b) {
            return $b['count'] - $a['count'];
        });

        echo json_encode([
            'success' => true,
            'total_views' => $data['total_views'],
            'unique_visitors' => $data['unique_visitors'],
            'today' => $todayStats,
            'yesterday' => $yesterdayStats,
            'last_7_days' => $last7Days,
            'hourly_today' => $data['hourly_today'] ?? [],
            'active_visitors' => count($data['visitors']),
            'countries' => $countries
        ]);
        break;

    case 'reset':
        // Reset all stats (admin only)
        session_start();
        if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
            http_response_code(401);
            echo json_encode(['error' => 'No autorizado']);
            exit;
        }

        saveData($dataFile, [
            'total_views' => 0,
            'unique_visitors' => 0,
            'visitors' => [],
            'daily_stats' => [],
            'hourly_today' => [],
            'countries' => []
        ]);

        echo json_encode(['success' => true, 'message' => 'Estadísticas reiniciadas']);
        break;

    default:
        echo json_encode(['error' => 'Acción no válida']);
}
