-- PARTE 1: Adicionar colunas em properties
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_properties_client ON properties(client_id);

ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_properties_created_by ON properties(created_by);

COMMENT ON COLUMN properties.client_id IS 'Cliente proprietário do imóvel';
COMMENT ON COLUMN properties.created_by IS 'Usuário (corretor) que cadastrou o imóvel';

-- PARTE 2: Adicionar configuração de comissão padrão em profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS default_commission_percentage NUMERIC(5,2) DEFAULT 0 
CHECK (default_commission_percentage >= 0 AND default_commission_percentage <= 100);

COMMENT ON COLUMN profiles.default_commission_percentage IS 'Porcentagem de comissão padrão do corretor (0-100)';

-- PARTE 3: Criar permissões padrão para cargos
-- Administrador - acesso total
INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'properties', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'clients', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'contracts', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'financial', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'reports', '["view","export"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'users', '["view","create","edit","delete"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'settings', '["view","edit"]'::jsonb
FROM roles r WHERE r.name = 'Administrador' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

-- Gestor Comercial
INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'properties', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'clients', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'contracts', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'financial', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'reports', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'users', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'settings', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Gestor Comercial' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

-- Corretor
INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'properties', '["view","create","edit"]'::jsonb
FROM roles r WHERE r.name = 'Corretor' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'clients', '["view","create","edit"]'::jsonb
FROM roles r WHERE r.name = 'Corretor' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'contracts', '["view","create"]'::jsonb
FROM roles r WHERE r.name = 'Corretor' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'financial', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Corretor' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'reports', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Corretor' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

-- Financeiro
INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'properties', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Financeiro' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'clients', '["view"]'::jsonb
FROM roles r WHERE r.name = 'Financeiro' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'contracts', '["view","edit"]'::jsonb
FROM roles r WHERE r.name = 'Financeiro' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'financial', '["view","create","edit","delete","export"]'::jsonb
FROM roles r WHERE r.name = 'Financeiro' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;

INSERT INTO role_permissions (role_id, module, permissions)
SELECT r.id, 'reports', '["view","export"]'::jsonb
FROM roles r WHERE r.name = 'Financeiro' AND r.is_system_role = true
ON CONFLICT (role_id, module) DO UPDATE SET permissions = EXCLUDED.permissions;