-- Adicionar permissão de visualização de configurações para todos os cargos (exceto Administrador que já tem)
INSERT INTO role_permissions (role_id, module, permissions)
SELECT 
  r.id,
  'settings'::text,
  '["view"]'::jsonb
FROM roles r
WHERE r.name != 'Administrador'
  AND NOT EXISTS (
    SELECT 1 
    FROM role_permissions rp 
    WHERE rp.role_id = r.id 
      AND rp.module = 'settings'
  );