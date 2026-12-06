-- Replaces ALL testimonials with local customer reviews (no photos -> the website shows a human icon).
-- Run with:  npm run db:reviews   (inside /backend)
DELETE FROM testimonials;

INSERT INTO testimonials (name, designation, message, rating, image, status) VALUES
('Jayesh Patel', 'Caterer, Surat', 'We order Spoonly in bulk for weddings and every pack arrives clean, strong and on time. Guests never complain about the spoons bending.', 5, NULL, 'active'),
('Kinjal Shah', 'Home maker, Ahmedabad', 'Used them for our family function and they looked so neat on the table. Smooth finish and good quality for the price.', 5, NULL, 'active'),
('Rakesh Mehta', 'Restaurant owner, Rajkot', 'Switched to Spoonly for our takeaway counter. Customers like the feel and we have had zero breakage complaints so far.', 5, NULL, 'active'),
('Hetal Desai', 'Event planner, Vadodara', 'Reliable supply and the team answers on WhatsApp quickly. Easy to place repeat orders before big events.', 4, NULL, 'active'),
('Mahesh Joshi', 'Sweet shop owner, Bhavnagar', 'Perfect for tasting and serving sweets. Food-safe, light and looks premium, our regular customers noticed the difference.', 5, NULL, 'active'),
('Pooja Trivedi', 'Cafe owner, Gandhinagar', 'Good quality at a fair rate and delivery was right on schedule. Will keep ordering for the cafe.', 4, NULL, 'active');
