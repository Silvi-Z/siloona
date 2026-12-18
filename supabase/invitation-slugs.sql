-- Paid invitations' links with the names in them:
--   siloona.am/i/anna-aram-7k2p   instead of   siloona.am/i/81ce61f6d866
-- The server sets it from the order's names when the invitation is first
-- opened after payment (api/_lib/orders.js invitationForOrder); Siloona can
-- change it in the admin «Պատվերներ» page. The 12-character code keeps
-- working, so links already sent still open.
-- Run once, after payments.sql. Safe to run again.

alter table invitations add column if not exists slug text;

alter table invitations drop constraint if exists invitations_slug_format;
alter table invitations add constraint invitations_slug_format check (
  slug is null or (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) between 3 and 60
    and slug !~ '^[0-9a-f]{12}$'
  )
);

create unique index if not exists invitations_slug_key on invitations (slug);
