import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  AlertTriangle, 
  Calendar, 
  Package, 
  Settings,
  Clock,
  CheckCircle,
  X
} from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';
import { StockUpdateForm } from '@/components/StockUpdateForm';

interface AlertConfig {
  stockAlerts: boolean;
  expiryAlerts: boolean;
  criticalAlerts: boolean;
  daysBefore: number;
}

export const AlertsCenter = () => {
  const { medications, updateStock } = useMedications();
  const [config, setConfig] = useState<AlertConfig>({
    stockAlerts: true,
    expiryAlerts: true,
    criticalAlerts: true,
    daysBefore: 30
  });
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  // Salvar configurações no localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('farmastock-alert-config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('farmastock-alert-config', JSON.stringify(config));
  }, [config]);

  const getExpiryAlert = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) return { level: 'expired', days: daysUntilExpiry, priority: 1 };
    if (daysUntilExpiry <= 7) return { level: 'critical', days: daysUntilExpiry, priority: 2 };
    if (daysUntilExpiry <= config.daysBefore) return { level: 'warning', days: daysUntilExpiry, priority: 3 };
    return { level: 'safe', days: daysUntilExpiry, priority: 4 };
  };

  const getStockAlert = (quantity: number, minStock: number) => {
    if (quantity === 0) return { level: 'out', priority: 1 };
    if (quantity <= minStock) return { level: 'critical', priority: 2 };
    if (quantity <= minStock * 1.5) return { level: 'warning', priority: 3 };
    return { level: 'safe', priority: 4 };
  };

  // Gerar alertas
  const generateAlerts = () => {
    const alerts: any[] = [];

    medications.forEach((med) => {
      const alertId = `${med.id}`;
      
      if (dismissedAlerts.has(alertId)) return;

      // Alertas de estoque
      if (config.stockAlerts) {
        const stockAlert = getStockAlert(med.quantity, med.min_stock);
        if (stockAlert.level === 'out') {
          alerts.push({
            id: `${med.id}-stock-out`,
            type: 'stock',
            level: 'critical',
            priority: 1,
            medication: med,
            title: 'Medicamento sem estoque',
            description: `${med.name} está sem estoque`,
            action: 'Repor estoque urgentemente'
          });
        } else if (stockAlert.level === 'critical') {
          alerts.push({
            id: `${med.id}-stock-critical`,
            type: 'stock',
            level: 'warning',
            priority: 2,
            medication: med,
            title: 'Estoque crítico',
            description: `${med.name} tem apenas ${med.quantity} unidades (mín: ${med.min_stock})`,
            action: 'Repor estoque'
          });
        }
      }

      // Alertas de vencimento
      if (config.expiryAlerts) {
        const expiryAlert = getExpiryAlert(med.expiry_date);
        if (expiryAlert.level === 'expired') {
          alerts.push({
            id: `${med.id}-expiry-expired`,
            type: 'expiry',
            level: 'critical',
            priority: 1,
            medication: med,
            title: 'Medicamento vencido',
            description: `${med.name} venceu há ${Math.abs(expiryAlert.days)} dias`,
            action: 'Remover do estoque'
          });
        } else if (expiryAlert.level === 'critical') {
          alerts.push({
            id: `${med.id}-expiry-critical`,
            type: 'expiry',
            level: 'critical',
            priority: 2,
            medication: med,
            title: 'Vencimento próximo',
            description: `${med.name} vence em ${expiryAlert.days} dias`,
            action: 'Priorizar uso'
          });
        } else if (expiryAlert.level === 'warning') {
          alerts.push({
            id: `${med.id}-expiry-warning`,
            type: 'expiry',
            level: 'warning',
            priority: 3,
            medication: med,
            title: 'Vencimento se aproximando',
            description: `${med.name} vence em ${expiryAlert.days} dias`,
            action: 'Monitorar'
          });
        }
      }
    });

    return alerts.sort((a, b) => a.priority - b.priority);
  };

  const alerts = generateAlerts();
  const criticalAlerts = alerts.filter(a => a.level === 'critical');
  const warningAlerts = alerts.filter(a => a.level === 'warning');

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  const clearDismissed = () => {
    setDismissedAlerts(new Set());
  };

  return (
    <div className="space-y-6">
      {/* Estatísticas dos alertas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Alertas</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">Ativos no momento</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Críticos</CardTitle>
            <AlertTriangle className="h-4 w-4 text-critical" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-critical">{criticalAlerts.length}</div>
            <p className="text-xs text-muted-foreground">Precisam ação urgente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avisos</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{warningAlerts.length}</div>
            <p className="text-xs text-muted-foreground">Requerem atenção</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ignorados</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dismissedAlerts.size}</div>
            <p className="text-xs text-muted-foreground">
              <Button variant="link" className="p-0 h-auto text-xs" onClick={clearDismissed}>
                Limpar
              </Button>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Configurações de alertas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurações de Alertas
          </CardTitle>
          <CardDescription>
            Configure quais tipos de alertas você deseja receber
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="stock-alerts">Alertas de Estoque</Label>
                <Switch
                  id="stock-alerts"
                  checked={config.stockAlerts}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, stockAlerts: checked }))}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="expiry-alerts">Alertas de Vencimento</Label>
                <Switch
                  id="expiry-alerts"
                  checked={config.expiryAlerts}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, expiryAlerts: checked }))}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="critical-alerts">Alertas Críticos</Label>
                <Switch
                  id="critical-alerts"
                  checked={config.criticalAlerts}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, criticalAlerts: checked }))}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="days-before">Alertar com quantos dias de antecedência</Label>
                <select 
                  id="days-before"
                  className="w-full mt-1 p-2 border rounded"
                  value={config.daysBefore}
                  onChange={(e) => setConfig(prev => ({ ...prev, daysBefore: parseInt(e.target.value) }))}
                >
                  <option value={7}>7 dias</option>
                  <option value={15}>15 dias</option>
                  <option value={30}>30 dias</option>
                  <option value={60}>60 dias</option>
                  <option value={90}>90 dias</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de alertas */}
      {alerts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600 opacity-50" />
            <h3 className="text-lg font-medium text-green-600 mb-2">Tudo em Ordem!</h3>
            <p className="text-muted-foreground">
              Não há alertas ativos no momento. Seu estoque está bem gerenciado.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Alertas críticos */}
          {criticalAlerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-critical flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Alertas Críticos ({criticalAlerts.length})
                </CardTitle>
                <CardDescription>Requerem ação imediata</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96 w-full rounded-md border">
                  <div className="space-y-3 p-4">
                    {criticalAlerts.map((alert) => (
                      <Alert key={alert.id} className="border-critical bg-critical/10">
                        <AlertTriangle className="h-4 w-4 text-critical" />
                        <AlertDescription>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <strong className="text-critical">{alert.title}</strong>
                                <Badge variant="destructive">{alert.type === 'stock' ? 'Estoque' : 'Vencimento'}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                              <p className="text-xs font-medium text-critical">Ação: {alert.action}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {alert.type === 'stock' && (
                                <StockUpdateForm
                                  onSubmit={(quantity, type) => updateStock(alert.medication.id, quantity, type)}
                                  medicationName={alert.medication.name}
                                  currentStock={alert.medication.quantity}
                                />
                              )}
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => dismissAlert(alert.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Alertas de aviso */}
          {warningAlerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-warning flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Alertas de Aviso ({warningAlerts.length})
                </CardTitle>
                <CardDescription>Requerem atenção</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64 w-full rounded-md border">
                  <div className="space-y-2 p-4">
                    {warningAlerts.map((alert) => (
                      <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{alert.medication.name}</h4>
                            <Badge className="bg-warning/20 text-warning">
                              {alert.type === 'stock' ? 'Estoque' : 'Vencimento'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{alert.description}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => dismissAlert(alert.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};