create schema if not exists private;

create or replace function private.partner_supplier_is_approved(supplier_uuid uuid)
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

revoke all on function private.partner_supplier_is_approved(uuid) from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.partner_supplier_is_approved(uuid) to anon, authenticated;

drop policy if exists "Public can read published partner books" on public.partner_books;
drop function if exists public.partner_supplier_is_approved(uuid);

create policy "Public can read published partner books"
  on public.partner_books for select
  using (
    status = 'published'
    and (
      fulfilment_model = 'affiliate'
      or (fulfilment_model = 'supplier_direct' and private.partner_supplier_is_approved(supplier_id))
    )
  );