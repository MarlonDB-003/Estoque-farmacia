-- Inserir 100 medicamentos sem estoque para teste
INSERT INTO medications (user_id, name, batch, category, quantity, min_stock, expiry_date)
SELECT 
  '56e03fc8-f5ac-4578-a165-ffc7112fffb0'::uuid,
  'Medicamento ' || num::text,
  'LOTE' || LPAD(num::text, 6, '0'),
  CASE 
    WHEN num % 5 = 0 THEN 'Antibiótico'
    WHEN num % 5 = 1 THEN 'Analgésico'
    WHEN num % 5 = 2 THEN 'Anti-inflamatório'
    WHEN num % 5 = 3 THEN 'Vitamina'
    ELSE 'Antidepressivo'
  END,
  0, -- quantidade zero (sem estoque)
  CASE 
    WHEN num % 4 = 0 THEN 10
    WHEN num % 4 = 1 THEN 15
    WHEN num % 4 = 2 THEN 20
    ELSE 25
  END, -- min_stock variado
  CURRENT_DATE + INTERVAL '1 year' + (num * INTERVAL '1 day') -- datas de vencimento variadas
FROM generate_series(1, 100) AS num;