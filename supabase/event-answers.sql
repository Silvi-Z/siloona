-- Siloona: guests' answers to the couple's own RSVP questions on a
-- dashboard event's invitation (once a paid order with the
-- `extra_rsvp_question` add-on is linked to the event, order-events.sql).
-- Run after rsvp-questions.sql and guest-links.sql, in the Supabase SQL
-- editor. It only ADDS a column; safe to re-run.
--
--   event_replies.answers  a guest's answers: { "<question id>": "…" }
--                          (checked by src/site/rsvpQuestions.js cleanAnswers)

alter table event_replies add column if not exists answers jsonb;
alter table event_replies drop constraint if exists event_replies_answers_object;
alter table event_replies add constraint event_replies_answers_object check (answers is null or jsonb_typeof(answers) = 'object');
