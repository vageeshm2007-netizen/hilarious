-- Run this SQL in your Supabase SQL Editor
create table if not exists study_sets (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  quiz jsonb not null,
  flashcards jsonb not null,
  schedule jsonb not null
);

-- Enable Row Level Security (RLS)
alter table study_sets enable row level security;

-- Create public access policy (for prototype / demo usage)
create policy "Public Access" on study_sets for all using (true);
