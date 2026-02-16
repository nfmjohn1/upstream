-- ============================================
-- UPSTREAM — Staff Invitations
-- ============================================

-- Staff invitations table
create table staff_invitations (
  id uuid primary key default uuid_generate_v4(),
  lodge_id uuid not null references lodges(id) on delete cascade,
  email text not null,
  role user_role not null default 'front_desk',
  token text unique not null,
  invited_by uuid not null references users(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique(lodge_id, email)
);

create index idx_staff_invitations_token on staff_invitations(token);
create index idx_staff_invitations_lodge on staff_invitations(lodge_id);

-- RLS
alter table staff_invitations enable row level security;

create policy "Lodge members can view invitations"
  on staff_invitations for select
  using (lodge_id = get_user_lodge_id());

create policy "Owners/managers can manage invitations"
  on staff_invitations for all
  using (lodge_id = get_user_lodge_id() and get_user_role() in ('owner', 'manager'));

-- ============================================
-- Modify handle_new_user() to check for pending invitation
-- If an invitation exists, join that lodge; otherwise create a new one
-- ============================================

create or replace function handle_new_user()
returns trigger as $$
declare
  invite record;
  lodge_name text;
  new_lodge_id uuid;
  user_name text;
  lodge_slug text;
begin
  user_name := coalesce(new.raw_user_meta_data->>'name', new.email);

  -- Check for a pending, unexpired invitation
  select * into invite
  from public.staff_invitations
  where email = new.email
    and accepted_at is null
    and expires_at > now()
  order by created_at desc
  limit 1;

  if invite is not null then
    -- Join existing lodge via invitation
    insert into public.users (id, email, name, role, lodge_id)
    values (new.id, new.email, user_name, invite.role, invite.lodge_id);

    -- Mark invitation accepted
    update public.staff_invitations
    set accepted_at = now()
    where id = invite.id;
  else
    -- Original behavior: create a new lodge
    lodge_name := coalesce(new.raw_user_meta_data->>'lodge_name', 'My Lodge');
    lodge_slug := lower(regexp_replace(lodge_name, '[^a-zA-Z0-9]+', '-', 'g'));
    lodge_slug := lodge_slug || '-' || substr(md5(random()::text), 1, 6);

    insert into public.lodges (name, slug)
    values (lodge_name, lodge_slug)
    returning id into new_lodge_id;

    insert into public.users (id, email, name, role, lodge_id)
    values (new.id, new.email, user_name, 'owner', new_lodge_id);
  end if;

  return new;
end;
$$ language plpgsql security definer;
