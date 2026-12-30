create extension if not exists pgcrypto;

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique check (invite_code ~ '^[A-F0-9]{16}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  nickname text not null check (char_length(nickname) between 1 and 32),
  created_at timestamptz not null default now(),
  primary key (couple_id, user_id),
  unique (couple_id, slot)
);

create table if not exists public.couple_data (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  title text not null check (char_length(title) between 1 and 120),
  details text not null default '' check (char_length(details) <= 1000),
  starts_at timestamptz not null,
  reminder_minutes integer not null default 0 check (reminder_minutes in (0, 5, 15, 30, 60, 1440)),
  with_person text not null default 'both' check (with_person in ('both', '1', '2')),
  created_at timestamptz not null default now()
);

create index if not exists calendar_events_couple_start_idx
  on public.calendar_events (couple_id, starts_at);

create table if not exists public.shared_media (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id),
  storage_path text not null unique,
  media_type text not null check (media_type in ('drawing', 'image', 'video')),
  file_name text not null check (char_length(file_name) <= 160),
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/webm', 'video/quicktime')),
  file_size_bytes integer not null check (file_size_bytes between 1 and 52428800),
  caption text not null default '' check (char_length(caption) <= 500),
  visibility text not null default 'shared' check (visibility in ('shared', 'private')),
  created_at timestamptz not null default now()
);

alter table public.shared_media
  drop constraint if exists shared_media_mime_type_check;
alter table public.shared_media
  add constraint shared_media_mime_type_check
  check (mime_type in ('image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/webm', 'video/quicktime'));

create index if not exists shared_media_couple_created_idx
  on public.shared_media (couple_id, created_at desc);

create table if not exists public.shared_media_reactions (
  couple_id uuid not null references public.couples(id) on delete cascade,
  media_id uuid not null references public.shared_media(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null check (reaction in ('like', 'bookmark')),
  created_at timestamptz not null default now(),
  primary key (media_id, user_id, reaction)
);

create index if not exists shared_media_reactions_couple_media_idx
  on public.shared_media_reactions (couple_id, media_id);

create table if not exists public.virtual_flowers (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  flower_emoji text not null check (flower_emoji in ('🌷', '🌹', '🌻', '🌼', '💐')),
  recipient text not null default 'both' check (recipient in ('both', '1', '2')),
  message text not null default '' check (char_length(message) <= 240),
  created_at timestamptz not null default now()
);

create index if not exists virtual_flowers_couple_created_idx
  on public.virtual_flowers (couple_id, created_at desc);

create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.couple_members as member
    where member.couple_id = target_couple_id
      and member.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_couple_member(uuid) from public, anon;
grant execute on function public.is_couple_member(uuid) to authenticated;

create or replace function public.create_couple(p_nickname text)
returns table (couple_id uuid, invite_code text, slot smallint)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  caller_id uuid := auth.uid();
  created_couple_id uuid := gen_random_uuid();
  created_invite_code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16));
  clean_nickname text := btrim(p_nickname);
begin
  if caller_id is null then
    raise exception 'Sign in before creating a shared space.';
  end if;
  if clean_nickname is null or char_length(clean_nickname) not between 1 and 32 then
    raise exception 'Nickname must be between 1 and 32 characters.';
  end if;
  if exists (select 1 from public.couple_members where user_id = caller_id) then
    raise exception 'This account already belongs to a shared space.';
  end if;

  insert into public.couples (id, invite_code)
  values (created_couple_id, created_invite_code);
  insert into public.couple_members (couple_id, user_id, slot, nickname)
  values (created_couple_id, caller_id, 1, clean_nickname);

  return query select created_couple_id, created_invite_code, 1::smallint;
end;
$$;

create or replace function public.join_couple(p_invite_code text, p_nickname text)
returns table (couple_id uuid, invite_code text, slot smallint)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  caller_id uuid := auth.uid();
  target_couple_id uuid;
  target_invite_code text := upper(btrim(p_invite_code));
  clean_nickname text := btrim(p_nickname);
