alter table public.users
add column education_level text;

update public.users
set education_level = education
where education_level is null;
