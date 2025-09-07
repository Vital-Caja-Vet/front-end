import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Edit, 
  PawPrint, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Calendar,
  Weight,
  Palette,
  Hash,
  FileText,
  Syringe
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AnimalDetail = ({ animal, onBack, onEdit }) => {
  if (!animal) return null;

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{animal.name}</h2>
            <p className="text-gray-600">{animal.breed} • {animal.species}</p>
          </div>
        </div>
        <Button onClick={() => onEdit(animal)} className="bg-green-600 hover:bg-green-700">
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </Button>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informações Gerais</TabsTrigger>
          <TabsTrigger value="history">Histórico Médico</TabsTrigger>
          <TabsTrigger value="vaccines">Vacinas</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informações do Animal */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PawPrint className="mr-2 h-5 w-5" />
                  Dados do Animal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nome</label>
                    <p className="text-gray-900">{animal.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Espécie</label>
                    <p className="text-gray-900">{animal.species}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Raça</label>
                    <p className="text-gray-900">{animal.breed}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Sexo</label>
                    <p className="text-gray-900">{animal.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Idade</label>
                    <p className="text-gray-900 flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {animal.age} anos
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Peso</label>
                    <p className="text-gray-900 flex items-center">
                      <Weight className="mr-1 h-3 w-3" />
                      {animal.weight} kg
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Cor</label>
                    <p className="text-gray-900 flex items-center">
                      <Palette className="mr-1 h-3 w-3" />
                      {animal.color}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Microchip</label>
                    <p className="text-gray-900 flex items-center">
                      <Hash className="mr-1 h-3 w-3" />
                      {animal.microchip}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge className={animal.status === 'Ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                      {animal.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Data de Cadastro</label>
                  <p className="text-gray-900">{formatDate(animal.registrationDate)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Informações do Tutor */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  Dados do Tutor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nome</label>
                  <p className="text-gray-900">{animal.owner.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Telefone</label>
                  <p className="text-gray-900 flex items-center">
                    <Phone className="mr-1 h-3 w-3" />
                    {animal.owner.phone}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900 flex items-center">
                    <Mail className="mr-1 h-3 w-3" />
                    {animal.owner.email}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Endereço</label>
                  <p className="text-gray-900 flex items-start">
                    <MapPin className="mr-1 h-3 w-3 mt-1 flex-shrink-0" />
                    {animal.owner.address}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Histórico Médico
              </CardTitle>
              <CardDescription>
                Registro completo de consultas e procedimentos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {animal.medicalHistory && animal.medicalHistory.length > 0 ? (
                <div className="space-y-4">
                  {animal.medicalHistory.map((record) => (
                    <div key={record.id} className="border-l-4 border-green-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{record.type}</h4>
                        <span className="text-sm text-gray-500">{formatDate(record.date)}</span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-medium">Veterinário:</span> {record.veterinarian}</p>
                        <p><span className="font-medium">Diagnóstico:</span> {record.diagnosis}</p>
                        <p><span className="font-medium">Tratamento:</span> {record.treatment}</p>
                        {record.notes && (
                          <p><span className="font-medium">Observações:</span> {record.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Nenhum registro médico encontrado.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vaccines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Syringe className="mr-2 h-5 w-5" />
                Carteira de Vacinação
              </CardTitle>
              <CardDescription>
                Histórico de vacinas aplicadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              {animal.vaccines && animal.vaccines.length > 0 ? (
                <div className="space-y-4">
                  {animal.vaccines.map((vaccine) => (
                    <div key={vaccine.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{vaccine.name}</h4>
                        <Badge variant="outline">
                          Aplicada em {formatDate(vaccine.date)}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium">Veterinário:</span> {vaccine.veterinarian}</p>
                        <p><span className="font-medium">Próxima dose:</span> {formatDate(vaccine.nextDue)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Nenhuma vacina registrada.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnimalDetail;

