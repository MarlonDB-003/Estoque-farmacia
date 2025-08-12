import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface StockUpdateFormProps {
  onSubmit: (quantity: number, type: 'entrada' | 'saida') => Promise<void>;
  medicationName: string;
  currentStock: number;
  trigger?: React.ReactNode;
}

export const StockUpdateForm = ({ onSubmit, medicationName, currentStock, trigger }: StockUpdateFormProps) => {
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(0);
  const [type, setType] = useState<'entrada' | 'saida'>('entrada');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    setLoading(true);
    try {
      await onSubmit(quantity, type);
      setOpen(false);
      setQuantity(0);
      setType('entrada');
    } catch (error) {
      console.error('Erro ao atualizar estoque:', error);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button variant="outline" size="sm">
      <ArrowUp className="h-4 w-4 mr-2" />
      Movimentar
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Movimentar Estoque</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium">{medicationName}</p>
            <p className="text-sm text-muted-foreground">Estoque atual: {currentStock} unidades</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Movimentação</Label>
              <Select value={type} onValueChange={(value: 'entrada' | 'saida') => setType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entrada">
                    <div className="flex items-center">
                      <ArrowUp className="h-4 w-4 mr-2 text-green-500" />
                      Entrada
                    </div>
                  </SelectItem>
                  <SelectItem value="saida">
                    <div className="flex items-center">
                      <ArrowDown className="h-4 w-4 mr-2 text-red-500" />
                      Saída
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={type === 'saida' ? currentStock : undefined}
                value={quantity || ''}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="Digite a quantidade"
                required
              />
              {type === 'saida' && quantity > currentStock && (
                <p className="text-sm text-destructive">
                  Quantidade não pode ser maior que o estoque atual
                </p>
              )}
            </div>

            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm">
                <span className="font-medium">Estoque após movimentação:</span>{' '}
                {type === 'entrada' 
                  ? currentStock + (quantity || 0)
                  : Math.max(0, currentStock - (quantity || 0))
                } unidades
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={loading || quantity <= 0 || (type === 'saida' && quantity > currentStock)}
              >
                {loading ? 'Salvando...' : 'Confirmar'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};