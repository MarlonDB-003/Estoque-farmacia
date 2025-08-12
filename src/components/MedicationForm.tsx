import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PlusCircle, Edit } from 'lucide-react';
import { Medication } from '@/hooks/useMedications';

interface MedicationFormProps {
  onSubmit: (medication: unknown) => Promise<unknown>;
  medication?: Medication;
  trigger?: React.ReactNode;
}

const categories = [
  'Analgésico',
  'Anti-inflamatório',
  'Antibiótico',
  'Antialérgico',
  'Antidepressivo',
  'Anti-hipertensivo',
  'Vitamina',
  'Outros'
];

export const MedicationForm = ({ onSubmit, medication, trigger }: MedicationFormProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: medication?.name || '',
    batch: medication?.batch || '',
    quantity: medication?.quantity || 0,
    entry_date: medication?.entry_date || new Date().toISOString().split('T')[0],
    expiry_date: medication?.expiry_date || '',
    min_stock: medication?.min_stock || 0,
    category: medication?.category || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
      setOpen(false);
      if (!medication) {
        // Reset form only for new medications
        setFormData({
          name: '',
          batch: '',
          quantity: 0,
          entry_date: new Date().toISOString().split('T')[0],
          expiry_date: '',
          min_stock: 0,
          category: '',
        });
      }
    } catch (error) {
      console.error('Erro ao salvar medicamento:', error);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button variant={medication ? "outline" : "secondary"} size="sm">
      {medication ? (
        <>
          <Edit className="h-4 w-4 mr-2" />
          Editar
        </>
      ) : (
        <>
          <PlusCircle className="h-4 w-4 mr-2" />
          Novo Medicamento
        </>
      )}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {medication ? 'Editar Medicamento' : 'Novo Medicamento'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Medicamento *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Paracetamol 500mg"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batch">Lote *</Label>
              <Input
                id="batch"
                value={formData.batch}
                onChange={(e) => setFormData(prev => ({ ...prev, batch: e.target.value }))}
                placeholder="Ex: L001"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min_stock">Estoque Mínimo *</Label>
              <Input
                id="min_stock"
                type="number"
                min="0"
                value={formData.min_stock}
                onChange={(e) => setFormData(prev => ({ ...prev, min_stock: Number(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Categoria *</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="entry_date">Data de Entrada *</Label>
              <Input
                id="entry_date"
                type="date"
                value={formData.entry_date}
                onChange={(e) => setFormData(prev => ({ ...prev, entry_date: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiry_date">Data de Validade *</Label>
              <Input
                id="expiry_date"
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData(prev => ({ ...prev, expiry_date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : (medication ? 'Atualizar' : 'Adicionar')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};