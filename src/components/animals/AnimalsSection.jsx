import React, { useEffect, useState } from 'react';
import AnimalsList from './AnimalsList';
import AnimalDetail from './AnimalDetail';
import AnimalForm from './AnimalForm';
import ConsultaForm from './ConsultaForm';
import { ProntuarioService } from '@/services/msProntuario';

const AnimalsSection = () => {
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingConsulta, setAddingConsulta] = useState(false);

  const handleSelectAnimal = (animal) => {
    setSelectedAnimal(animal);
    setIsEditing(false);
  };

  const handleEditAnimal = (animal) => {
    setSelectedAnimal(animal);
    setIsEditing(true);
  };

  const handleAddAnimal = () => {
    setSelectedAnimal(null);
    setIsEditing(true);
  };

  const handleBack = () => {
    setSelectedAnimal(null);
    setIsEditing(false);
    setAddingConsulta(false);
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await ProntuarioService.listAnimais();
      setAnimals(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      alert('Falha ao carregar animais');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAddConsulta = (animal = null) => {
    const target = animal || selectedAnimal;
    if (!target) return;
    setSelectedAnimal(target);
    setAddingConsulta(true);
  };

  const handleDeleteAnimal = async (animal) => {
    try {
      const res = await ProntuarioService.deleteOrInactivateAnimal(animal.id);
      const msg = (res && (res.message || res.detail)) || 'Registro atualizado.';
      try { 
        alert(msg); 
      } catch (error) {
        console.error('Error displaying alert:', error);
      }
      const text = (msg || '').toLowerCase();
      if (text.includes('inativ')) {
        setAnimals((prev) => prev.map((a) => (a.id === animal.id ? { ...a, ativo: false } : a)));
        // Recarrega da API para refletir a nova lgica do backend
        await load();
      } else {
        setAnimals((prev) => prev.filter((a) => a.id !== animal.id));
        await load();
      }
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || 'Falha ao excluir/inativar o animal.';
      try { 
        alert(msg); 
      } catch (error) {
        console.error('Error displaying alert:', error);
      }
    }
  };

  if (selectedAnimal && !isEditing) {
    if (addingConsulta) {
      return (
        <ConsultaForm
          animal={selectedAnimal}
          onCancel={() => setAddingConsulta(false)}
          onSaved={() => { setAddingConsulta(false); load(); }}
        />
      );
    }
    return (
      <AnimalDetail
        animal={selectedAnimal}
        onBack={handleBack}
        onEdit={handleEditAnimal}
        onAddConsulta={handleAddConsulta}
      />
    );
  }

  if (isEditing) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">
          {selectedAnimal ? 'Editar Animal' : 'Novo Animal'}
        </h2>
        <AnimalForm
          animal={selectedAnimal}
          onCancel={handleBack}
          onSaved={() => { handleBack(); load(); }}
        />
      </div>
    );
  }

  return (
    <AnimalsList
      onSelectAnimal={handleSelectAnimal}
      onEditAnimal={handleEditAnimal}
      onAddAnimal={handleAddAnimal}
      onAddConsulta={handleAddConsulta}
      onDeleteAnimal={handleDeleteAnimal}
      animals={animals}
      loading={loading}
    />
  );
};

export default AnimalsSection;
