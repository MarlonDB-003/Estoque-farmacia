import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  AlertTriangle, 
  Package, 
  Calendar,
  Clock,
  CheckCircle
} from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';

export const AlertsDropdown = () => {
  const { medications } = useMedications();
  const [open, setOpen] = useState(false);

  const getExpiryAlert = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) return { level: 'expired', days: daysUntilExpiry, priority: 1 };
    if (daysUntilExpiry <= 7) return { level: 'critical', days: daysUntilExpiry, priority: 2 };
    if (daysUntilExpiry <= 30) return { level: 'warning', days: daysUntilExpiry, priority: 3 };
    return { level: 'safe', days: daysUntilExpiry, priority: 4 };
  };

  const getStockAlert = (quantity: number, minStock: number) => {
    if (quantity === 0) return { level: 'out', priority: 1 };
    if (quantity <= minStock) return { level: 'critical', priority: 2 };
    if (quantity <= minStock * 1.5) return { level: 'warning', priority: 3 };
    return { level: 'safe', priority: 4 };
  };

  // Gerar alertas (agregados)
  const generateAlerts = () => {
    const alerts: any[] = [];

    const outOfStockCount = medications.filter(
      (med) => getStockAlert(med.quantity, med.min_stock).level === 'out'
    ).length;

    const criticalStockCount = medications.filter((med) => {
      const s = getStockAlert(med.quantity, med.min_stock);
      return s.level === 'critical';
    }).length;

    const expiringSoonCount = medications.filter((med) => {
      const e = getExpiryAlert(med.expiry_date);
      return e.level === 'critical' || e.level === 'warning';
    }).length;

    const expiredCount = medications.filter(
      (med) => getExpiryAlert(med.expiry_date).level === 'expired'
    ).length;

    if (outOfStockCount > 0) {
      alerts.push({
        id: `summary-stock-out`,
        type: 'stock',
        level: 'critical',
        priority: 1,
        title: 'Sem estoque',
        description: `${outOfStockCount} medicamentos sem estoque.`,
        icon: Package,
      });
    }

    if (criticalStockCount > 0) {
      alerts.push({
        id: `summary-stock-critical`,
        type: 'stock',
        level: 'warning',
        priority: 2,
        title: 'Estoque crítico',
        description: `${criticalStockCount} medicamentos com estoque crítico precisam de reposição urgente.`,
        icon: AlertTriangle,
      });
    }

    if (expiringSoonCount > 0) {
      alerts.push({
        id: `summary-expiry-soon`,
        type: 'expiry',
        level: 'critical',
        priority: 3,
        title: 'Validade próxima',
        description: `${expiringSoonCount} medicamentos com validade próxima ao vencimento.`,
        icon: Calendar,
      });
    }

    if (expiredCount > 0) {
      alerts.push({
        id: `summary-expiry-expired`,
        type: 'expiry',
        level: 'critical',
        priority: 4,
        title: 'Medicamentos vencidos',
        description: `${expiredCount} medicamentos já vencidos precisam ser removidos do estoque.`,
        icon: AlertTriangle,
      });
    }

    return alerts;
  };

  const alerts = generateAlerts();
  const criticalCount = alerts.filter(a => a.level === 'critical').length;
  const totalCount = alerts.length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <Bell className="h-4 w-4 mr-2" />
          Alertas
          {totalCount > 0 && (
            <Badge 
              variant={criticalCount > 0 ? "destructive" : "secondary"} 
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {totalCount > 99 ? '99+' : totalCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-background border shadow-lg" align="end">
        <div className="p-4 border-b">
          <h4 className="font-semibold flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Alertas Ativos
            {totalCount > 0 && (
              <Badge variant="outline">{totalCount}</Badge>
            )}
          </h4>
        </div>
        
        {alerts.length === 0 ? (
          <div className="p-6 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600 opacity-50" />
            <p className="text-sm text-muted-foreground">
              Nenhum alerta ativo
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Tudo está funcionando bem!
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="p-2">
              {alerts.map((alert, index) => {
                const Icon = alert.icon;
                return (
                  <div key={alert.id}>
                    <div className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded-lg transition-colors">
                      <div className={`p-1 rounded-full ${
                        alert.level === 'critical' ? 'bg-critical/10' : 'bg-warning/10'
                      }`}>
                        <Icon className={`h-3 w-3 ${
                          alert.level === 'critical' ? 'text-critical' : 'text-warning'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium truncate">
                            {alert.title}
                          </p>
                          <Badge 
                            variant={alert.level === 'critical' ? 'destructive' : 'secondary'}
                            className="text-xs px-1 py-0"
                          >
                            {alert.type === 'stock' ? 'Estoque' : 'Vencimento'}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {alert.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Há {Math.floor(Math.random() * 60)} min
                        </p>
                      </div>
                    </div>
                    {index < alerts.length - 1 && <Separator className="my-1" />}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
        
        {alerts.length > 0 && (
          <>
            <Separator />
            <div className="p-3">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => {
                  setOpen(false);
                  // Navegar para a aba de alertas
                  const alertsTab = document.querySelector('[value="alerts"]') as HTMLElement;
                  if (alertsTab) {
                    alertsTab.click();
                  }
                }}
              >
                Ver todos os alertas
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};