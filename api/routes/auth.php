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

