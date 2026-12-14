create extension if not exists pgcrypto;
create type public.profile_role as enum ('user','moderator','owner');
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 telegram_id text unique not null,
 display_name text not null default 'ROOTXMOD member',
 username text,
 avatar_url text,
 role public.profile_role not null default 'user',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.files (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null, object_path text not null, mime_type text not null, size_bytes bigint not null check(size_bytes >= 0),
 folder text not null default '/', visibility text not null default 'private' check(visibility in ('private','shared')),
 deleted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index files_owner_folder_idx on public.files(owner_id, folder) where deleted_at is null;
create index files_trash_idx on public.files(owner_id, deleted_at) where deleted_at is not null;
create table public.apps (
 id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, summary text not null,
 category text not null, icon_url text, screenshots jsonb not null default '[]', is_published boolean not null default false,
 created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.app_releases (
 id uuid primary key default gen_random_uuid(), app_id uuid not null references public.apps(id) on delete cascade,
 version text not null, object_path text not null, size_bytes bigint not null, sha256 text,
 changelog text not null default '', min_android text, channel text not null default 'stable' check(channel in ('stable','beta','preview')),
 is_published boolean not null default false, released_at timestamptz, created_at timestamptz not null default now(), unique(app_id,version)
);
create table public.posts (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(length(body) between 1 and 5000), visibility text not null default 'private' check(visibility in ('private','public')),
 deleted_at timestamptz, created_at timestamptz not null default now()
);
create table public.audit_log (
 id bigint generated always as identity primary key, actor_id uuid references auth.users(id), action text not null,
 entity_type text not null, entity_id uuid, created_at timestamptz not null default now()
);

create or replace function public.is_owner() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=(select auth.uid()) and role='owner')
$$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,telegram_id,display_name,username)
 values(new.id, coalesce(new.raw_user_meta_data->>'telegram_id',''), coalesce(new.raw_user_meta_data->>'display_name','ROOTXMOD member'), new.raw_user_meta_data->>'username')
 on conflict(id) do update set telegram_id=excluded.telegram_id,display_name=excluded.display_name,username=excluded.username;
 return new;
end; $$;
create trigger on_auth_user_created after insert or update of raw_user_meta_data on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.files enable row level security;
alter table public.apps enable row level security;
alter table public.app_releases enable row level security;
alter table public.posts enable row level security;
alter table public.audit_log enable row level security;
revoke all on public.profiles,public.files,public.apps,public.app_releases,public.posts,public.audit_log from anon,authenticated;
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update,delete on public.files,public.posts to authenticated;
grant select on public.apps,public.app_releases to anon,authenticated;
grant insert,update,delete on public.apps,public.app_releases to authenticated;
grant select on public.audit_log to authenticated;
create policy profiles_read_own on public.profiles for select to authenticated using(id=(select auth.uid()) or public.is_owner());
create policy profiles_insert_self on public.profiles for insert to authenticated with check(id=(select auth.uid()) and role='user');
create or replace function public.current_user_role() returns public.profile_role language sql stable security definer set search_path=public as $$ select role from public.profiles where id=(select auth.uid()) $$;
create policy profiles_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()) and role=public.current_user_role());
create policy profiles_admin_update on public.profiles for update to authenticated using(public.is_owner()) with check(public.is_owner());
create policy files_select_own on public.files for select to authenticated using(owner_id=(select auth.uid()));
create policy files_insert_own on public.files for insert to authenticated with check(owner_id=(select auth.uid()));
create policy files_update_own on public.files for update to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy files_delete_own on public.files for delete to authenticated using(owner_id=(select auth.uid()));
create policy apps_public_read on public.apps for select to anon,authenticated using(is_published or public.is_owner());
create policy apps_admin_insert on public.apps for insert to authenticated with check(public.is_owner());
create policy apps_admin_update on public.apps for update to authenticated using(public.is_owner()) with check(public.is_owner());
create policy apps_admin_delete on public.apps for delete to authenticated using(public.is_owner());
create policy releases_public_read on public.app_releases for select to anon,authenticated using(is_published or public.is_owner());
create policy releases_admin_insert on public.app_releases for insert to authenticated with check(public.is_owner());
create policy releases_admin_update on public.app_releases for update to authenticated using(public.is_owner()) with check(public.is_owner());
create policy releases_admin_delete on public.app_releases for delete to authenticated using(public.is_owner());
create policy posts_public_or_own_read on public.posts for select to authenticated using((visibility='public' and deleted_at is null) or author_id=(select auth.uid()) or public.is_owner());
create policy posts_insert_own on public.posts for insert to authenticated with check(author_id=(select auth.uid()));
create policy posts_update_own on public.posts for update to authenticated using(author_id=(select auth.uid())) with check(author_id=(select auth.uid()));
create policy posts_delete_own on public.posts for delete to authenticated using(author_id=(select auth.uid()) or public.is_owner());
create policy audit_owner_read on public.audit_log for select to authenticated using(public.is_owner());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('user-private','user-private',false,52428800,array['image/jpeg','image/png','image/webp','application/pdf','application/zip','application/vnd.android.package-archive','video/mp4'])
on conflict(id) do nothing;
create policy private_upload_own_folder on storage.objects for insert to authenticated with check(bucket_id='user-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_select_own on storage.objects for select to authenticated using(bucket_id='user-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_update_own on storage.objects for update to authenticated using(bucket_id='user-private' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='user-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy private_delete_own on storage.objects for delete to authenticated using(bucket_id='user-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
