-- Corrigir preços dos planos (adicionar os centavos corretos)
UPDATE plans 
SET price_cents = 7999 
WHERE name = 'Starter';

UPDATE plans 
SET price_cents = 14999 
WHERE name = 'Pro';

UPDATE plans 
SET price_cents = 24999 
WHERE name = 'Premium';

-- Atualizar max_properties do Premium para usar -1 (convenção para "ilimitado")
UPDATE plans 
SET max_properties = -1 
WHERE name = 'Premium';