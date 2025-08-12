import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Calendar } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';

export const MonthlyMovementReport = () => {
  const { medications } = useMedications();

  // Agrupar medicamentos por mês de entrada
  const medicationsByMonth = medications.reduce((acc, med) => {
    const entryDate = new Date(med.entry_date);
    const monthKey = `${entryDate.getFullYear()}-${String(entryDate.getMonth() + 1).padStart(2, '0')}`;
    const monthName = entryDate.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
    
    if (!acc[monthKey]) {
      acc[monthKey] = {
        month: monthName,
        medications: [],
        totalQuantity: 0,
        categories: new Set()
      };
    }
    
    acc[monthKey].medications.push(med);
    acc[monthKey].totalQuantity += med.quantity;
    acc[monthKey].categories.add(med.category);
    
    return acc;
  }, {} as Record<string, any>);

  // Converter para array e ordenar por data
  const monthlyData = Object.entries(medicationsByMonth)
    .map(([key, data]) => ({ key, ...data }))
    .sort((a, b) => b.key.localeCompare(a.key))
    .slice(0, 6); // Últimos 6 meses

  // Estatísticas gerais
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentMonthData = medicationsByMonth[currentMonth];
  const lastMonth = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);
  const lastMonthData = medicationsByMonth[lastMonth];

  const totalThisMonth = currentMonthData?.totalQuantity || 0;
  const totalLastMonth = lastMonthData?.totalQuantity || 0;
  const growth = totalLastMonth > 0 ? ((totalThisMonth - totalLastMonth) / totalLastMonth * 100) : 0;

  // Categorias mais movimentadas
  const categoryStats = medications.reduce((acc, med) => {
    acc[med.category] = (acc[med.category] || 0) + med.quantity;
    return acc;
  }, {} as Record<string, number>);

  const topCategories = Object.entries(categoryStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Este Mês</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              {currentMonthData?.medications.length || 0} produtos adicionados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mês Anterior</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLastMonth}</div>
            <p className="text-xs text-muted-foreground">
              {lastMonthData?.medications.length || 0} produtos adicionados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crescimento</CardTitle>
            <TrendingUp className={`h-4 w-4 ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {growth.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">vs mês anterior</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Movimentação por Mês</CardTitle>
            <CardDescription>Histórico de entradas nos últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyData.length > 0 ? monthlyData.map((monthData) => (
                <div key={monthData.key} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium capitalize">{monthData.month}</h4>
                    <p className="text-sm text-muted-foreground">
                      {monthData.medications.length} produtos • {monthData.categories.size} categorias
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{monthData.totalQuantity}</div>
                    <p className="text-xs text-muted-foreground">unidades</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma movimentação registrada</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Categorias Mais Movimentadas</CardTitle>
            <CardDescription>Por total de unidades em estoque</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topCategories.length > 0 ? topCategories.map(([category, quantity], index) => (
                <div key={category} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium">{category}</h4>
                      <p className="text-sm text-muted-foreground">
                        {medications.filter(m => m.category === category).length} produtos
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{quantity}</div>
                    <p className="text-xs text-muted-foreground">unidades</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma categoria encontrada</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {currentMonthData && currentMonthData.medications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Adições Recentes</CardTitle>
            <CardDescription>Medicamentos adicionados neste mês</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {currentMonthData.medications
                .sort((a: any, b: any) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())
                .map((med: any) => (
                  <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium">{med.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(med.entry_date).toLocaleDateString('pt-BR')} • Lote: {med.batch}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{med.category}</Badge>
                      <span className="text-sm font-medium">{med.quantity} un.</span>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};