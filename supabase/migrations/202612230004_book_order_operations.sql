-- Order operations foundation only. Checkout remains disabled; no public order creation or payment capture.
create table if not exists public.book_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default (
    'BV-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  ),
  partner_book_id uuid references public.partner_books(id) on delete restrict,
  supplier_id uuid references public.partner_suppliers(id) on delete restrict,
  item_title_snapshot text not null check (length(trim(item_title_snapshot)) between 1 and 180),
  quantity integer not null check (quantity between 1 and 25),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','paid','partially_refunded','refunded','failed')),
  fulfilment_status text not null default 'awaiting_payment'
    check (fulfilment_status in (
      'awaiting_payment','payment_confirmed','supplier_processing','dispatched',
      'delivered','cancelled','refund_pending','refunded','exception'
    )),
  supplier_order_reference text,
  tracking_carrier text,
  tracking_reference text,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  cancellation_reason text,
  internal_note text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint book_orders_supplier_required check (supplier_id is not null)
);

create index if not exists book_orders_created_idx
  on public.book_orders (created_at desc);
create index if not exists book_orders_fulfilment_idx
  on public.book_orders (fulfilment_status, created_at desc);

alter table public.book_orders enable row level security;

drop policy if exists "Admins can manage book orders" on public.book_orders;
create policy "Admins can manage book orders"
  on public.book_orders for all
  to authenticated
  using (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  )
  with check (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  );

grant select, insert, update, delete on public.book_orders to authenticated;
revoke all on public.book_orders from anon;

create table if not exists public.book_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.book_orders(id) on delete cascade,
  event_type text not null check (length(trim(event_type)) between 1 and 80),
  event_note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default pg_catalog.now()
);

create index if not exists book_order_events_order_idx
  on public.book_order_events (order_id, created_at asc);

alter table public.book_order_events enable row level security;

drop policy if exists "Admins can manage book order events" on public.book_order_events;
create policy "Admins can manage book order events"
  on public.book_order_events for all
  to authenticated
  using (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  )
  with check (
    exists (select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'admin')
  );

grant select, insert, update, delete on public.book_order_events to authenticated;
revoke all on public.book_order_events from anon;

create or replace function public.set_book_orders_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $order_fn$
begin
  new.updated_at = pg_catalog.now();
  if new.fulfilment_status = 'dispatched' and old.fulfilment_status is distinct from 'dispatched' then
    new.dispatched_at = pg_catalog.now();
  end if;
  if new.fulfilment_status = 'delivered' and old.fulfilment_status is distinct from 'delivered' then
    new.delivered_at = pg_catalog.now();
  end if;
  return new;
end;
$order_fn$;

drop trigger if exists book_orders_updated_at on public.book_orders;
create trigger book_orders_updated_at
before update on public.book_orders
for each row execute function public.set_book_orders_updated_at();

-- No checkout endpoint, customer PII, shipping address, payment credentials, or public insert policy is created here.
