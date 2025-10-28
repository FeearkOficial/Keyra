-- Transform Demo plan into Full Premium Trial (2-day expiration)

-- Step 1: Update Demo plan limits to match Premium
UPDATE plans 
SET 
  max_users = 30,
  max_properties = -1,
  ai_credits_monthly = 10000,
  features = jsonb_build_object(
    'modules', ARRAY['Todos os módulos Premium'],
    'benefits', ARRAY[
      'Acesso completo a todas as funcionalidades',
      'Até 30 usuários na equipe',
      'Imóveis ilimitados',
      '10.000 créditos AI mensais',
      'Suporte prioritário',
      'Relatórios avançados',
      'Portal do cliente',
      'Business Intelligence',
      'Acesso à API'
    ],
    'restrictions', ARRAY['Trial de 2 dias', 'Upgrade necessário após expiração']
  )
WHERE name = 'Demo';

-- Step 2: Add all missing Premium features to Demo plan
INSERT INTO plan_features (plan_id, feature, enabled, metadata)
SELECT 
  (SELECT id FROM plans WHERE name = 'Demo'),
  unnest(ARRAY[
    'financial_full',
    'reports_advanced', 
    'reports_export',
    'client_portal',
    'bi_advanced',
    'api_access',
    'white_label'
  ]::plan_feature[]),
  true,
  '{}'::jsonb
ON CONFLICT (plan_id, feature) DO UPDATE 
SET enabled = true, metadata = '{}'::jsonb;