begin
  if caller_id is null then
    raise exception 'Sign in before joining a shared space.';
  end if;
  if clean_nickname is null or char_length(clean_nickname) not between 1 and 32 then
    raise exception 'Nickname must be between 1 and 32 characters.';
  end if;
  if exists (select 1 from public.couple_members where user_id = caller_id) then
    raise exception 'This account already belongs to a shared space.';
  end if;

  select couple.id, couple.invite_code
  into target_couple_id, target_invite_code
  from public.couples as couple
  where couple.invite_code = upper(btrim(p_invite_code))
  for update;

  if target_couple_id is null then
    raise exception 'Invite code not found.';
  end if;
  if (select count(*) from public.couple_members as member where member.couple_id = target_couple_id) >= 2 then
    raise exception 'This shared space already has two members.';
  end if;

  insert into public.couple_members (couple_id, user_id, slot, nickname)
  values (target_couple_id, caller_id, 2, clean_nickname);

  return query select target_couple_id, target_invite_code, 2::smallint;
end;
$$;

revoke all on function public.create_couple(text) from public, anon;
revoke all on function public.join_couple(text, text) from public, anon;
grant execute on function public.create_couple(text) to authenticated;
grant execute on function public.join_couple(text, text) to authenticated;

alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.couple_data enable row level security;
alter table public.calendar_events enable row level security;
alter table public.shared_media enable row level security;
alter table public.shared_media_reactions enable row level security;
alter table public.virtual_flowers enable row level security;

revoke all on public.couples, public.couple_members, public.couple_data,
  public.calendar_events, public.shared_media, public.shared_media_reactions, public.virtual_flowers from anon, authenticated;
grant select on public.couples, public.couple_members to authenticated;
grant update (nickname) on public.couple_members to authenticated;
grant select, insert, update, delete on public.couple_data, public.calendar_events to authenticated;
grant select, insert, delete on public.shared_media, public.virtual_flowers to authenticated;
grant select, insert, delete on public.shared_media_reactions to authenticated;

drop policy if exists "Members can read their shared space" on public.couples;
create policy "Members can read their shared space"
  on public.couples for select to authenticated
  using (public.is_couple_member(id));

drop policy if exists "Members can read pair membership" on public.couple_members;
create policy "Members can read pair membership"
  on public.couple_members for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "Members can update their own nickname" on public.couple_members;
create policy "Members can update their own nickname"
  on public.couple_members for update to authenticated
  using (user_id = (select auth.uid()) and public.is_couple_member(couple_id))
  with check (user_id = (select auth.uid()) and public.is_couple_member(couple_id));

drop policy if exists "Members can read shared scrapbook data" on public.couple_data;
create policy "Members can read shared scrapbook data"
  on public.couple_data for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "Members can create shared scrapbook data" on public.couple_data;
create policy "Members can create shared scrapbook data"
  on public.couple_data for insert to authenticated
  with check (public.is_couple_member(couple_id) and updated_by = (select auth.uid()));

drop policy if exists "Members can update shared scrapbook data" on public.couple_data;
create policy "Members can update shared scrapbook data"
  on public.couple_data for update to authenticated
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id) and updated_by = (select auth.uid()));

drop policy if exists "Members can manage shared calendar events" on public.calendar_events;
create policy "Members can manage shared calendar events"
  on public.calendar_events for all to authenticated
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id) and created_by = (select auth.uid()));

drop policy if exists "Members can view visible shared media" on public.shared_media;
create policy "Members can view visible shared media"
  on public.shared_media for select to authenticated
  using (
    public.is_couple_member(couple_id)
    and (visibility = 'shared' or uploaded_by = (select auth.uid()))
  );

drop policy if exists "Members can upload their own shared media" on public.shared_media;
create policy "Members can upload their own shared media"
  on public.shared_media for insert to authenticated
  with check (public.is_couple_member(couple_id) and uploaded_by = (select auth.uid()));

