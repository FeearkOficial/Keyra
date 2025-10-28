-- ==========================================
-- LIMPEZA COMPLETA DO BANCO DE DADOS
-- ==========================================
-- ⚠️ ATENÇÃO: Esta operação é IRREVERSÍVEL!
-- ⚠️ Todos os dados serão permanentemente deletados
-- ⚠️ Mantém apenas: planos, plan_features e estrutura do banco
-- ==========================================

-- Step 1: Limpar dados transacionais
DELETE FROM employee_benefits;
DELETE FROM audit_logs;
DELETE FROM financial_transactions;
DELETE FROM contracts;
DELETE FROM clients;
DELETE FROM properties;

-- Step 2: Limpar permissões e roles
DELETE FROM user_permissions;
DELETE FROM role_permissions;
DELETE FROM roles;

-- Step 3: Limpar subscriptions
DELETE FROM stripe_customers;
DELETE FROM subscriptions;

-- Step 4: Limpar perfis e empresas
DELETE FROM user_roles;
DELETE FROM profiles;
DELETE FROM companies;

-- Verificação final
SELECT 
  'companies' as table_name, COUNT(*) as remaining FROM companies
UNION ALL
SELECT 'profiles', COUNT(*) FROM profiles
UNION ALL
SELECT 'properties', COUNT(*) FROM properties
UNION ALL
SELECT 'clients', COUNT(*) FROM clients
UNION ALL
SELECT 'contracts', COUNT(*) FROM contracts
UNION ALL
SELECT 'subscriptions', COUNT(*) FROM subscriptions
UNION ALL
SELECT 'roles', COUNT(*) FROM roles
UNION ALL
SELECT 'plans', COUNT(*) FROM plans
UNION ALL
SELECT 'plan_features', COUNT(*) FROM plan_features;