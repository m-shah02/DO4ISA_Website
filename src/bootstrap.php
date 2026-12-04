<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header('Cache-Control: no-store');

function env_required(string $name): string
{
    $value = getenv($name);
    if ($value === false || trim($value) === '') {
        throw new RuntimeException("Missing server configuration: {$name}");
    }
    return $value;
}

function db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = env_required('DB_HOST');
    $port = getenv('DB_PORT') ?: '3306';
    $name = env_required('DB_NAME');
    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
    $connection = new PDO($dsn, env_required('DB_USER'), env_required('DB_PASSWORD'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $connection;
}

function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 65536) {
        respond(['error' => 'Invalid request body'], 400);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        respond(['error' => 'Invalid JSON body'], 400);
    }
    return $data;
}

function respond(array $body, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

function text_field(array $data, string $name, int $min, int $max): string
{
    $value = isset($data[$name]) && is_string($data[$name]) ? trim($data[$name]) : '';
    $length = mb_strlen($value);
    if ($length < $min || $length > $max) {
        respond(['error' => "Invalid {$name}"], 422);
    }
    return $value;
}

function bearer_token(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer ([A-Za-z0-9_-]{43})$/', $header, $matches)) {
        respond(['error' => 'Authentication required'], 401);
    }
    return $matches[1];
}

function session_user(PDO $db): array
{
    $tokenHash = hash('sha256', bearer_token());
    $statement = $db->prepare(
        'SELECT u.id, u.name, u.username, u.email, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = :token_hash AND s.expires_at > UTC_TIMESTAMP()
         LIMIT 1'
    );
    $statement->execute(['token_hash' => $tokenHash]);
    $user = $statement->fetch();
    if (!$user) {
        respond(['error' => 'Session expired'], 401);
    }

    $db->prepare('UPDATE sessions SET last_used_at = UTC_TIMESTAMP() WHERE token_hash = :token_hash')
        ->execute(['token_hash' => $tokenHash]);
    return portal_user($user);
}

function portal_user(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'collection' => 'users',
        'name' => $row['name'],
        'username' => $row['username'],
        'email' => $row['email'],
        'role' => $row['role'],
    ];
}

function issue_session(PDO $db, int $userId): string
{
    $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    $statement = $db->prepare(
        'INSERT INTO sessions (user_id, token_hash, expires_at)
         VALUES (:user_id, :token_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 2 HOUR))'
    );
    $statement->execute([
        'user_id' => $userId,
        'token_hash' => hash('sha256', $token),
    ]);
    return $token;
}

function incident_json(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'reference' => $row['reference_code'],
        'title' => $row['title'],
        'category' => $row['category'],
        'severity' => $row['severity'],
        'occurredAt' => gmdate(DATE_ATOM, strtotime($row['occurred_at'] . ' UTC')),
        'description' => $row['description'],
        'actionsTaken' => $row['actions_taken'],
        'visibility' => $row['visibility'],
        'status' => $row['status'],
        'createdAt' => gmdate(DATE_ATOM, strtotime($row['created_at'] . ' UTC')),
    ];
}
