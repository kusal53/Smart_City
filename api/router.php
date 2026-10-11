<?php

// Entry point for `php -S localhost:8000 -t . api/router.php`.
// The React app is served by Vite, which proxies /api to this server.

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (str_starts_with($path, '/api/uploads/')) {
    $file = __DIR__ . '/uploads/' . basename($path);
    if (!is_file($file)) {
        http_response_code(404);
        return true;
    }

    $types = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));

