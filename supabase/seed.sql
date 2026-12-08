-- Development seed: Grade 9 Science, Chapter 7 "Work, Energy, and Simple Machines".
--
-- IMPORTANT: lesson text below is ORIGINAL PLACEHOLDER WRITING for development only.
-- It is not NCERT textbook copy and has not been reviewed by an academic owner.
-- Before production, every page must be authored/reviewed against the source chapter
-- (printed pages 116-139) and published through the curriculum approval workflow.
-- The version is marked published here only so the app has something to show.
-- Safe to run more than once: every insert ignores rows that already exist.

insert into public.curriculum_versions (id, board, grade, subject, textbook, edition, version, status, published_at)
values ('00000000-0000-4000-8000-000000000001', 'CBSE', '9', 'Science', 'Exploration', 'dev',
        '0.1-dev-placeholder', 'published', now())
on conflict do nothing;

insert into public.chapters (id, curriculum_version_id, chapter_number, title, slug, sequence)
values ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000001',
        7, 'Work, Energy, and Simple Machines', 'work-energy-simple-machines', 7)
on conflict do nothing;

insert into public.sections (id, chapter_id, section_code, title, sequence) values
  ('00000000-0000-4000-8000-000000000071', '00000000-0000-4000-8000-000000000007', '7.1', 'Work Done by a Constant Force', 1),
  ('00000000-0000-4000-8000-000000000072', '00000000-0000-4000-8000-000000000007', '7.2', 'The Work-Energy Theorem', 2),
  ('00000000-0000-4000-8000-000000000073', '00000000-0000-4000-8000-000000000007', '7.3', 'Forms of Energy', 3),
  ('00000000-0000-4000-8000-000000000074', '00000000-0000-4000-8000-000000000007', '7.4', 'Mechanical Energy', 4),
  ('00000000-0000-4000-8000-000000000075', '00000000-0000-4000-8000-000000000007', '7.5', 'Power', 5),
  ('00000000-0000-4000-8000-000000000076', '00000000-0000-4000-8000-000000000007', '7.6', 'Simple Machines', 6)
on conflict do nothing;

insert into public.lesson_pages (section_id, sequence, title, teaching_text, practical_example, activity, key_point, formula, content_status) values
('00000000-0000-4000-8000-000000000071', 1, 'What "work" means in science',
 'In everyday speech, reading a book feels like work. In science, work is done only when a force makes something move. If you push a wall and it does not move, you may feel tired, but no work is done on the wall.',
 'Pulling a school bag across the floor: your pull is the force, the bag moves, so you do work on the bag.',
 'Push a book across your desk, then push hard against the wall. Which one counts as work in science? Why?',
 'Work needs two things: a force, and movement (displacement) caused by that force.',
 'W = F × s', 'published'),
('00000000-0000-4000-8000-000000000071', 2, 'Positive, negative and zero work',
 'Direction matters. When the force acts along the direction of motion, work is positive. When the force acts against the motion, like friction slowing a rolling ball, work is negative. When the force is at right angles to the motion, it does zero work.',
 'Carrying a bag while walking on level ground: your upward holding force is at right angles to your forward motion, so it does no work on the bag.',
 null,
 'The sign of work depends on the angle between force and displacement.',
 'W = F × s (force along the displacement)', 'published'),
('00000000-0000-4000-8000-000000000071', 3, 'Measuring work: the joule',
 'Work is measured in joules (J). One joule is the work done when a force of one newton moves an object one metre in the direction of the force.',
 'Lifting a 1 kg packet of sugar about 10 cm takes roughly 1 J of work.',
 'Calculate: a force of 20 N pushes a box 3 m along the floor. How much work is done?',
 '1 J = 1 N × 1 m', 'W = F × s', 'published'),
('00000000-0000-4000-8000-000000000072', 1, 'Work and energy are linked',
 'Energy is the ability to do work. When work is done on an object, its energy changes by the same amount. This idea is called the work-energy theorem.',
 'A bowler does work on a cricket ball while throwing it. That work becomes the ball''s energy of motion.',
 null,
 'Work done on an object equals the change in its energy.',
 'W = change in energy', 'published'),
('00000000-0000-4000-8000-000000000073', 1, 'Energy comes in many forms',
 'Energy appears as motion, height, heat, light, sound, electrical and chemical energy. Energy can change from one form to another, but it is not created from nothing.',
 'A torch changes chemical energy in its cells into electrical energy, then into light and a little heat.',
 'List three devices at home and the energy changes that happen inside each.',
 'Energy transforms from one form to another.', null, 'published'),
('00000000-0000-4000-8000-000000000074', 1, 'Kinetic energy',
 'Kinetic energy is the energy an object has because it is moving. It grows with mass, and it grows very quickly with speed: doubling the speed makes the kinetic energy four times larger.',
 'A cycle going fast is much harder to stop than the same cycle going slowly.',
 null,
 'Kinetic energy depends on mass and on speed squared.',
 'KE = ½ m v²', 'published'),
('00000000-0000-4000-8000-000000000074', 2, 'Gravitational potential energy',
 'An object raised above the ground stores energy because of its height. The higher and heavier it is, the more energy it stores.',
 'Water stored high in a dam has potential energy that can turn turbines as it flows down.',
 null,
 'Potential energy depends on mass, gravity and height.',
 'PE = m g h', 'published'),
