-- deFounder.ai — seed the predefined skill tags (spec section 5)

insert into public.skills (name, is_custom) values
  ('Full Stack', false),
  ('Frontend', false),
  ('Backend', false),
  ('AI', false),
  ('Product', false),
  ('UX/UI', false),
  ('Marketing', false),
  ('Sales', false),
  ('Business', false),
  ('Finance', false),
  ('Operations', false),
  ('Management', false),
  ('Content', false),
  ('Social Media', false)
on conflict (name) do nothing;
