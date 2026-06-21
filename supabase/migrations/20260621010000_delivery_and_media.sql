-- =============================================================================
-- WhatsApp-style delivery receipts + voice/audio attachments
-- =============================================================================

-- Delivered receipt: set when the recipient's client receives the message
-- (i.e. they are online), distinct from read_at (they opened the conversation).
alter table public.messages add column delivered_at timestamptz;
-- guard_message_update already permits read_at/delivered_at (only body, sender,
-- conversation, created_at and attachment_path are immutable).

-- Allow audio attachments (voice messages) in addition to images.
alter table public.messages drop constraint messages_attachment_type;
alter table public.messages add constraint messages_attachment_type
  check (attachment_type is null or attachment_type in ('image', 'audio', 'file'));

-- Permit audio mime types in the chat media bucket.
update storage.buckets
  set allowed_mime_types = array[
    'image/png', 'image/jpeg', 'image/gif', 'image/webp',
    'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'
  ]
  where id = 'chat-media';
