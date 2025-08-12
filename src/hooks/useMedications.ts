import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Medication {
  id: string;
  name: string;
  batch: string;
  quantity: number;
  entry_date: string;
  expiry_date: string;
  min_stock: number;
  category: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export const useMedications = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchMedications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMedications(data || []);
    } catch (error) {
      console.error('Erro ao buscar medicamentos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os medicamentos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addMedication = async (medication: Omit<Medication, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('medications')
        .insert([{ ...medication, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      setMedications(prev => [data, ...prev]);
      toast({
        title: "Sucesso",
        description: "Medicamento adicionado com sucesso",
      });
      return data;
    } catch (error) {
      console.error('Erro ao adicionar medicamento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o medicamento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateMedication = async (id: string, updates: Partial<Medication>) => {
    try {
      const { data, error } = await supabase
        .from('medications')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setMedications(prev => prev.map(med => med.id === id ? data : med));
      toast({
        title: "Sucesso",
        description: "Medicamento atualizado com sucesso",
      });
      return data;
    } catch (error) {
      console.error('Erro ao atualizar medicamento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o medicamento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteMedication = async (id: string) => {
    try {
      const { error } = await supabase
        .from('medications')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMedications(prev => prev.filter(med => med.id !== id));
      toast({
        title: "Sucesso",
        description: "Medicamento excluído com sucesso",
      });
    } catch (error) {
      console.error('Erro ao excluir medicamento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o medicamento",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateStock = async (id: string, quantity: number, type: 'entrada' | 'saida') => {
    try {
      const medication = medications.find(med => med.id === id);
      if (!medication) throw new Error('Medicamento não encontrado');

      const newQuantity = type === 'entrada' 
        ? medication.quantity + quantity 
        : Math.max(0, medication.quantity - quantity);

      await updateMedication(id, { quantity: newQuantity });
      
      toast({
        title: "Sucesso",
        description: `${type === 'entrada' ? 'Entrada' : 'Saída'} registrada com sucesso`,
      });
    } catch (error) {
      console.error('Erro ao atualizar estoque:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o estoque",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  return {
    medications,
    loading,
    addMedication,
    updateMedication,
    deleteMedication,
    updateStock,
    refetch: fetchMedications,
  };
};