drop policy if exists "Uploaders can remove their own media" on public.shared_media;
create policy "Uploaders can remove their own media"
  on public.shared_media for delete to authenticated
  using (public.is_couple_member(couple_id) and uploaded_by = (select auth.uid()));

drop policy if exists "Members can view visible moment reactions" on public.shared_media_reactions;
create policy "Members can view visible moment reactions"
  on public.shared_media_reactions for select to authenticated
  using (
    public.is_couple_member(couple_id)
    and (
      user_id = (select auth.uid())
      or (
        reaction = 'like'
        and exists (
          select 1 from public.shared_media as media
          where media.id = shared_media_reactions.media_id
            and media.couple_id = shared_media_reactions.couple_id
            and media.visibility = 'shared'
        )
      )
    )
  );

drop policy if exists "Members can react to visible moments" on public.shared_media_reactions;
create policy "Members can react to visible moments"
  on public.shared_media_reactions for insert to authenticated
  with check (
    public.is_couple_member(couple_id)
    and user_id = (select auth.uid())
    and exists (
      select 1 from public.shared_media as media
      where media.id = shared_media_reactions.media_id
        and media.couple_id = shared_media_reactions.couple_id
        and (media.visibility = 'shared' or media.uploaded_by = (select auth.uid()))
    )
  );

drop policy if exists "Members can remove their own moment reactions" on public.shared_media_reactions;
create policy "Members can remove their own moment reactions"
  on public.shared_media_reactions for delete to authenticated
  using (public.is_couple_member(couple_id) and user_id = (select auth.uid()));

drop policy if exists "Members can view virtual flowers" on public.virtual_flowers;
create policy "Members can view virtual flowers"
  on public.virtual_flowers for select to authenticated
  using (public.is_couple_member(couple_id));

drop policy if exists "Members can send virtual flowers" on public.virtual_flowers;
create policy "Members can send virtual flowers"
  on public.virtual_flowers for insert to authenticated
  with check (public.is_couple_member(couple_id) and created_by = (select auth.uid()));

drop policy if exists "Senders can remove their virtual flowers" on public.virtual_flowers;
create policy "Senders can remove their virtual flowers"
  on public.virtual_flowers for delete to authenticated
  using (public.is_couple_member(couple_id) and created_by = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pair-moments',
  'pair-moments',
  false,
  52428800,
  array['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Pair members upload media to their own folder" on storage.objects;
create policy "Pair members upload media to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'pair-moments'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and exists (
      select 1 from public.couple_members as member
      where member.couple_id::text = (storage.foldername(name))[1]
        and member.user_id = (select auth.uid())
    )
  );

drop policy if exists "Members can view visible pair media" on storage.objects;
create policy "Members can view visible pair media"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'pair-moments'
    and exists (
      select 1 from public.shared_media as media
      where media.storage_path = storage.objects.name
        and public.is_couple_member(media.couple_id)
        and (media.visibility = 'shared' or media.uploaded_by = (select auth.uid()))
    )
  );

drop policy if exists "Uploaders can delete their own pair media" on storage.objects;
create policy "Uploaders can delete their own pair media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'pair-moments'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and exists (
      select 1 from public.couple_members as member
      where member.couple_id::text = (storage.foldername(name))[1]
        and member.user_id = (select auth.uid())
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'couple_data'
  ) then
    execute 'alter publication supabase_realtime add table public.couple_data';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'couple_members'
  ) then
    execute 'alter publication supabase_realtime add table public.couple_members';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'calendar_events'
  ) then
    execute 'alter publication supabase_realtime add table public.calendar_events';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_media'
  ) then
    execute 'alter publication supabase_realtime add table public.shared_media';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_media_reactions'
  ) then
    execute 'alter publication supabase_realtime add table public.shared_media_reactions';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'virtual_flowers'
  ) then
    execute 'alter publication supabase_realtime add table public.virtual_flowers';
  end if;
end;
$$;
