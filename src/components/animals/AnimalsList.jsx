import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  PawPrint,
  Phone,
  Calendar,
  Weight
} from 'lucide-react';
import { mockAnimals } from '../../data/mockData';

const AnimalsList = ({ onSelectAnimal, onAddAnimal, onEditAnimal }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [animals] = useState(mockAnimals);

  const filteredAnimals = animals.filter(animal =>
    animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    animal.owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    animal.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
    animal.breed.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSpeciesIcon = (species) => {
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
                {animal.breed} • {animal.species}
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
                  <span className="ml-1">{animal.age} anos</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Weight className="mr-2 h-3 w-3" />
                  <span className="font-medium">Peso:</span>
                  <span className="ml-1">{animal.weight} kg</span>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectAnimal(animal)}
                  className="flex-1"
                >
                  <Eye className="mr-1 h-3 w-3" />
                  Ver
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEditAnimal(animal)}
                  className="flex-1"
                >
                  <Edit className="mr-1 h-3 w-3" />
                  Editar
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

