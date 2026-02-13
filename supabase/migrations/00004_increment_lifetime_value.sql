-- Function to atomically increment guest lifetime_value
-- Used by payment recording (server actions + webhooks)
CREATE OR REPLACE FUNCTION increment_lifetime_value(p_guest_id UUID, p_amount NUMERIC)
RETURNS void AS $$
BEGIN
  UPDATE guests
  SET lifetime_value = lifetime_value + p_amount
  WHERE id = p_guest_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
