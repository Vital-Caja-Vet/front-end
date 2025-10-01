import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Trash,
  PawPrint,
  Phone,
  Calendar,
  Weight,
  Stethoscope,
} from 'lucide-react';
import { formatAgePt } from '@/lib/formatters';
const normalizeAnimal = (a) => ({
  id: a.id,
  name: a.nome || a.name,
  species: a.especie || a.species || '-',
  breed: a.raca || a.breed || '-',
  age: a.idade ?? a.age ?? '-',
  weight: a.peso_atual ?? a.weight ?? '-',
  gender: a.sexo || a.gender || '-',
  color: a.cor || a.color || '-',
  status: a.ativo === false ? 'Inativo' : 'Ativo',
  owner: {
    name: a.nome_tutor || a?.owner?.name || '-',
    phone: a.telefone_tutor || a?.owner?.phone || '-',
  },
});

const AnimalsList = ({ onSelectAnimal, onAddAnimal, onEditAnimal, onDeleteAnimal, onAddConsulta, animals = [], loading = false }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const normalized = useMemo(() => (animals || []).map(normalizeAnimal), [animals]);
  const filteredAnimals = useMemo(() => normalized.filter((animal) => {
    const query = (searchTerm || '').toLowerCase();
    return (
      (animal.name || '').toLowerCase().includes(query) ||
      (animal?.owner?.name || '').toLowerCase().includes(query) ||
      (animal.species || '').toLowerCase().includes(query) ||
      (animal.breed || '').toLowerCase().includes(query)
    );
  }), [normalized, searchTerm]);

  const getSpeciesIcon = () => {
    return <PawPrint className="h-4 w-4" />;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Ativo':
        return 'bg-green-100 text-green-800';
      case 'Inativo':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Prontuários de Animais</h2>
          <p className="text-gray-600">Gerencie os prontuários médicos dos animais</p>
        </div>
        <Button onClick={onAddAnimal} className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Novo Animal
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar por nome, tutor, espécie..."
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
                  <div className="mt-2 h-3 w-32 bg-gray-100 rounded" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((__, j) => (
                      <div key={j} className="h-3 w-full bg-gray-100 rounded" />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="h-8 w-24 bg-gray-100 rounded" />
                    <div className="h-8 w-24 bg-gray-100 rounded" />
                    <div className="h-8 w-24 bg-gray-100 rounded" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
        {filteredAnimals.map((animal) => (
          <Card key={animal.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getSpeciesIcon(animal.species)}
                  <CardTitle className="text-lg">{animal.name}</CardTitle>
                </div>
                <Badge className={getStatusColor(animal.status)}>
                  {animal.status}
                </Badge>
              </div>
              <CardDescription>
                {animal.breed} · {animal.species}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <Phone className="mr-2 h-3 w-3" />
                  <span className="font-medium">Tutor:</span>
                  <span className="ml-1">{animal.owner.name}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="mr-2 h-3 w-3" />
                  <span className="font-medium">Idade:</span>
                  <span className="ml-1">{formatAgePt(animal.age)}</span>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const raw = (animals || []).find((a) => a.id === animal.id) || animal;
                    onSelectAnimal(raw);
                  }}
                  className="flex-1"
                >
                  <Eye className="mr-1 h-3 w-3" />
                  Ver
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const raw = (animals || []).find((a) => a.id === animal.id) || animal;
                    onEditAnimal(raw);
                  }}
                  className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={animal.status === 'Inativo'}
                >
                  <Edit className="mr-1 h-3 w-3" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const raw = (animals || []).find((a) => a.id === animal.id) || animal;
                    if (typeof onAddConsulta === 'function') onAddConsulta(raw);
                  }}
                  className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={animal.status === 'Inativo'}
                >
                  <Stethoscope className="mr-1 h-3 w-3" />
                  Consulta
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!window.confirm('Tem certeza que deseja excluir/inativar este animal?')) return;
                    const raw = (animals || []).find((a) => a.id === animal.id) || animal;
                    if (typeof onDeleteAnimal === 'function') onDeleteAnimal(raw);
                  }}
                  className="flex-1 text-red-600 border-red-300 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  disabled={animal.status === 'Inativo'}
                >
                  <Trash className="mr-1 h-3 w-3" />
                  Excluir
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAnimals.length === 0 && (
        <div className="text-center py-12">
          <PawPrint className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum animal encontrado</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Tente ajustar os termos de busca.' : 'Comece adicionando um novo animal.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <Button onClick={onAddAnimal} className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Animal
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AnimalsList;


