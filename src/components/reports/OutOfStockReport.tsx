import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Package, AlertTriangle, TrendingDown } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';
import { StockUpdateForm } from '@/components/StockUpdateForm';

export const OutOfStockReport = () => {
  const { medications, updateStock } = useMedications();

  const getStockAlert = (quantity: number, minStock: number) => {
    if (quantity === 0) return 'out';
    if (quantity <= minStock) return 'critical';
    if (quantity <= minStock * 1.5) return 'warning';
    return 'safe';
  };

  const outOfStockMeds = medications.filter(med => 
    getStockAlert(med.quantity, med.min_stock) === 'out'
  );

  const criticalStockMeds = medications.filter(med => 
    getStockAlert(med.quantity, med.min_stock) === 'critical'
  );

  const lowStockMeds = medications.filter(med => 
    getStockAlert(med.quantity, med.min_stock) === 'warning'
  );

  const totalValue = medications.reduce((sum, med) => sum + med.quantity, 0);
  const criticalValue = criticalStockMeds.reduce((sum, med) => sum + med.quantity, 0);
  const lowValue = lowStockMeds.reduce((sum, med) => sum + med.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sem Estoque</CardTitle>
            <AlertTriangle className="h-4 w-4 text-critical" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-critical">{outOfStockMeds.length}</div>
            <p className="text-xs text-muted-foreground">Produtos zerados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Crítico</CardTitle>
            <TrendingDown className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{criticalStockMeds.length}</div>
            <p className="text-xs text-muted-foreground">Abaixo do mínimo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <Package className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{lowStockMeds.length}</div>
            <p className="text-xs text-muted-foreground">Necessita atenção</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unidades Total</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalValue}</div>
            <p className="text-xs text-muted-foreground">Em estoque</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {outOfStockMeds.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-critical flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Medicamentos Sem Estoque
              </CardTitle>
              <CardDescription>Estes produtos precisam de reposição urgente</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64 w-full rounded-md border">
                <div className="space-y-3 p-4">
                  {outOfStockMeds.map((med) => (
                    <div key={med.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-medium">{med.name}</h4>
                          <Badge variant="destructive">Sem Estoque</Badge>
                          <Badge variant="outline">{med.category}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span>Lote: {med.batch} • </span>
                          <span>Mínimo: {med.min_stock} unidades</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <StockUpdateForm
                          onSubmit={(quantity, type) => updateStock(med.id, quantity, type)}
                          medicationName={med.name}
                          currentStock={med.quantity}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {criticalStockMeds.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-warning flex items-center gap-2">
                <TrendingDown className="h-5 w-5" />
                Estoque Crítico
              </CardTitle>
              <CardDescription>Produtos abaixo do estoque mínimo</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64 w-full rounded-md border">
                <div className="space-y-3 p-4">
                  {criticalStockMeds.map((med) => (
                    <div key={med.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-medium">{med.name}</h4>
                          <Badge className="bg-warning text-warning-foreground">Crítico</Badge>
                          <Badge variant="outline">{med.category}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span>Atual: {med.quantity} • </span>
                          <span>Mínimo: {med.min_stock} • </span>
                          <span>Lote: {med.batch}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <StockUpdateForm
                          onSubmit={(quantity, type) => updateStock(med.id, quantity, type)}
                          medicationName={med.name}
                          currentStock={med.quantity}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {lowStockMeds.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Estoque Baixo
              </CardTitle>
              <CardDescription>Produtos que precisam de atenção</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64 w-full rounded-md border">
                <div className="space-y-2 p-4">
                  {lowStockMeds.map((med) => (
                    <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {med.quantity} unidades (min: {med.min_stock})
                        </p>
                      </div>
                      <Badge className="bg-warning/20 text-warning">Baixo</Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {outOfStockMeds.length === 0 && criticalStockMeds.length === 0 && lowStockMeds.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <Package className="h-12 w-12 mx-auto mb-4 text-green-600 opacity-50" />
              <h3 className="text-lg font-medium text-green-600 mb-2">Estoque em Boa Condição!</h3>
              <p className="text-muted-foreground">
                Todos os medicamentos estão com estoque adequado.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};