-- supabase/migrations/001_initial_schema.sql
create extension if not exists "uuid-ossp";

create table labels (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamptz default now(),
  unique(user_id, name)
);

create table notes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default '',
  content text not null default '',
  checklist jsonb,
  is_checklist boolean default false,
  color text default 'default' check (color in ('default','yellow','teal','pink','purple','blue','red','orange','gray')),
  is_pinned boolean default false,
  is_archived boolean default false,
  is_trashed boolean default false,
  trashed_at timestamptz,
  ai_summary text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table note_labels (
  note_id uuid references notes(id) on delete cascade,
  label_id uuid references labels(id) on delete cascade,
  primary key (note_id, label_id)
);

create table reminders (
  id uuid primary key default uuid_generate_v4(),
  note_id uuid references notes(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  due_at timestamptz not null,
  recurrence text default 'none' check (recurrence in ('none','daily','weekly','monthly')),
  snoozed_until timestamptz,
  notification_id text,
  created_at timestamptz default now()
);

-- RLS Policies
alter table notes enable row level security;
alter table labels enable row level security;
alter table note_labels enable row level security;
alter table reminders enable row level security;

create policy "Users own their notes" on notes for all using (auth.uid() = user_id);
create policy "Users own their labels" on labels for all using (auth.uid() = user_id);
create policy "Users own their note_labels" on note_labels for all
  using (exists (select 1 from notes where notes.id = note_id and notes.user_id = auth.uid()));
create policy "Users own their reminders" on reminders for all using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger notes_updated_at before update on notes
  for each row execute function update_updated_at();
