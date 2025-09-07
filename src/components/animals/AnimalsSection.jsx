import React, { useState } from 'react';
import AnimalsList from './AnimalsList';
import AnimalDetail from './AnimalDetail';

const AnimalsSection = () => {
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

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
  };

  if (selectedAnimal && !isEditing) {
    return (
      <AnimalDetail
        animal={selectedAnimal}
        onBack={handleBack}
        onEdit={handleEditAnimal}
      />
    );
  }

  if (isEditing) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">
          {selectedAnimal ? 'Editar Animal' : 'Novo Animal'}
        </h2>
        <p className="text-gray-600">Formulário em desenvolvimento...</p>
        <button 
          onClick={handleBack}
          className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Voltar
        </button>
      </div>
    );
  }

  return (
    <AnimalsList
      onSelectAnimal={handleSelectAnimal}
      onEditAnimal={handleEditAnimal}
      onAddAnimal={handleAddAnimal}
    />
  );
};

export default AnimalsSection;

