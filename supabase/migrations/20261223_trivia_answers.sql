-- Daily trivia answers owned by the signed-in user.
-- Apply in the Supabase SQL editor (or CLI) before cross-device streak sync
-- can activate. The client falls back to localStorage until this table exists.

create table if not exists public.trivia_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  question_date text not null,
  selected_index integer,
  is_correct boolean not null,
  answered_at timestamptz default now() not null,
  unique (user_id, question_date),
  constraint trivia_answers_question_date_iso
    check (question_date ~ '^\d{4}-\d{2}-\d{2}$'),
  constraint trivia_answers_selected_index_range
    check (selected_index is null or (selected_index >= 0 and selected_index <= 3))
);

create index if not exists trivia_answers_user_id_idx
  on public.trivia_answers (user_id);

alter table public.trivia_answers enable row level security;

create policy "Users can manage own trivia answers"
  on public.trivia_answers for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
