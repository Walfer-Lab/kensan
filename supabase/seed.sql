-- Seed baseline categories and initial Kensan assignments

insert into public.categories (slug, name, description) values
  ('photos', 'Photos', 'Daytime captures of storefronts, street signage, shelves, and physical landmarks.'),
  ('daily-video', 'Daily video', 'Short continuous clips documenting manual craft, kitchens, and workshop routines.'),
  ('voice-audio', 'Voice audio', 'Natural spoken prompts recorded cleanly in quiet indoor environments.'),
  ('field-research', 'Field research', 'Structured local observations paired with timestamped mobile verification.')
on conflict (slug) do nothing;

with cat as (
  select slug, id from public.categories
)
insert into public.tasks (
  title,
  short_description,
  description,
  instructions,
  category_id,
  difficulty,
  reward_amount,
  reward_currency,
  reward_inr_snapshot,
  usd_inr_rate,
  estimated_time_minutes,
  total_slots,
  available_slots,
  deadline,
  status,
  is_starter_task,
  requires_platform_fee,
  required_equipment,
  expected_deliverables,
  warnings,
  submission_schema
)
select
  'Neighbourhood storefront signage (daylight set)',
  'Capture 12 clear daytime photographs of local retail facades and legible shop signage in your city.',
  'Document real commercial street signage across a single neighbourhood block in crisp natural light for regional optical-text recognition benchmarks.',
  E'1. Walk a continuous 400-metre commercial stretch between 9:00 AM and 4:30 PM.\n2. Frame each shopfront squarely at eye level so regional scripts and Roman lettering stay sharp.\n3. Avoid capturing identifiable faces or vehicle license plates close up.\n4. Upload all 12 original uncropped images with brief area notes.',
  (select id from cat where slug = 'photos'),
  'starter',
  450,
  'INR',
  450,
  null,
  25,
  120,
  94,
  now() + interval '21 days',
  'open',
  true,
  false,
  '["Smartphone camera (12 MP or higher)", "Natural daylight visibility"]'::jsonb,
  '["12 unedited landscape JPG/HEIC photos", "City and locality label", "Brief lighting condition note"]'::jsonb,
  '["Blurry motion frames or heavy digital zoom will be returned for revision.", "Screenshots or downloaded storefront photos result in permanent rejection."]'::jsonb,
  '{"fields":[{"id":"city_locality","label":"City and locality","type":"text","required":true},{"id":"photo_archive_url","label":"Captured photo batch link or upload ID","type":"url","required":true},{"id":"notes","label":"Lighting and street context notes","type":"textarea","required":false}]}'::jsonb
where not exists (select 1 from public.tasks where title = 'Neighbourhood storefront signage (daylight set)');

with cat as (
  select slug, id from public.categories
)
insert into public.tasks (
  title,
  short_description,
  description,
  instructions,
  category_id,
  difficulty,
  reward_amount,
  reward_currency,
  reward_inr_snapshot,
  usd_inr_rate,
  estimated_time_minutes,
  total_slots,
  available_slots,
  deadline,
  status,
  is_starter_task,
  requires_platform_fee,
  required_equipment,
  expected_deliverables,
  warnings,
  submission_schema
)
select
  'Conversational regional voice prompts (30 clips)',
  'Record 30 natural spoken phrases in Hindi, Tamil, Telugu, Kannada, or Indian English in a quiet room.',
  'Contribute crisp acoustic samples recorded in real indoor rooms to evaluate conversational speech recognition across regional accents.',
  E'1. Sit in an enclosed room away from fans, street traffic, and television audio.\n2. Hold your phone microphone roughly 20 cm from your mouth at natural speaking volume.\n3. Read each prompt once without clipping the opening or ending word.\n4. Review playback on headphones before submitting.',
  (select id from cat where slug = 'voice-audio'),
  'standard',
  1200,
  'INR',
  1200,
  null,
  35,
  80,
  58,
  now() + interval '18 days',
  'open',
  false,
  true,
  '["Smartphone microphone or external condenser mic", "Quiet indoor room", "Headphones for playback check"]'::jsonb,
  '["30 clean WAV or M4A recordings (44.1 kHz+)", "Spoken language and accent declaration"]'::jsonb,
  '["Background fan hum or overlapping voices trigger automatic review failure.", "Synthetic or pitch-altered audio is disqualified."]'::jsonb,
  '{"fields":[{"id":"language_accent","label":"Primary language and region","type":"text","required":true},{"id":"recording_url","label":"Audio batch link","type":"url","required":true},{"id":"room_notes","label":"Recording setup description","type":"textarea","required":true}]}'::jsonb
where not exists (select 1 from public.tasks where title = 'Conversational regional voice prompts (30 clips)');

with cat as (
  select slug, id from public.categories
)
insert into public.tasks (
  title,
  short_description,
  description,
  instructions,
  category_id,
  difficulty,
  reward_amount,
  reward_currency,
  reward_inr_snapshot,
  usd_inr_rate,
  estimated_time_minutes,
  total_slots,
  available_slots,
  deadline,
  status,
  is_starter_task,
  requires_platform_fee,
  required_equipment,
  expected_deliverables,
  warnings,
  submission_schema
)
select
  'Hands-on craft and kitchen tool sequences (60s clips)',
  'Film 8 steady 60-second overhead clips showing everyday manual tool handling in workshops or home kitchens.',
  'Capture smooth 1080p video of ordinary physical manipulation tasks such as chopping, pottery shaping, soldering, or stitching for embodied vision datasets.',
  E'1. Mount or brace your phone so hands and tools stay framed throughout each clip.\n2. Record 8 continuous 60-second clips at 1080p 30fps with clear ambient lighting.\n3. Keep hands clearly visible inside the central frame area.',
  (select id from cat where slug = 'daily-video'),
  'specialist',
  150,
  'USD',
  12750,
  85,
  90,
  25,
  19,
  now() + interval '30 days',
  'open',
  false,
  true,
  '["Smartphone supporting 1080p 30fps landscape video", "Tripod or stationary surface mount"]'::jsonb,
  '["8 continuous 60-second MP4/MOV clips", "Tool and task summary per clip"]'::jsonb,
  '["Vertical portrait video or shaky handheld footage will not pass review.", "Ensure no third-party copyrighted music plays in the background."]'::jsonb,
  '{"fields":[{"id":"activity_type","label":"Craft or manual workflow documented","type":"text","required":true},{"id":"video_batch_url","label":"Video folder link","type":"url","required":true},{"id":"lighting_setup","label":"Framing and resolution confirmation","type":"textarea","required":true}]}'::jsonb
where not exists (select 1 from public.tasks where title = 'Hands-on craft and kitchen tool sequences (60s clips)');
