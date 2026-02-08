create table if not exists public.states (
  code text primary key,
  name text not null
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  restricted_state_code text null references public.states(code) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  education text not null,
  internet_access boolean not null,
  certifications boolean not null,

  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  city text not null,
  state_code text not null references public.states(code),

  agreed boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  offer_id uuid not null references public.offers(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, offer_id)
);

insert into public.states (code, name) values
('AL','Alabama'),('KY','Kentucky'),('MA','Massachusetts'),('MN','Minnesota'),
('NJ','New Jersey'),('NV','Nevada'),('OR','Oregon'),('SC','South Carolina'),
('TX','Texas'),('WA','Washington')
on conflict (code) do nothing;

insert into public.offers (title, description, restricted_state_code) values
('Healthcare Assistant Program','Get matched with training options and nearby opportunities.', null),
('IT Support Bootcamp','Start your IT career with structured learning.','TX'),
('Business Administration Diploma','Develop core business skills to accelerate your career.','NJ'),
('Customer Service Certification','Improve employability with an industry-recognized certificate.', null);
