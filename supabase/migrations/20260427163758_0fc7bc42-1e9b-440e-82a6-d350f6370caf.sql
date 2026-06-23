-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  language text not null default 'en',
  education_level text,
  skills text[] default '{}',
  interests text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, language)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'language','en'));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at trigger
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Chat messages
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  language text default 'en',
  created_at timestamptz not null default now()
);
alter table public.chat_messages enable row level security;
create policy "own chat select" on public.chat_messages for select using (auth.uid() = user_id);
create policy "own chat insert" on public.chat_messages for insert with check (auth.uid() = user_id);
create policy "own chat delete" on public.chat_messages for delete using (auth.uid() = user_id);
create index chat_messages_user_idx on public.chat_messages(user_id, created_at);

-- Test results
create table public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_type text not null check (test_type in ('aptitude','personality')),
  score numeric,
  details jsonb not null default '{}',
  ai_analysis text,
  created_at timestamptz not null default now()
);
alter table public.test_results enable row level security;
create policy "own tests select" on public.test_results for select using (auth.uid() = user_id);
create policy "own tests insert" on public.test_results for insert with check (auth.uid() = user_id);
create policy "own tests delete" on public.test_results for delete using (auth.uid() = user_id);

-- Resume analyses
create table public.resume_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_text text not null,
  analysis jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.resume_analyses enable row level security;
create policy "own resume select" on public.resume_analyses for select using (auth.uid() = user_id);
create policy "own resume insert" on public.resume_analyses for insert with check (auth.uid() = user_id);
create policy "own resume delete" on public.resume_analyses for delete using (auth.uid() = user_id);

-- Saved items (jobs/courses/colleges)
create table public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('job','course','college')),
  title text not null,
  url text,
  meta jsonb default '{}',
  created_at timestamptz not null default now()
);
alter table public.saved_items enable row level security;
create policy "own saved select" on public.saved_items for select using (auth.uid() = user_id);
create policy "own saved insert" on public.saved_items for insert with check (auth.uid() = user_id);
create policy "own saved delete" on public.saved_items for delete using (auth.uid() = user_id);