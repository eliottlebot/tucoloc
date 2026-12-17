-- Room Occupancy, Recipes and the Meal are gone from the app: their tables and data go too. Irreversible.
-- Dropping a table also removes it from the supabase_realtime publication and drops its policies.
drop table public.meal;
drop table public.recipes;
drop table public.rooms;

drop policy "recipe photos: authenticated read" on storage.objects;
drop policy "recipe photos: authenticated upload" on storage.objects;

-- Supabase refuses to delete Storage files from SQL: empty then delete the recipe-photos bucket in the dashboard (Storage).
