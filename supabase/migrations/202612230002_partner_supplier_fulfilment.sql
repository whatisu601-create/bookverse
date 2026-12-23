create table if not exists public.partner_books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 180),
  author text not null check (length(trim(author)) between 1 and 180),
  publisher text not null check (length(trim(publisher)) between 1 and 180),
  description text not null check (length(trim(description)) between 1 and 2400),
  category text not null check (length(trim(category)) between 1 and 80),
  cover_image_url text,
  retailer_name text not null check (length(trim(retailer_name)) between 1 and 180),
  destination_url text not null check (destination_url ~* '^https?://'),
  affiliate_url text check (affiliate_url is null or affiliate_url ~* '^https?://'),
  link_type text not null default 'editorial' check (link_type in ('editorial', 'affiliate')),
  affiliate_disclosure text,
  source_url text not null check (source_url ~* '^https?://'),
  rights_confirmed boolean not null default false,
  metadata_verified_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'paused')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  published_at timestamptz,
  constraint partner_books_publish_requirements check (
    status <> 'published'
    or (
      rights_confirmed = true
      and metadata_verified_at is not null
      and (link_type <> 'affiliate' or (affiliate_url is not null and length(trim(coalesce(affiliate_disclosure, ''))) > 0))
    )
  )
);

create index if not exists partner_books_publication_idx
  on public.partner_books (status, published_at desc);

alter table public.partner_books enable row level security;

drop policy if exists "Public can read published partner books" on public.partner_books;
create policy "Public can read published partner books"
  on public.partner_books for select
  using (status = 'published');

drop policy if exists "Admins can manage partner books" on public.partner_books;
create policy "Admins can manage partner books"
  on public.partner_books for all
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid())
        and ur.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid())
        and ur.role = 'admin'
    )
  );

grant select on public.partner_books to anon, authenticated;
grant insert, update, delete on public.partner_books to authenticated;

create or replace function public.set_partner_books_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $partner_fn$
begin
  new.updated_at = pg_catalog.now();
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at = coalesce(new.published_at, pg_catalog.now());
  elsif new.status <> 'published' then
    new.published_at = null;
  end if;
  return new;
end;
$partner_fn$;

drop trigger if exists partner_books_updated_at on public.partner_books;
create trigger partner_books_updated_at
before insert or update on public.partner_books
for each row execute function public.set_partner_books_updated_at();


-- Future supplier-direct fulfilment foundation. No checkout or supplier is activated by this schema.
create table if not exists public.partner_suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_name text not null check (length(trim(supplier_name)) between 1 and 180),
  website_url text not null check (website_url ~* '^https?://'),
  contact_reference text,
  agreement_verified_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paused', 'rejected')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

alter table public.partner_books
  add column if not exists fulfilment_model text not null default 'affiliate'
    check (fulfilment_model in ('affiliate', 'supplier_direct')),
  add column if not exists supplier_id uuid references public.partner_suppliers(id) on delete restrict,
  add column if not exists supplier_cost numeric(12,2) check (supplier_cost is null or supplier_cost >= 0),
  add column if not exists retail_price numeric(12,2) check (retail_price is null or retail_price >= 0),
  add column if not exists currency_code text not null default 'PKR' check (currency_code ~ '^[A-Z]{3}$'),
  add column if not exists stock_status text not null default 'unknown'
    check (stock_status in ('unknown', 'in_stock', 'out_of_stock', 'made_to_order')),
  add column if not exists stock_checked_at timestamptz,
  add column if not exists dispatch_days_min integer check (dispatch_days_min is null or dispatch_days_min >= 0),
  add column if not exists dispatch_days_max integer check (dispatch_days_max is null or dispatch_days_max >= 0),
  add column if not exists returns_policy_url text check (returns_policy_url is null or returns_policy_url ~* '^https?://');

alter table public.partner_books
  drop constraint if exists partner_books_publish_requirements;

alter table public.partner_books
  add constraint partner_books_publish_requirements check (
    status <> 'published'
    or (
      rights_confirmed = true
      and metadata_verified_at is not null
      and (
        (fulfilment_model = 'affiliate'
          and (link_type <> 'affiliate' or (affiliate_url is not null and length(trim(coalesce(affiliate_disclosure, ''))) > 0)))
        or
        (fulfilment_model = 'supplier_direct'
          and supplier_id is not null
          and supplier_cost is not null
          and retail_price is not null
          and stock_status <> 'unknown'
          and stock_checked_at is not null
          and dispatch_days_min is not null
          and dispatch_days_max is not null
          and dispatch_days_max >= dispatch_days_min
          and returns_policy_url is not null
          and length(trim(coalesce(affiliate_disclosure, ''))) = 0
        )
      )
    )
  );

alter table public.partner_suppliers enable row level security;

drop policy if exists "Admins can manage partner suppliers" on public.partner_suppliers;
create policy "Admins can manage partner suppliers"
  on public.partner_suppliers for all
  to authenticated
  using (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  )
  with check (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  );

grant select, insert, update, delete on public.partner_suppliers to authenticated;

create or replace function public.partner_supplier_is_approved(supplier_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.partner_suppliers s
    where s.id = supplier_uuid
      and s.status = 'approved'
      and s.agreement_verified_at is not null
  );
$$;

revoke all on function public.partner_supplier_is_approved(uuid) from public;
grant execute on function public.partner_supplier_is_approved(uuid) to anon, authenticated;

drop policy if exists "Public can read published partner books" on public.partner_books;
create policy "Public can read published partner books"
  on public.partner_books for select
  using (
    status = 'published'
    and (
      fulfilment_model = 'affiliate'
      or (fulfilment_model = 'supplier_direct' and public.partner_supplier_is_approved(supplier_id))
    )
  );

create or replace function public.validate_partner_book_supplier()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.fulfilment_model = 'supplier_direct' then
    if new.supplier_id is null or not public.partner_supplier_is_approved(new.supplier_id) then
      raise exception 'Supplier-direct books require an approved supplier and verified agreement';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists partner_books_supplier_validation on public.partner_books;
create trigger partner_books_supplier_validation
before insert or update on public.partner_books
for each row execute function public.validate_partner_book_supplier();

create or replace function public.set_partner_suppliers_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists partner_suppliers_updated_at on public.partner_suppliers;
create trigger partner_suppliers_updated_at
before update on public.partner_suppliers
for each row execute function public.set_partner_suppliers_updated_at();
