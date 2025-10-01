import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, AlertTriangle, Plus, Search, Eye, Edit, TrendingDown, Calendar, DollarSign, Syringe } from 'lucide-react';
import { VacinasService } from '@/services/msVacinas';
import VaccineForm from './VaccineForm';

const VaccinesSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState({ estoque_baixo: [], validade_proxima: [] });
  const [showForm, setShowForm] = useState(false);
  const [apps, setApps] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [showAppForm, setShowAppForm] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [list, dash] = await Promise.all([
        VacinasService.listar({ ativo: true }),
        VacinasService.dashboard().catch(() => ({ data: { estoque_baixo: [], validade_proxima: [] } })),
      ]);
      const items = Array.isArray(list?.data) ? list.data : Array.isArray(list) ? list : [];
      setVaccines(items);
      const d = dash?.data || dash || {};
      setAlerts({
        estoque_baixo: d.estoque_baixo || [],
        validade_proxima: d.validade_proxima || [],
      });
    } catch (e) {
      console.error(e);
      setVaccines([]);
      setAlerts({ estoque_baixo: [], validade_proxima: [] });
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    setAppsLoading(true);
    try {
      const response = await VacinasService.listarAplicacoes();
      const items = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
      setApps(items);
    } catch (e) {
      console.error(e);
      setApps([]);
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => { 
    load();
    loadApplications();
  }, []);

  const filteredVaccines = useMemo(() => (
    (vaccines || []).filter(v =>
      (v.nome || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.fabricante || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.tipo || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
  ), [vaccines, searchTerm]);

  const getStockStatus = (vaccine) => {
    const stock = Number(vaccine.quantidade_estoque || 0);
    const minStock = 5;
    if (stock <= minStock) return { status: 'low', color: 'bg-red-100 text-red-800', label: 'Estoque Baixo' };
    if (stock <= minStock * 1.5) return { status: 'medium', color: 'bg-yellow-100 text-yellow-800', label: 'Estoque Médio' };
    return { status: 'good', color: 'bg-green-100 text-green-800', label: 'Estoque OK' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Estoque de Vacinas</h2>
          <p className="text-gray-600">Gerencie o estoque de vacinas e medicamentos</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAppForm((s) => !s)} variant="outline">
            <Syringe className="mr-2 h-4 w-4" />
            {showAppForm ? 'Fechar' : 'Registrar Aplicação'}
          </Button>
          <Button onClick={() => setShowForm((s) => !s)} className="bg-green-600 hover:bg-green-700">
            <Plus className="mr-2 h-4 w-4" />
            {showForm ? 'Fechar' : 'Nova Vacina'}
          </Button>
        </div>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nova Vacina</CardTitle>
          </CardHeader>
          <CardContent>
            <VaccineForm onCancel={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
          </CardContent>
        </Card>
      )}

      {showAppForm && (
        <Card>
          <CardHeader>
            <CardTitle>Registrar Aplicação de Vacina</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Syringe className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">Formulário de aplicação será implementado aqui</p>
              <Button onClick={() => setShowAppForm(false)} variant="outline" className="mt-4">
                Fechar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {(alerts.estoque_baixo.length > 0 || alerts.validade_proxima.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.estoque_baixo.length > 0 && (
            <Card className="border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-red-700">
                  <TrendingDown className="mr-2 h-5 w-5" />
                  Estoque Baixo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {alerts.estoque_baixo.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.nome}</span>
                      <Badge variant="destructive">{vaccine.quantidade_estoque} unidades</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {alerts.validade_proxima.length > 0 && (
            <Card className="border-yellow-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-yellow-700">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  Vencimento Próximo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {alerts.validade_proxima.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.nome}</span>
                      <Badge variant="outline" className="text-yellow-700">
                        {formatDate(vaccine.data_validade)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Tabs defaultValue="stock" className="space-y-4">
        <TabsList>
          <TabsTrigger value="stock">Estoque</TabsTrigger>
          <TabsTrigger value="applications">Aplicações</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-4">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar por nome, fabricante, tipo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading && (
              <>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={`sk-${i}`} className="animate-pulse">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-40 bg-gray-200 rounded" />
                        <div className="h-5 w-20 bg-gray-100 rounded" />
                      </div>
                      <div className="mt-2 h-3 w-24 bg-gray-100 rounded" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        {Array.from({ length: 4 }).map((__, j) => (
                          <div key={j} className="h-3 w-full bg-gray-100 rounded" />
                        ))}
                      </div>
                      <div className="h-3 w-32 bg-gray-100 rounded" />
                      <div className="flex gap-2">
                        <div className="h-8 w-24 bg-gray-100 rounded" />
                        <div className="h-8 w-24 bg-gray-100 rounded" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
            {filteredVaccines.map((vaccine) => {
              const stockStatus = getStockStatus(vaccine);
              return (
                <Card key={vaccine.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{vaccine.nome}</CardTitle>
                      <Badge className={stockStatus.color}>{stockStatus.label}</Badge>
                    </div>
                    <CardDescription>{vaccine.fabricante}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Estoque Atual</p>
                        <p className="font-semibold text-lg">{vaccine.quantidade_estoque} un.</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Tipo</p>
                        <p className="font-medium">{vaccine.tipo || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Lote</p>
                        <p className="font-medium">{vaccine.lote}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Preço Unit.</p>
                        <p className="font-medium">{vaccine.valor ? formatCurrency(vaccine.valor) : '-'}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Validade:</span>
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {vaccine.data_validade ? formatDate(vaccine.data_validade) : '-'}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="mr-1 h-3 w-3" />
                        Ver
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="mr-1 h-3 w-3" />
                        Editar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredVaccines.length === 0 && !loading && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma vacina encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'Tente ajustar os termos de busca.' : 'Comece adicionando uma nova vacina.'}
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Syringe className="mr-2 h-5 w-5" />
                Aplicações de Vacinas
              </CardTitle>
              <CardDescription>Registre e acompanhe as aplicações de vacinas</CardDescription>
            </CardHeader>
            <CardContent>
              {appsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={`sk-app-${i}`} className="h-8 w-full bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : apps.length === 0 ? (
                <div className="text-center py-8">
                  <Syringe className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma aplicação encontrada</h3>
                  <p className="mt-1 text-sm text-gray-500">Use o botão acima "Registrar Aplicação" para registrar uma nova aplicação.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vacina</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Veterinário</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qtd</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Local</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {apps.map((ap) => {
                        const vac = (vaccines || []).find((v) => String(v.id) === String(ap.vacina_id));
                        const vacLabel = vac ? vac.nome : `#${ap.vacina_id}`;
                        const animalLabel = ap.animal_nome ? `${ap.animal_nome} (#${ap.animal_id})` : `Animal #${ap.animal_id}`;
                        return (
                          <tr key={ap.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {ap.data_aplicacao ? formatDate(ap.data_aplicacao) : '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{animalLabel}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vacLabel}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ap.veterinario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ap.quantidade}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ap.local || '-'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Relatórios de Estoque
              </CardTitle>
              <CardDescription>Análises e relatórios do controle de vacinas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Relatórios em desenvolvimento</h3>
                <p className="mt-1 text-sm text-gray-500">Relatórios de estoque e movimentação serão implementados aqui.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VaccinesSection;