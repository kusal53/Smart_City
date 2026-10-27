<?php

/*
 * Every notification in the app is written here and nowhere else.
 *
 * The rest of the code never inserts a row itself. It calls one of the
 * notify_*() functions near the bottom, which decide who has a stake in what
 * just happened and what each of them should be told. Keeping the whole
 * decision in one file is what stops the same event being announced twice from
 * two different places, or being missed because a new route forgot to do it.
 *
 * Nobody is told about something they did themselves. Each actionable event
 * gets its own row so live clients can reliably pick up every new alert.
 */

/* ---------------- writing ---------------- */

// The single writer. $actorId is whoever caused the event, and is skipped so
// people are not told about their own actions.
function notify($userId, $type, $reportId, $title, $body, $actorId = null)
{
    $userId = (int) $userId;
    if ($userId === 0 || $userId === (int) $actorId) return;

    $title = mb_substr($title, 0, 160);
    $body = mb_substr($body, 0, 400);

    query(
        'INSERT INTO notifications (user_id, type, actor_id, report_id, title, body) VALUES (?, ?, ?, ?, ?, ?)',
        [$userId, $type, $actorId ?: null, $reportId, $title, $body],
    );
}

function notify_many($userIds, $type, $reportId, $title, $body, $actorId = null)
{
    foreach (array_unique(array_map('intval', $userIds)) as $userId) {
        notify($userId, $type, $reportId, $title, $body, $actorId);
    }
}

/* ---------------- who cares about a report ---------------- */

