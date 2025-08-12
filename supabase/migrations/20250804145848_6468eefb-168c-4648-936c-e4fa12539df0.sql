-- Atualizar política de visualização de medicamentos para permitir que todos os usuários autenticados vejam todos os medicamentos
DROP POLICY "Usuários podem ver seus próprios medicamentos" ON public.medications;

CREATE POLICY "Usuários autenticados podem ver todos os medicamentos" 
ON public.medications 
FOR SELECT 
USING (auth.uid() IS NOT NULL);