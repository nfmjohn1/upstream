-- Migration 00008: Add link column to notifications + DELETE RLS policy

alter table notifications add column link text;

-- Allow users to delete their own notifications
create policy "Users can delete their own notifications"
  on notifications for delete using (user_id = auth.uid());

-- Allow service-role to insert notifications (explicit policy for clarity)
create policy "Service role can insert notifications"
  on notifications for insert
  with check (true);
