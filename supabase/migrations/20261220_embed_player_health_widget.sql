-- Allow the player-health embed card to record iframe loads.

alter table public.embed_analytics_events
  drop constraint if exists embed_analytics_events_widget_id_check;

alter table public.embed_analytics_events
  add constraint embed_analytics_events_widget_id_check
  check (widget_id in (
    'pulse',
    'ticker',
    'injury',
    'power-rankings',
    'awards-ladder',
    'league-leaders',
    'conference-standings',
    'playoff-picture',
    'player-health'
  ));
