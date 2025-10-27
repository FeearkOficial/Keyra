-- Enum com todas as features do sistema
CREATE TYPE plan_feature AS ENUM (
  'properties_management',
  'clients_management',
  'contracts_management',
  'financial_full',
  'reports_basic',
  'reports_advanced',
  'reports_export',
  'client_portal',
  'bi_advanced',
  'team_management',
  'api_access',
  'white_label'
);

-- Tabela que mapeia features para cada plano
CREATE TABLE plan_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  feature plan_feature NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(plan_id, feature)
);

-- Index para performance
CREATE INDEX idx_plan_features_plan_id ON plan_features(plan_id);
CREATE INDEX idx_plan_features_feature ON plan_features(feature);

-- RLS Policies
ALTER TABLE plan_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Plan features are public"
  ON plan_features FOR SELECT
  TO authenticated
  USING (true);

-- Função que verifica se a empresa tem acesso a uma feature
CREATE OR REPLACE FUNCTION has_plan_feature(
  _company_id UUID,
  _feature plan_feature
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  has_feature BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM subscriptions s
    JOIN plan_features pf ON pf.plan_id = s.plan_id
    WHERE s.company_id = _company_id
      AND s.status = 'active'
      AND pf.feature = _feature
      AND pf.enabled = true
      AND (
        (s.trial_ends_at IS NOT NULL AND s.trial_ends_at > now())
        OR
        (s.trial_ends_at IS NULL AND (s.expires_at IS NULL OR s.expires_at > now()))
      )
  ) INTO has_feature;
  
  RETURN COALESCE(has_feature, false);
END;
$$;

-- Popular tabela plan_features
-- DEMO (Trial)
INSERT INTO plan_features (plan_id, feature, enabled) VALUES
  ((SELECT id FROM plans WHERE name = 'Demo'), 'properties_management', true),
  ((SELECT id FROM plans WHERE name = 'Demo'), 'clients_management', true),
  ((SELECT id FROM plans WHERE name = 'Demo'), 'contracts_management', true),
  ((SELECT id FROM plans WHERE name = 'Demo'), 'reports_basic', true),
  ((SELECT id FROM plans WHERE name = 'Demo'), 'team_management', true);

-- STARTER
INSERT INTO plan_features (plan_id, feature, enabled) VALUES
  ((SELECT id FROM plans WHERE name = 'Starter'), 'properties_management', true),
  ((SELECT id FROM plans WHERE name = 'Starter'), 'clients_management', true),
  ((SELECT id FROM plans WHERE name = 'Starter'), 'contracts_management', true),
  ((SELECT id FROM plans WHERE name = 'Starter'), 'reports_basic', true),
  ((SELECT id FROM plans WHERE name = 'Starter'), 'team_management', true);

-- PRO
INSERT INTO plan_features (plan_id, feature, enabled) VALUES
  ((SELECT id FROM plans WHERE name = 'Pro'), 'properties_management', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'clients_management', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'contracts_management', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'financial_full', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'reports_basic', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'reports_advanced', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'reports_export', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'client_portal', true),
  ((SELECT id FROM plans WHERE name = 'Pro'), 'team_management', true);

-- PREMIUM
INSERT INTO plan_features (plan_id, feature, enabled) VALUES
  ((SELECT id FROM plans WHERE name = 'Premium'), 'properties_management', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'clients_management', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'contracts_management', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'financial_full', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'reports_basic', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'reports_advanced', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'reports_export', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'client_portal', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'bi_advanced', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'team_management', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'api_access', true),
  ((SELECT id FROM plans WHERE name = 'Premium'), 'white_label', true);