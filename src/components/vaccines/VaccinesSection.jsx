import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Syringe, 
  Package, 
  AlertTriangle, 
  Plus, 
  Search, 
  Eye, 
  Edit,
  TrendingDown,
  Calendar,
  DollarSign
} from 'lucide-react';
import { mockVaccines } from '../../data/mockData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const VaccinesSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vaccines] = useState(mockVaccines);

  const filteredVaccines = vaccines.filter(vaccine =>
    vaccine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vaccine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vaccine.species.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockVaccines = vaccines.filter(vaccine => vaccine.stock <= vaccine.minStock);
  const expiringSoonVaccines = vaccines.filter(vaccine => {
    const expirationDate = new Date(vaccine.expirationDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expirationDate <= thirtyDaysFromNow;
  });

  const getStockStatus = (vaccine) => {
    if (vaccine.stock <= vaccine.minStock) {
      return { status: 'low', color: 'bg-red-100 text-red-800', label: 'Estoque Baixo' };
    } else if (vaccine.stock <= vaccine.minStock * 1.5) {
      return { status: 'medium', color: 'bg-yellow-100 text-yellow-800', label: 'Estoque Médio' };
    } else {
      return { status: 'good', color: 'bg-green-100 text-green-800', label: 'Estoque OK' };
    }
  };

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Controle de Vacinas</h2>
          <p className="text-gray-600">Gerencie o estoque de vacinas e medicamentos</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Nova Vacina
        </Button>
      </div>

      {/* Alertas */}
      {(lowStockVaccines.length > 0 || expiringSoonVaccines.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lowStockVaccines.length > 0 && (
            <Card className="border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-red-700">
                  <TrendingDown className="mr-2 h-5 w-5" />
                  Estoque Baixo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {lowStockVaccines.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.name}</span>
                      <Badge variant="destructive">{vaccine.stock} unidades</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {expiringSoonVaccines.length > 0 && (
            <Card className="border-yellow-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-yellow-700">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  Vencimento Próximo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {expiringSoonVaccines.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.name}</span>
                      <Badge variant="outline" className="text-yellow-700">
                        {formatDate(vaccine.expirationDate)}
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

        <div className="flex items-center space-x-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar vacinas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <TabsContent value="stock" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVaccines.map((vaccine) => {
              const stockStatus = getStockStatus(vaccine);
              return (
                <Card key={vaccine.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{vaccine.name}</CardTitle>
                      <Badge className={stockStatus.color}>
                        {stockStatus.label}
                      </Badge>
                    </div>
                    <CardDescription>
                      {vaccine.manufacturer} • {vaccine.species}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Estoque Atual</p>
                        <p className="font-semibold text-lg">{vaccine.stock} un.</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Estoque Mínimo</p>
                        <p className="font-semibold text-lg">{vaccine.minStock} un.</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Lote</p>
                        <p className="font-medium">{vaccine.batch}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Preço Unit.</p>
                        <p className="font-medium">{formatCurrency(vaccine.unitPrice)}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Validade:</span>
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {formatDate(vaccine.expirationDate)}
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

          {filteredVaccines.length === 0 && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma vacina encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'Tente ajustar os termos de busca.' : 'Comece adicionando uma nova vacina.'}
              </p>
              {!searchTerm && (
                <div className="mt-6">
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Vacina
                  </Button>
                </div>
              )}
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
              <CardDescription>
                Registre e acompanhe as aplicações de vacinas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Syringe className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Módulo em desenvolvimento</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Funcionalidade de aplicação de vacinas será implementada aqui.
                </p>
              </div>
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
              <CardDescription>
                Análises e relatórios do controle de vacinas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Relatórios em desenvolvimento</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Relatórios de estoque e movimentação serão implementados aqui.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VaccinesSection;

