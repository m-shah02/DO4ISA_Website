<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/src/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$scriptDirectory = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
if ($scriptDirectory !== '' && str_starts_with($path, $scriptDirectory)) {
    $path = substr($path, strlen($scriptDirectory));
}
$path = '/' . trim($path, '/');

try {
    $db = db();

    if ($method === 'GET' && $path === '/health') {
        respond(['status' => 'ok', 'storage' => 'mysql']);
    }

    if ($method === 'POST' && $path === '/register') {
        $data = json_input();
        $name = text_field($data, 'name', 2, 80);
        $username = strtolower(text_field($data, 'username', 3, 32));
        $email = strtolower(text_field($data, 'email', 5, 254));
        $password = text_field($data, 'password', 12, 128);

        if (!preg_match('/^[a-z0-9._-]{3,32}$/', $username) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respond(['error' => 'Invalid registration details'], 422);
        }

        $algorithm = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
        $hash = password_hash($password, $algorithm);
        if ($hash === false) {
            throw new RuntimeException('Password hashing failed');
        }

        try {
            $statement = $db->prepare(
                "INSERT INTO users (name, username, email, password_hash, role)
                 VALUES (:name, :username, :email, :password_hash, 'reporter')"
            );
            $statement->execute(compact('name', 'username', 'email') + ['password_hash' => $hash]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                respond(['error' => 'Account could not be created'], 409);
            }
            throw $error;
        }

        $id = (int) $db->lastInsertId();
        $token = issue_session($db, $id);
        respond([
            'token' => $token,
            'user' => portal_user(compact('id', 'name', 'username', 'email') + ['role' => 'reporter']),
        ], 201);
    }

    if ($method === 'POST' && $path === '/login') {
        $data = json_input();
        $username = strtolower(text_field($data, 'username', 1, 32));
        $password = text_field($data, 'password', 1, 128);
        $ipHash = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');

        $attempts = $db->prepare(
            'SELECT COUNT(*) FROM login_attempts
             WHERE username = :username AND succeeded = FALSE
             AND attempted_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE)'
        );
        $attempts->execute(['username' => $username]);
        if ((int) $attempts->fetchColumn() >= 5) {
            respond(['error' => 'Invalid username or password'], 429);
        }

        $statement = $db->prepare(
            'SELECT id, name, username, email, role, password_hash FROM users WHERE username = :username LIMIT 1'
        );
        $statement->execute(['username' => $username]);
        $user = $statement->fetch();
        $valid = $user && password_verify($password, $user['password_hash']);

        $db->prepare(
            'INSERT INTO login_attempts (username, ip_hash, succeeded) VALUES (:username, :ip_hash, :succeeded)'
        )->execute(['username' => $username, 'ip_hash' => $ipHash, 'succeeded' => $valid ? 1 : 0]);

        if (!$valid) {
            usleep(250000);
            respond(['error' => 'Invalid username or password'], 401);
        }

        $db->prepare('DELETE FROM login_attempts WHERE username = :username')
            ->execute(['username' => $username]);

        if (password_needs_rehash($user['password_hash'], defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT)) {
            $newHash = password_hash($password, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT);
            $db->prepare('UPDATE users SET password_hash = :hash WHERE id = :id')
                ->execute(['hash' => $newHash, 'id' => $user['id']]);
        }

        $token = issue_session($db, (int) $user['id']);
        respond(['token' => $token, 'user' => portal_user($user)]);
    }

    if ($method === 'GET' && $path === '/me') {
        respond(session_user($db));
    }

    if ($method === 'POST' && $path === '/logout') {
        $tokenHash = hash('sha256', bearer_token());
        $db->prepare('DELETE FROM sessions WHERE token_hash = :token_hash')
            ->execute(['token_hash' => $tokenHash]);
        respond(['success' => true]);
    }

    if ($method === 'GET' && $path === '/incidents') {
        $user = session_user($db);
        if ($user['role'] === 'reviewer') {
            $statement = $db->query('SELECT * FROM incidents ORDER BY created_at DESC LIMIT 50');
        } else {
            $statement = $db->prepare(
                "SELECT * FROM incidents
                 WHERE reporter_id = :user_id OR visibility = 'organisation'
                 ORDER BY created_at DESC LIMIT 50"
            );
            $statement->execute(['user_id' => $user['id']]);
        }
        $docs = array_map('incident_json', $statement->fetchAll());
        respond(['docs' => $docs, 'totalDocs' => count($docs)]);
    }

    if ($method === 'POST' && $path === '/incidents') {
        $user = session_user($db);
        $data = json_input();
        $title = text_field($data, 'title', 5, 120);
        $description = text_field($data, 'description', 20, 4000);
        $actionsTaken = isset($data['actionsTaken']) && is_string($data['actionsTaken'])
            ? trim($data['actionsTaken'])
            : null;
        if ($actionsTaken !== null && mb_strlen($actionsTaken) > 2000) {
            respond(['error' => 'Invalid actionsTaken'], 422);
        }

        $allowedCategories = ['phishing', 'malware', 'access', 'data', 'availability', 'other'];
        $allowedSeverities = ['low', 'medium', 'high', 'critical'];
        $allowedVisibilities = ['organisation', 'private'];
        $category = $data['category'] ?? '';
        $severity = $data['severity'] ?? '';
        $visibility = $data['visibility'] ?? '';
        if (
            !in_array($category, $allowedCategories, true) ||
            !in_array($severity, $allowedSeverities, true) ||
            !in_array($visibility, $allowedVisibilities, true)
        ) {
            respond(['error' => 'Invalid classification'], 422);
        }

        if (
            !isset($data['occurredAt']) ||
            !is_string($data['occurredAt']) ||
            trim($data['occurredAt']) === ''
        ) {
            respond(['error' => 'Invalid incident time'], 422);
        }

        $date = DateTimeImmutable::createFromFormat(
            '!Y-m-d\TH:i:s\Z',
            $data['occurredAt'],
            new DateTimeZone('UTC')
        );

        $errors = DateTimeImmutable::getLastErrors();

        if (
            $date === false ||
            ($errors !== false &&
                ($errors['warning_count'] > 0 || $errors['error_count'] > 0))
        ) {
            respond(['error' => 'Invalid incident time'], 422);
        }

        if ($date > new DateTimeImmutable('+1 minute')) {
            respond(['error' => 'Invalid incident time'], 422);
        }

        $occurred = $date;

        $reference = 'CIR-' . gmdate('Y') . '-' . strtoupper(bin2hex(random_bytes(8)));
        $db->beginTransaction();
        try {
            $statement = $db->prepare(
                "INSERT INTO incidents
                 (reference_code, reporter_id, title, category, severity, occurred_at, description, actions_taken, visibility, status)
                 VALUES
                 (:reference_code, :reporter_id, :title, :category, :severity, :occurred_at, :description, :actions_taken, :visibility, 'new')"
            );
            $statement->execute([
                'reference_code' => $reference,
                'reporter_id' => $user['id'],
                'title' => $title,
                'category' => $category,
                'severity' => $severity,
                'occurred_at' => $occurred->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'),
                'description' => $description,
                'actions_taken' => $actionsTaken ?: null,
                'visibility' => $visibility,
            ]);
            $incidentId = (int) $db->lastInsertId();
            $snapshot = json_encode([
                'reference' => $reference,
                'title' => $title,
                'category' => $category,
                'severity' => $severity,
                'status' => 'new',
                'visibility' => $visibility,
            ], JSON_THROW_ON_ERROR);
            $db->prepare(
                "INSERT INTO incident_versions (incident_id, actor_id, event_type, snapshot)
                 VALUES (:incident_id, :actor_id, 'created', :snapshot)"
            )->execute(['incident_id' => $incidentId, 'actor_id' => $user['id'], 'snapshot' => $snapshot]);
            $db->commit();
        } catch (Throwable $error) {
            $db->rollBack();
            throw $error;
        }

        $statement = $db->prepare('SELECT * FROM incidents WHERE id = :id');
        $statement->execute(['id' => $incidentId]);
        respond(incident_json($statement->fetch()), 201);
    }

    respond(['error' => 'Not found'], 404);
} catch (Throwable $error) {
    error_log($error->getMessage());
    respond(['error' => 'Internal server error'], 500);
}
