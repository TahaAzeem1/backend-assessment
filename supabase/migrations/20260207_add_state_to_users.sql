alter table public.users
add column if not exists state text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'users_state_fkey'
  ) then
    alter table public.users
    add constraint users_state_fkey
    foreign key (state) references public.states(code);
  end if;
end $$;

create index if not exists users_state_idx on public.users(state);
