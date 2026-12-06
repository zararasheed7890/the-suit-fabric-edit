create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- The shop owner's account becomes admin once its email is confirmed.
create or replace function public.grant_owner_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    if lower(new.email) = 'zararasheed7890@gmail.com' and new.email_confirmed_at is not null then
      insert into public.user_roles (user_id, role) values (new.id, 'admin')
      on conflict (user_id, role) do nothing;
    end if;
  exception when others then
    raise warning 'grant_owner_admin failed: %', sqlerrm;
  end;
  return new;
end;
$$;
revoke execute on function public.grant_owner_admin() from public, anon, authenticated;

create trigger on_auth_user_confirmed_grant_admin
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function public.grant_owner_admin();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  title text not null,
  description text not null default '',
  kind text not null default 'rent' check (kind in ('rent', 'unstitched')),
  price integer not null check (price >= 0),
  size text not null default 'Medium',
  images text[] not null default '{}',
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_kind_sort_idx on public.products (kind, sort_order, created_at);

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;

create policy "Anyone can view products" on public.products
  for select to anon, authenticated using (true);
create policy "Admins can add products" on public.products
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can edit products" on public.products
  for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete products" on public.products
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

create policy "Admins can read product photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-photos' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can upload product photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-photos' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can replace product photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-photos' and public.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'product-photos' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete product photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-photos' and public.has_role(auth.uid(), 'admin'));