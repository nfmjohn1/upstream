-- ============================================
-- PORTAL ENHANCEMENTS
-- Add booking_id and signed_at to guest_documents
-- ============================================

ALTER TABLE guest_documents ADD COLUMN booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL;
ALTER TABLE guest_documents ADD COLUMN signed_at timestamptz;

CREATE INDEX idx_guest_documents_booking ON guest_documents(booking_id);
