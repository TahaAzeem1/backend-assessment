select column_name
from information_schema.columns
where table_schema='public'
  and table_name='users'
  and column_name in ('education','education_level');
