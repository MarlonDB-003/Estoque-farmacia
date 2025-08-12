import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, AlertTriangle } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';

export const ExpiryReport = () => {
  const { medications } = useMedications();

  const getExpiryAlert = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) return { level: 'expired', days: daysUntilExpiry };
    if (daysUntilExpiry <= 30) return { level: 'critical', days: daysUntilExpiry };
    if (daysUntilExpiry <= 90) return { level: 'warning', days: daysUntilExpiry };
    return { level: 'safe', days: daysUntilExpiry };
  };

  const expiryStats = medications.reduce((acc, med) => {
    const alert = getExpiryAlert(med.expiry_date);
    acc[alert.level] = (acc[alert.level] || 0) + 1;
    acc.total += 1;
    return acc;
  }, { expired: 0, critical: 0, warning: 0, safe: 0, total: 0 });

  const expiredMeds = medications.filter(med => 
    getExpiryAlert(med.expiry_date).level === 'expired'
  );

  const criticalMeds = medications.filter(med => 
    getExpiryAlert(med.expiry_date).level === 'critical'
  );

  const warningMeds = medications.filter(med => 
    getExpiryAlert(med.expiry_date).level === 'warning'
  );

  const sortedByExpiry = [...medications].sort((a, b) => 
    new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime()
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiryStats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencidos</CardTitle>
            <AlertTriangle className="h-4 w-4 text-critical" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-critical">{expiryStats.expired}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próx. 30 dias</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{expiryStats.critical}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próx. 90 dias</CardTitle>
            <Calendar className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{expiryStats.warning}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(expiredMeds.length > 0 || criticalMeds.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-critical">Ação Urgente Necessária</CardTitle>
              <CardDescription>Medicamentos vencidos ou vencendo em breve</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {expiredMeds.map((med) => {
                  const alert = getExpiryAlert(med.expiry_date);
                  return (
                    <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Venceu há {Math.abs(alert.days)} dias
                        </p>
                      </div>
                      <Badge variant="destructive">Vencido</Badge>
                    </div>
                  );
                })}
                {criticalMeds.map((med) => {
                  const alert = getExpiryAlert(med.expiry_date);
                  return (
                    <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Vence em {alert.days} dias
                        </p>
                      </div>
                      <Badge variant="destructive">Urgente</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Próximos Vencimentos</CardTitle>
            <CardDescription>Medicamentos ordenados por data de validade</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {sortedByExpiry.slice(0, 10).map((med) => {
                const alert = getExpiryAlert(med.expiry_date);
                return (
                  <div key={med.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium">{med.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(med.expiry_date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Badge 
                      variant={alert.level === 'expired' || alert.level === 'critical' ? 'destructive' : 
                              alert.level === 'warning' ? 'secondary' : 'outline'}
                    >
                      {alert.days > 0 ? `${alert.days} dias` : 'Vencido'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};