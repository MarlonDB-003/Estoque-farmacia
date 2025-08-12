import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, TrendingDown, AlertTriangle } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';

export const StockReport = () => {
  const { medications } = useMedications();

  const getStockAlert = (quantity: number, minStock: number) => {
    if (quantity === 0) return 'out';
    if (quantity <= minStock) return 'critical';
    if (quantity <= minStock * 1.5) return 'warning';
    return 'safe';
  };

  const stockStats = medications.reduce((acc, med) => {
    const alert = getStockAlert(med.quantity, med.min_stock);
    acc[alert] = (acc[alert] || 0) + 1;
    acc.total += 1;
    return acc;
  }, { out: 0, critical: 0, warning: 0, safe: 0, total: 0 });

  const criticalMeds = medications.filter(med => 
    getStockAlert(med.quantity, med.min_stock) === 'critical'
  );

  const outOfStockMeds = medications.filter(med => 
    getStockAlert(med.quantity, med.min_stock) === 'out'
  );


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockStats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Normal</CardTitle>
            <Package className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stockStats.safe}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <TrendingDown className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stockStats.warning}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crítico/Sem Estoque</CardTitle>
            <AlertTriangle className="h-4 w-4 text-critical" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-critical">{stockStats.critical + stockStats.out}</div>
          </CardContent>
        </Card>
      </div>

      {(criticalMeds.length > 0 || outOfStockMeds.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {outOfStockMeds.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-critical">Medicamentos Sem Estoque</CardTitle>
                <CardDescription>Precisam reposição urgente ({outOfStockMeds.length} total)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {outOfStockMeds.map((med) => (
                    <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">Lote: {med.batch}</p>
                      </div>
                      <Badge variant="destructive">Sem Estoque</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {criticalMeds.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-warning">Estoque Crítico</CardTitle>
                <CardDescription>Abaixo do mínimo estabelecido ({criticalMeds.length} total)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {criticalMeds.map((med) => (
                    <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {med.quantity} / {med.min_stock} mínimo
                        </p>
                      </div>
                      <Badge className="bg-warning text-warning-foreground">Crítico</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};