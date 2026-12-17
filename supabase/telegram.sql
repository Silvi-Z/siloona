-- Siloona: «Ծանուցումներ Telegram-ով» — a couple's own chat with Siloona's
-- bot, so they hear about each new guest answer (api/_lib/coupleBot.js).
-- Run after event-answers.sql, in the Supabase SQL editor. It only ADDS a
-- table; safe to re-run.
--
-- One row per account: the Telegram chat the bot writes to. Made when the
-- customer presses «Start» in the bot from their dashboard's link (signed
-- by the server), removed with /stop. Only the server (service role)
-- reads or writes it: RLS on, no policies.

create table if not exists telegram_chats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  chat_id bigint not null,
  created_at timestamptz not null default now()
);
create index if not exists telegram_chats_chat on telegram_chats (chat_id);
alter table telegram_chats enable row level security;
