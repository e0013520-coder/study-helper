-- Students can add questions to a saved quiz, up to 100.
alter table public.sets drop constraint sets_questions_check;
alter table public.sets add constraint sets_questions_check
  check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 100 and length(questions::text) <= 150000);
grant update (questions) on public.sets to authenticated;
