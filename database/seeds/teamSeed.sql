-- Sample team (3 people, no photo -> the website shows a profile icon). Only added when the team table is empty.
INSERT INTO team (name, designation, bio, linkedin, image, status)
SELECT * FROM (
  SELECT 'Harsh Patel' AS name, 'Founder & Director' AS designation, 'Leads Spoonly with one goal: eco friendly paper cutlery that every kitchen and caterer can trust.' AS bio, NULL AS linkedin, NULL AS image, 'active' AS status
  UNION ALL SELECT 'Nirav Shah', 'Operations Manager', 'Looks after production and on-time delivery, so every bulk order reaches you ready and right.', NULL, NULL, 'active'
  UNION ALL SELECT 'Riya Desai', 'Customer Support', 'Your first point of contact for quotes, samples and repeat orders on call and WhatsApp.', NULL, NULL, 'active'
) t WHERE NOT EXISTS (SELECT 1 FROM team);
