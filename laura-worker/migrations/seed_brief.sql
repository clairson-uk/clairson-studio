INSERT INTO team_brief (chat, status, at) VALUES
('HQ','11 Dec: Laura Pro upgrades all day (competitor gaps, top posts, groups, regulars, trends you choose, Laura and Theo coach voices, one video at a time). Laura Pro is paused until Isreal tops up the AI credit at platform.claude.com. Working through Studio''s 42-point Laura Pro review next. Clairson is nominated in the MK Business Awards (3 categories).','2026-12-11T07:55:00Z'),
('Studio','11 Dec: testing Laura Pro and making the "how the agents work" videos in Isreal''s Chrome, which has no job limit. Wrote a 42-point review for HQ.','2026-12-11T07:55:00Z')
ON CONFLICT(chat) DO UPDATE SET status = excluded.status, at = excluded.at;
