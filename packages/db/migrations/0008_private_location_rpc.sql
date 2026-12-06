-- =========================================================================
-- VoteTrace Nigeria | Migration 0008: Private Location Encrypted RPC
-- =========================================================================
-- Provides a service_role-only SECURITY DEFINER RPC for writing AES-256-GCM
-- encrypted GPS envelopes and per-election keyed HMAC digests into the
-- restricted private_security.submission_location schema (NDPA 2023 compliant).
-- =========================================================================

CREATE OR REPLACE FUNCTION public.record_private_submission_location(
  p_submission_id UUID,
  p_gps_encrypted BYTEA,
  p_encryption_key_id TEXT,
  p_accuracy_meters NUMERIC,
  p_device_fingerprint_hash CHAR(64),
  p_ip_asn_hash CHAR(64),
  p_consent_text_version TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private_security
AS $$
BEGIN
  INSERT INTO private_security.submission_location (
    submission_id,
    gps_encrypted,
    encryption_key_id,
    accuracy_meters,
    device_fingerprint_hash,
    ip_asn_hash,
    captured_at,
    consent_text_version,
    consent_at
  )
  VALUES (
    p_submission_id,
    p_gps_encrypted,
    p_encryption_key_id,
    p_accuracy_meters,
    p_device_fingerprint_hash,
    p_ip_asn_hash,
    CASE WHEN p_gps_encrypted IS NOT NULL THEN now() ELSE NULL END,
    p_consent_text_version,
    CASE WHEN p_consent_text_version IS NOT NULL THEN now() ELSE NULL END
  )
  ON CONFLICT (submission_id) DO UPDATE SET
    gps_encrypted = COALESCE(EXCLUDED.gps_encrypted, private_security.submission_location.gps_encrypted),
    encryption_key_id = COALESCE(EXCLUDED.encryption_key_id, private_security.submission_location.encryption_key_id),
    accuracy_meters = COALESCE(EXCLUDED.accuracy_meters, private_security.submission_location.accuracy_meters),
    device_fingerprint_hash = COALESCE(EXCLUDED.device_fingerprint_hash, private_security.submission_location.device_fingerprint_hash),
    ip_asn_hash = COALESCE(EXCLUDED.ip_asn_hash, private_security.submission_location.ip_asn_hash),
    captured_at = COALESCE(EXCLUDED.captured_at, private_security.submission_location.captured_at),
    consent_text_version = COALESCE(EXCLUDED.consent_text_version, private_security.submission_location.consent_text_version),
    consent_at = COALESCE(EXCLUDED.consent_at, private_security.submission_location.consent_at)
  WHERE private_security.submission_location.purged_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.record_private_submission_location(
  UUID, BYTEA, TEXT, NUMERIC, CHAR(64), CHAR(64), TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.record_private_submission_location(
  UUID, BYTEA, TEXT, NUMERIC, CHAR(64), CHAR(64), TEXT
) TO service_role;
