-- Three Lists share the Items table: Courses (the Shopping List), Envies, A faire. Existing Items stay in Courses.
alter table public.shopping_items
  add column list text not null default 'shopping' check (list in ('shopping', 'wishes', 'todo'));
