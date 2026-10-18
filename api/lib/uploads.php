<?php

require_once __DIR__ . '/http.php';

const UPLOAD_MAX_BYTES = 3145728;
const UPLOAD_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

function uploads_dir()
{
    $dir = __DIR__ . '/../uploads';
    if (!is_dir($dir)) mkdir($dir, 0775, true);
    return $dir;
}

/**
 * Accepts a data URL produced by the browser, stores it as a file and returns its public path.
 * A value that is already a stored upload path is kept as it is.
 */
function store_image($value, $message = 'That image could not be saved.')
{
    if ($value === null || $value === '') return null;
    if (!is_string($value)) fail($message, 422);
    if (str_starts_with($value, '/api/uploads/')) {
        if (!preg_match('#^/api/uploads/[a-f0-9]{32}\.(jpg|png|webp)$#', $value)) fail($message, 422);
        return $value;
    }

