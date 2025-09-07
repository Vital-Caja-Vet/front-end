// Dados mockados para o sistema Vital Cajá Pet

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
      },
      {
        id: 2,
        date: '2024-02-20',
        type: 'Vacinação',
        veterinarian: 'Dra. Maria Santos',
        diagnosis: 'Vacinação anual',
        treatment: 'Vacina V10',
        notes: 'Aplicada vacina V10 sem intercorrências'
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
    medicalHistory: [
      {
        id: 3,
        date: '2024-01-10',
        type: 'Consulta',
        veterinarian: 'Dra. Maria Santos',
        diagnosis: 'Consulta de rotina',
        treatment: 'Exame clínico',
        notes: 'Animal saudável'
      }
    ],
    vaccines: [
      {
        id: 2,
        name: 'Tríplice Felina',
        date: '2024-01-10',
        nextDue: '2025-01-10',
        veterinarian: 'Dra. Maria Santos'
      }
    ],
    status: 'Ativo',
    registrationDate: '2024-01-01'
  },
  {
    id: 3,
    name: 'Thor',
    species: 'Cão',
    breed: 'Pastor Alemão',
    age: 5,
    weight: 35.0,
    color: 'Preto e Marrom',
    gender: 'Macho',
    microchip: '456789123456789',
    owner: {
      id: 3,
      name: 'Pedro Costa',
      phone: '(11) 77777-3333',
      email: 'pedro@email.com',
      address: 'Rua dos Pinheiros, 789 - São Paulo, SP'
    },
    medicalHistory: [
      {
        id: 4,
        date: '2024-03-01',
        type: 'Emergência',
        veterinarian: 'Dr. João Silva',
        diagnosis: 'Intoxicação alimentar',
        treatment: 'Soro e medicação',
        notes: 'Animal se recuperou bem após tratamento'
      }
    ],
    vaccines: [],
    status: 'Ativo',
    registrationDate: '2023-06-15'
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
  },
  {
    id: 3,
    animalId: 3,
    animal: 'Thor',
    owner: 'Pedro Costa',
    veterinarian: 'Dr. João Silva',
    date: '2024-09-06',
    time: '14:00',
    type: 'Emergência',
    status: 'Agendada',
    notes: 'Animal com sintomas de mal estar',
    duration: 45
  },
  {
    id: 4,
    animalId: 1,
    animal: 'Rex',
    owner: 'João Silva',
    veterinarian: 'Dra. Maria Santos',
    date: '2024-09-07',
    time: '15:30',
    type: 'Retorno',
    status: 'Agendada',
    notes: 'Retorno para avaliação pós-tratamento',
    duration: 20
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
  },
  {
    id: 3,
    name: 'Antirrábica',
    manufacturer: 'Virbac',
    batch: 'LOT345678',
    expirationDate: '2025-10-20',
    stock: 8,
    minStock: 15,
    unitPrice: 25.00,
    description: 'Vacina antirrábica para cães e gatos',
    species: 'Ambos'
  },
  {
    id: 4,
    name: 'V8',
    manufacturer: 'Zoetis',
    batch: 'LOT901234',
    expirationDate: '2025-11-30',
    stock: 30,
    minStock: 10,
    unitPrice: 42.00,
    description: 'Vacina óctupla para cães',
    species: 'Cão'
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
  },
  {
    id: 3,
    name: 'Dr. Carlos Oliveira',
    crv: '11111-SP',
    specialties: ['Ortopedia', 'Neurologia'],
    phone: '(11) 99999-0003',
    email: 'carlos.oliveira@vitalcaja.com'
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
  },
  {
    id: 3,
    name: 'Pedro Costa',
    phone: '(11) 77777-3333',
    email: 'pedro@email.com',
    address: 'Rua dos Pinheiros, 789 - São Paulo, SP',
    cpf: '456.789.123-45',
    registrationDate: '2023-06-15',
    animals: [3]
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

