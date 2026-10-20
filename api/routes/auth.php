<?php

function user_record($id)
{
    $user = fetch_one(
        'SELECT u.id, u.first_name, u.last_name, u.email, u.mobile, u.role, u.organisation, u.bio, u.area,
                u.city, u.ward_id, w.name AS ward, u.avatar_url, u.password_changed_at, u.created_at,
                u.two_factor_pin_hash
         FROM users u
         JOIN wards w ON w.id = u.ward_id
         WHERE u.id = ?',
        [$id],
    );

    if (!$user) return null;

    $user['two_factor_enabled'] = $user['two_factor_pin_hash'] !== null;
    unset($user['two_factor_pin_hash']);
    $user['password_changed_at'] = iso($user['password_changed_at']);
    $user['created_at'] = iso($user['created_at']);

    return $user;
}

function settings_record($userId)
{
    $settings = fetch_one(
        'SELECT push_notifications, email_updates, sms_alerts FROM user_settings WHERE user_id = ?',
        [$userId],
    );

    if (!$settings) {
        query('INSERT INTO user_settings (user_id) VALUES (?)', [$userId]);
        return settings_record($userId);
    }

    $settings['push_notifications'] = (bool) $settings['push_notifications'];
    $settings['email_updates'] = (bool) $settings['email_updates'];
    $settings['sms_alerts'] = (bool) $settings['sms_alerts'];

    return $settings;
}

function sign_in($userId, $remember)
{
    // The only place a session is created, so it is also the only place that has to
    // check the address was confirmed. Nothing behind require_auth() can be reached
    // without passing through here first.
    if (!fetch_value('SELECT email_verified_at FROM users WHERE id = ?', [$userId])) {
        fail('Confirm your email address before signing in.', 403);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    unset($_SESSION['pending_user_id'], $_SESSION['pending_email_user_id'], $_SESSION['pending_email'], $_SESSION['pending_login_user_id'], $_SESSION['pending_login_email'], $_SESSION['pending_login_remember']);

    if ($remember) {
        $_SESSION['remember'] = true;
        remember_session_cookie();
    }

    return ['user' => user_record($userId), 'settings' => settings_record($userId)];
}

function auth_me()
{
    $id = current_user_id();

    // A half-finished sign-up is reported too, so reloading the confirmation screen
    // lands back on it instead of on the sign-in form.
    $pendingEmail = isset($_SESSION['pending_email']) ? $_SESSION['pending_email'] : null;
    $pendingLoginEmail = isset($_SESSION['pending_login_email']) ? $_SESSION['pending_login_email'] : null;

    if ($id === 0) return json_response(['user' => null, 'settings' => null, 'pending_email' => $pendingEmail, 'pending_login_email' => $pendingLoginEmail]);

    $user = user_record($id);
    if (!$user) {
        clear_session();
        return json_response(['user' => null, 'settings' => null, 'pending_email' => null, 'pending_login_email' => null]);
    }

    json_response(['user' => $user, 'settings' => settings_record($id), 'pending_email' => null, 'pending_login_email' => null]);
}

