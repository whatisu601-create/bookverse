alter table public.partner_suppliers
  add column if not exists source_platform text not null default 'manual'
    check (source_platform in ('aliexpress','alibaba','publisher','wholesaler','manual','other')),
  add column if not exists integration_method text not null default 'manual'
    check (integration_method in ('manual','csv','api')),
  add column if not exists connection_status text not null default 'not_connected'
    check (connection_status in ('not_connected','pending_authorization','connected','paused')),
  add column if not exists external_store_reference text,
  add column if not exists last_catalog_sync_at timestamptz,
  add column if not exists catalog_sync_enabled boolean not null default false;

create table if not exists public.supplier_product_imports (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.partner_suppliers(id) on delete cascade,
  external_product_id text,
  source_product_url text not null check (source_product_url ~* '^https?://'),
  source_title text not null check (length(trim(source_title)) between 1 and 240),
  source_author text,
  source_description text,
  source_image_url text check (source_image_url is null or source_image_url ~* '^https?://'),
  supplier_cost numeric(12,2) check (supplier_cost is null or supplier_cost >= 0),
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  availability_claim text,
  import_method text not null default 'manual' check (import_method in ('manual','csv','api')),
  review_status text not null default 'pending_review' check (review_status in ('pending_review','approved','rejected','duplicate')),
  rights_and_resale_verified boolean not null default false,
  stock_verified_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  constraint supplier_import_approval_guard check (
    review_status <> 'approved'
    or (rights_and_resale_verified = true and stock_verified_at is not null and reviewed_at is not null and reviewed_by is not null)
  )
);

create index if not exists supplier_import_review_idx
  on public.supplier_product_imports (review_status, created_at desc);
create index if not exists supplier_import_supplier_idx
  on public.supplier_product_imports (supplier_id, created_at desc);

alter table public.partner_suppliers enable row level security;
alter table public.supplier_product_imports enable row level security;

drop policy if exists "Admins can manage partner suppliers" on public.partner_suppliers;
create policy "Admins can manage partner suppliers"
  on public.partner_suppliers for all to authenticated
  using (exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'admin'))
  with check (exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'admin'));

drop policy if exists "Admins can manage supplier product imports" on public.supplier_product_imports;
create policy "Admins can manage supplier product imports"
  on public.supplier_product_imports for all to authenticated
  using (exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'admin'))
  with check (exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'admin'));

grant select, insert, update, delete on public.partner_suppliers to authenticated;
grant select, insert, update, delete on public.supplier_product_imports to authenticated;
