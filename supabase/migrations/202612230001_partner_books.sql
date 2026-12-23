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
as $
begin
  new.updated_at = pg_catalog.now();
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at = coalesce(new.published_at, pg_catalog.now());
  elsif new.status <> 'published' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists partner_books_updated_at on public.partner_books;
create trigger partner_books_updated_at
before insert or update on public.partner_books
for each row execute function public.set_partner_books_updated_at();
