// iso aqui eu fiz so para testa la no inicio do desenvolvimento do projeto
export const mockAnimals = [
  {
    id: 1,
    name: 'Rex',
    species: 'Cão',
    breed: 'Golden Retriever',
    age: 3,
    weight: 28.5,
    color: 'Dourado',
    gender: 'Macho',
    microchip: '123456789012345',
    owner: {
      id: 1,
      name: 'João Silva',
      phone: '(11) 99999-1111',
      email: 'joao@email.com',
      address: 'Rua das Flores, 123 - São Paulo, SP'
    },
    medicalHistory: [
      {
        id: 1,
        date: '2024-01-15',
        type: 'Consulta',
        veterinarian: 'Dr. João Silva',
        diagnosis: 'Consulta de rotina',
        treatment: 'Vermifugação',
        notes: 'Animal saudável, sem alterações'
      }
    ],
    vaccines: [
      {
        id: 1,
        name: 'V10',
        date: '2024-02-20',
        nextDue: '2025-02-20',
        veterinarian: 'Dra. Maria Santos'
      }
    ],
    status: 'Ativo',
    registrationDate: '2023-12-01'
  },
  {
    id: 2,
    name: 'Mimi',
    species: 'Gato',
    breed: 'Persa',
    age: 2,
    weight: 4.2,
    color: 'Branco',
    gender: 'Fêmea',
    microchip: '987654321098765',
    owner: {
      id: 2,
      name: 'Maria Santos',
      phone: '(11) 88888-2222',
      email: 'maria@email.com',
      address: 'Av. Paulista, 456 - São Paulo, SP'
    },
    medicalHistory: [],
    vaccines: [],
    status: 'Ativo',
    registrationDate: '2024-01-01'
  }
];

export const mockAppointments = [
  {
    id: 1,
    animalId: 1,
    animal: 'Rex',
    owner: 'João Silva',
    veterinarian: 'Dr. João Silva',
    date: '2024-09-06',
    time: '09:00',
    type: 'Consulta de Rotina',
    status: 'Agendada',
    notes: 'Consulta de rotina anual',
    duration: 30
  },
  {
    id: 2,
    animalId: 2,
    animal: 'Mimi',
    owner: 'Maria Santos',
    veterinarian: 'Dra. Maria Santos',
    date: '2024-09-06',
    time: '10:30',
    type: 'Vacinação',
    status: 'Agendada',
    notes: 'Aplicação de vacina tríplice felina',
    duration: 15
  }
];

export const mockVaccines = [
  {
    id: 1,
    name: 'V10',
    manufacturer: 'Zoetis',
    batch: 'LOT123456',
    expirationDate: '2025-12-31',
    stock: 25,
    minStock: 10,
    unitPrice: 45.90,
    description: 'Vacina déctupla para cães',
    species: 'Cão'
  },
  {
    id: 2,
    name: 'Tríplice Felina',
    manufacturer: 'MSD',
    batch: 'LOT789012',
    expirationDate: '2025-08-15',
    stock: 15,
    minStock: 5,
    unitPrice: 38.50,
    description: 'Vacina tríplice para gatos',
    species: 'Gato'
  }
];

export const mockVeterinarians = [
  {
    id: 1,
    name: 'Dr. João Silva',
    crv: '12345-SP',
    specialties: ['Clínica Geral', 'Cirurgia'],
    phone: '(11) 99999-0001',
    email: 'joao.silva@vitalcaja.com'
  },
  {
    id: 2,
    name: 'Dra. Maria Santos',
    crv: '67890-SP',
    specialties: ['Dermatologia', 'Cardiologia'],
    phone: '(11) 99999-0002',
    email: 'maria.santos@vitalcaja.com'
  }
];

export const mockClients = [
  {
    id: 1,
    name: 'João Silva',
    phone: '(11) 99999-1111',
    email: 'joao@email.com',
    address: 'Rua das Flores, 123 - São Paulo, SP',
    cpf: '123.456.789-01',
    registrationDate: '2023-12-01',
    animals: [1]
  },
  {
    id: 2,
    name: 'Maria Santos',
    phone: '(11) 88888-2222',
    email: 'maria@email.com',
    address: 'Av. Paulista, 456 - São Paulo, SP',
    cpf: '987.654.321-09',
    registrationDate: '2024-01-01',
    animals: [2]
  }
];

export const appointmentTypes = [
  'Consulta de Rotina',
  'Emergência',
  'Vacinação',
  'Cirurgia',
  'Retorno',
  'Exame',
  'Castração'
];

export const appointmentStatuses = [
  'Agendada',
  'Confirmada',
  'Em Andamento',
  'Realizada',
  'Cancelada',
  'Não Compareceu'
];