import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { 
  PlusCircle, 
  Search, 
  AlertTriangle, 
  Package, 
  TrendingDown, 
  Calendar,
  Pill,
  BarChart3,
  Users,
  Bell,
  LogOut,
  Trash2
} from 'lucide-react';
import pharmacyLogo from '@/assets/pharmacy-logo.png';
import { useMedications } from '@/hooks/useMedications';
import { MedicationForm } from '@/components/MedicationForm';
import { StockUpdateForm } from '@/components/StockUpdateForm';
import { useToast } from '@/hooks/use-toast';
import { StockReport } from '@/components/reports/StockReport';
import { ExpiryReport } from '@/components/reports/ExpiryReport';
import { OutOfStockReport } from '@/components/reports/OutOfStockReport';
import { MonthlyMovementReport } from '@/components/reports/MonthlyMovementReport';
import { AlertsCenter } from '@/components/alerts/AlertsCenter';
import { AlertsDropdown } from '@/components/alerts/AlertsDropdown';

// Interface moved to useMedications hook

const Index = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const ITEMS_PER_PAGE = 10;
  
  const { medications, loading, addMedication, updateMedication, deleteMedication, updateStock } = useMedications();

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/auth');
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate('/auth');
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Reset página quando busca mudar
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Erro",
        description: "Não foi possível sair da conta",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMedication = async (id: string, name: string) => {
    if (window.confirm(`Tem certeza que deseja excluir "${name}"?`)) {
      await deleteMedication(id);
    }
  };

  if (!user) return null; // Will redirect to auth

  const getExpiryAlert = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) return { level: 'expired', days: daysUntilExpiry };
    if (daysUntilExpiry <= 30) return { level: 'critical', days: daysUntilExpiry };
    if (daysUntilExpiry <= 90) return { level: 'warning', days: daysUntilExpiry };
    return { level: 'safe', days: daysUntilExpiry };
  };

  const getStockAlert = (quantity: number, minStock: number) => {
    if (quantity === 0) return 'out';
    if (quantity <= minStock) return 'critical';
    if (quantity <= minStock * 1.5) return 'warning';
    return 'safe';
  };

  const filteredMedications = medications.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.batch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginação
  const totalPages = Math.ceil(filteredMedications.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedMedications = filteredMedications.slice(startIndex, endIndex);


  const stats = {
    totalMedications: medications.length,
    outOfStock: medications.filter(m => getStockAlert(m.quantity, m.min_stock) === 'out').length,
    criticalStock: medications.filter(m => getStockAlert(m.quantity, m.min_stock) === 'critical').length,
    expiringSoon: medications.filter(m => getExpiryAlert(m.expiry_date).level === 'critical').length,
    expired: medications.filter(m => getExpiryAlert(m.expiry_date).level === 'expired').length,
    totalValue: medications.reduce((sum, m) => sum + m.quantity, 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-medical-light/20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img src={pharmacyLogo} alt="Logo" className="h-10 w-10" />
              <div>
                <h1 className="text-2xl font-bold text-primary">FarmaStock</h1>
                <p className="text-sm text-muted-foreground">Sistema de Gerenciamento Farmacêutico</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <AlertsDropdown />
              <MedicationForm onSubmit={addMedication} />
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Medicamentos</CardTitle>
              <Pill className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMedications}</div>
              <p className="text-xs opacity-80">Produtos cadastrados</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary to-secondary/90 text-secondary-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estoque Total</CardTitle>
              <Package className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalValue}</div>
              <p className="text-xs opacity-80">Unidades em estoque</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-warning to-warning/90 text-warning-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estoque Crítico</CardTitle>
              <TrendingDown className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.criticalStock}</div>
              <p className="text-xs opacity-80">Precisam reposição</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-critical to-critical/90 text-destructive-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vencimento Próximo</CardTitle>
              <AlertTriangle className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expiringSoon}</div>
              <p className="text-xs opacity-80">Nos próximos 30 dias</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-destructive to-destructive/90 text-destructive-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Medicamentos Vencidos</CardTitle>
              <AlertTriangle className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expired}</div>
              <p className="text-xs opacity-80">Requer ação imediata</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-destructive to-destructive/90 text-destructive-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sem Estoque</CardTitle>
              <Package className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.outOfStock}</div>
              <p className="text-xs opacity-80">Produtos zerados</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs do Sistema */}
        <Tabs defaultValue="inventory" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="inventory">Estoque</TabsTrigger>
            <TabsTrigger value="reports">Relatórios</TabsTrigger>
            <TabsTrigger value="alerts">Alertas</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-6">
            {/* Busca */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Buscar Medicamentos
                </CardTitle>
                <CardDescription>
                  Pesquise por nome do medicamento ou número do lote
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Input
                    placeholder="Digite o nome ou lote do medicamento..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                  />
                  <Button>
                    <Search className="h-4 w-4 mr-2" />
                    Buscar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Lista de Medicamentos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Inventário de Medicamentos
                  </span>
                  <MedicationForm onSubmit={addMedication} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <p>Carregando medicamentos...</p>
                  </div>
                ) : filteredMedications.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum medicamento encontrado</p>
                    <MedicationForm onSubmit={addMedication} 
                      trigger={
                        <Button className="mt-4">
                          <PlusCircle className="h-4 w-4 mr-2" />
                          Adicionar Primeiro Medicamento
                        </Button>
                      }
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-muted-foreground">
                        Mostrando {Math.min(startIndex + 1, filteredMedications.length)}-{Math.min(endIndex, filteredMedications.length)} de {filteredMedications.length} medicamentos
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      {paginatedMedications.map((medication) => {
                      const expiryAlert = getExpiryAlert(medication.expiry_date);
                      const stockAlert = getStockAlert(medication.quantity, medication.min_stock);
                      
                      return (
                        <div
                          key={medication.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">{medication.name}</h3>
                              <Badge variant="outline">{medication.category}</Badge>
                              
                              {stockAlert === 'critical' && (
                                <Badge variant="destructive">Estoque Crítico</Badge>
                              )}
                              {stockAlert === 'warning' && (
                                <Badge className="bg-warning text-warning-foreground">Estoque Baixo</Badge>
                              )}
                              
                              {expiryAlert.level === 'expired' && (
                                <Badge variant="destructive">VENCIDO há {Math.abs(expiryAlert.days)} dias</Badge>
                              )}
                              {expiryAlert.level === 'critical' && (
                                <Badge variant="destructive">Vence em {expiryAlert.days} dias</Badge>
                              )}
                              {expiryAlert.level === 'warning' && (
                                <Badge className="bg-warning text-warning-foreground">
                                  Vence em {expiryAlert.days} dias
                                </Badge>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                              <div>
                                <span className="font-medium">Lote:</span> {medication.batch}
                              </div>
                              <div>
                                <span className="font-medium">Quantidade:</span> {medication.quantity}
                              </div>
                              <div>
                                <span className="font-medium">Entrada:</span> {new Date(medication.entry_date).toLocaleDateString('pt-BR')}
                              </div>
                              <div>
                                <span className="font-medium">Validade:</span> {new Date(medication.expiry_date).toLocaleDateString('pt-BR')}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <MedicationForm 
                              onSubmit={(data) => updateMedication(medication.id, data)}
                              medication={medication}
                            />
                            <StockUpdateForm
                              onSubmit={(quantity, type) => updateStock(medication.id, quantity, type)}
                              medicationName={medication.name}
                              currentStock={medication.quantity}
                            />
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeleteMedication(medication.id, medication.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                     })}
                    </div>
                    
                    {/* Paginação */}
                    {totalPages > 1 && (
                      <div className="mt-6">
                        <Pagination>
                          <PaginationContent>
                            <PaginationItem>
                              <PaginationPrevious 
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (currentPage > 1) setCurrentPage(currentPage - 1);
                                }}
                                className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                              />
                            </PaginationItem>
                            
                            {(() => {
                              // Lógica da paginação deslizante
                              const maxVisiblePages = 15;
                              let startPage, endPage;
                              
                              if (totalPages <= maxVisiblePages) {
                                // Mostra todas as páginas se forem <= 15
                                startPage = 1;
                                endPage = totalPages;
                              } else {
                                // Paginação deslizante
                                if (currentPage <= Math.ceil(maxVisiblePages / 2)) {
                                  // No início, mostra 1-15
                                  startPage = 1;
                                  endPage = maxVisiblePages;
                                } else if (currentPage >= totalPages - Math.floor(maxVisiblePages / 2)) {
                                  // No final, mostra as últimas 15 páginas
                                  startPage = totalPages - maxVisiblePages + 1;
                                  endPage = totalPages;
                                } else {
                                  // No meio, centraliza a página atual
                                  startPage = currentPage - Math.floor(maxVisiblePages / 2);
                                  endPage = currentPage + Math.floor(maxVisiblePages / 2);
                                }
                              }
                              
                              return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) => (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    href="#"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setCurrentPage(page);
                                    }}
                                    isActive={currentPage === page}
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              ));
                            })()}
                            
                            {totalPages > 15 && currentPage < totalPages - 7 && (
                              <PaginationItem>
                                <span className="flex h-9 w-9 items-center justify-center text-sm text-muted-foreground">
                                  ...
                                </span>
                              </PaginationItem>
                            )}
                            
                            <PaginationItem>
                              <PaginationNext 
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                                }}
                                className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                              />
                            </PaginationItem>
                          </PaginationContent>
                        </Pagination>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Tabs defaultValue="stock" className="space-y-6">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  <h2 className="text-xl font-semibold">Relatórios do Sistema</h2>
                </div>
                
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="stock" className="text-xs">Estoque</TabsTrigger>
                  <TabsTrigger value="expiry" className="text-xs">Vencimento</TabsTrigger>
                  <TabsTrigger value="outofstock" className="text-xs">Em Falta</TabsTrigger>
                  <TabsTrigger value="movement" className="text-xs">Movimentação</TabsTrigger>
                </TabsList>
                
                <TabsContent value="stock">
                  <StockReport />
                </TabsContent>
                
                <TabsContent value="expiry">
                  <ExpiryReport />
                </TabsContent>
                
                <TabsContent value="outofstock">
                  <OutOfStockReport />
                </TabsContent>
                
                <TabsContent value="movement">
                  <MonthlyMovementReport />
                </TabsContent>
              </div>
            </Tabs>
          </TabsContent>

          <TabsContent value="alerts">
            <AlertsCenter />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;