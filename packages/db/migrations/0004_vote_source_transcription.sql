-- =========================================================================
-- VoteTrace Nigeria - Migration 0004: Add VERIFIED_TRANSCRIPTION Vote Source
-- =========================================================================
-- Kept in its own migration file because PostgreSQL cannot reference a newly
-- added enum value within the same transaction block.

ALTER TYPE vote_record_source ADD VALUE IF NOT EXISTS 'VERIFIED_TRANSCRIPTION';