('00000000-0000-4000-8000-000000000074', 3, 'Mechanical energy is conserved',
 'Mechanical energy is the sum of kinetic and potential energy. If we ignore friction and air resistance, the total stays the same: as a falling object loses height, it gains speed.',
 'On a swing, you are fastest at the bottom (most KE) and slowest at the top (most PE).',
 'Drop a ball and watch it bounce. Why does each bounce get lower?',
 'Without friction, KE + PE stays constant.',
 'ME = KE + PE', 'published'),
('00000000-0000-4000-8000-000000000075', 1, 'Power: how fast work is done',
 'Power tells us how quickly work is done. Two students may climb the same stairs and do the same work, but the one who climbs faster has more power. Power is measured in watts (W).',
 'A 100 W bulb uses energy twice as fast as a 50 W bulb.',
 'Time yourself climbing a flight of stairs. Estimate your work (your weight × height) and your power.',
 '1 watt = 1 joule per second.',
 'P = W / t', 'published'),
('00000000-0000-4000-8000-000000000076', 1, 'Effort, load and mechanical advantage',
 'A simple machine helps us do work more easily. The force we apply is the effort, and the weight we move is the load. Mechanical advantage tells us how many times the machine multiplies our effort. Machines change the size or direction of a force, but in the ideal case they do not reduce the total work.',
 'A bottle opener lets a small push from your hand lift a tightly fixed cap.',
 null,
 'Machines make work easier, not smaller.',
 'MA = load / effort', 'published'),
('00000000-0000-4000-8000-000000000076', 2, 'Pulleys',
 'A fixed pulley changes the direction of the force: you pull down to lift a load up. A single fixed pulley has a mechanical advantage of 1, so it does not reduce the effort needed.',
 'Raising a flag: you pull the rope down and the flag goes up.',
 null,
 'A fixed pulley changes direction; MA = 1.',
 'MA (fixed pulley) = 1', 'published'),
('00000000-0000-4000-8000-000000000076', 3, 'Inclined planes',
 'An inclined plane is a sloping surface. Pushing a load up a long gentle slope needs less force than lifting it straight up, but you move it a longer distance.',
 'Ramps help move heavy drums onto a truck.',
 null,
 'Longer slope, smaller effort.',
 'MA (ideal inclined plane) = length / height', 'published'),
('00000000-0000-4000-8000-000000000076', 4, 'Levers',
 'A lever is a rigid bar that turns about a fixed point called the fulcrum. Levers are grouped into three classes depending on where the fulcrum, load and effort are placed.',
 'A see-saw, a wheelbarrow and a pair of tongs are all levers, one of each class.',
 'Find a lever at home. Point out the fulcrum, the load and the effort.',
 'A longer effort arm gives a bigger mechanical advantage.',
 'MA (ideal lever) = effort arm / load arm', 'published')
on conflict do nothing;

-- Key words and quick-check questions (placeholder) so the lesson's quick checks work locally.
update public.lesson_pages set key_terms = '[{"term":"work","meaning":"Done when a force makes something move."},{"term":"force","meaning":"A push or a pull."},{"term":"displacement","meaning":"How far something moves, in a set direction."}]'::jsonb
where section_id = '00000000-0000-4000-8000-000000000071' and sequence = 1;
update public.lesson_pages set key_terms = '[{"term":"joules","meaning":"The unit of work and energy (J)."},{"term":"newton","meaning":"The unit of force (N)."}]'::jsonb
where section_id = '00000000-0000-4000-8000-000000000071' and sequence = 3;
update public.lesson_pages set key_terms = '[{"term":"Kinetic energy","meaning":"Energy an object has because it is moving."}]'::jsonb
where section_id = '00000000-0000-4000-8000-000000000074' and sequence = 1;

insert into public.quiz_questions (chapter_id, section_id, sequence, prompt, options, correct_option, explanation, content_status) values
('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000071', 1,
 'Riya pushes hard against a wall that does not move. How much work does she do on the wall?',
 '["A lot, because she is tired","Some, because she applied a force","None, because the wall did not move","It depends on how long she pushed"]', 2,
 'Work needs movement caused by the force. The wall did not move, so no work is done on it.', 'published'),
('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000071', 2,
 'A force of 20 N pushes a box 3 m along the floor. How much work is done?',
 '["6.7 J","23 J","60 J","17 J"]', 2, 'W = F × s = 20 N × 3 m = 60 J.', 'published'),
('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000071', 3,
 'Friction slows a rolling ball. The work done by friction is…',
 '["Positive","Negative","Zero","Infinite"]', 1, 'Friction acts against the motion, so its work is negative.', 'published'),
('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000071', 4,
 'What is the unit of work?',
 '["Watt","Newton","Joule","Metre"]', 2, 'Work is measured in joules: 1 J = 1 N × 1 m.', 'published'),
('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000072', 5,
 'A bowler does 50 J of work on a ball. By how much does the ball''s energy change?',
 '["0 J","25 J","50 J","100 J"]', 2, 'The work-energy theorem: work done equals the change in energy.', 'published')
on conflict do nothing;
