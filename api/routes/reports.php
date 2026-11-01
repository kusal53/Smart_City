<?php

const REPORT_CATEGORIES = ['road', 'water', 'power', 'waste', 'lighting', 'others'];
const REPORT_STATUSES = ['pending', 'in_progress', 'resolved'];
const MAX_PHOTOS = 4;

function report_select()
{
    return 'SELECT r.id, r.ticket_id, r.user_id, r.ward_id, w.name AS ward, r.category, r.title, r.description,
                   r.location, r.status, r.resolution_summary, r.resolved_by, r.resolved_at,
                   r.created_at, r.updated_at,
                   CONCAT(u.first_name, " ", u.last_name) AS author_name, u.avatar_url AS author_avatar_url,
                   (SELECT COUNT(*) FROM report_upvotes v WHERE v.report_id = r.id) AS upvotes,
                   EXISTS (SELECT 1 FROM report_upvotes v WHERE v.report_id = r.id AND v.user_id = :viewer_vote) AS upvoted,
                   (SELECT COUNT(*) FROM comments c WHERE c.report_id = r.id) AS comment_count
            FROM reports r
            JOIN users u ON u.id = r.user_id
            JOIN wards w ON w.id = r.ward_id';
}

function shape_reports($rows)
{
    if (!$rows) return [];

    $ids = array_column($rows, 'id');
    $placeholders = implode(',', array_fill(0, count($ids), '?'));

    $photos = [];
    foreach (fetch_all("SELECT report_id, url FROM report_photos WHERE report_id IN ($placeholders) ORDER BY position", $ids) as $photo) {
        $photos[$photo['report_id']][] = $photo['url'];
    }

