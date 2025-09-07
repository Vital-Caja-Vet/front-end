import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './components/common/Dashboard';
import AnimalsSection from './components/animals/AnimalsSection';
import AppointmentsSection from './components/appointments/AppointmentsSection';
import VaccinesSection from './components/vaccines/VaccinesSection';
import './App.css';

// Componentes temporários para as outras seções
const ClientsSection = () => (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-4">Gestão de Clientes</h2>
    <p className="text-gray-600">Seção em desenvolvimento...</p>
  </div>
);

const ReportsSection = () => (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-4">Relatórios</h2>
    <p className="text-gray-600">Seção em desenvolvimento...</p>
  </div>
);

const SettingsSection = () => (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-4">Configurações</h2>
    <p className="text-gray-600">Seção em desenvolvimento...</p>
  </div>
);

const MainApp = () => {
  const { isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return <Login />;
  }

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'animals': return 'Prontuários de Animais';
      case 'appointments': return 'Agendamento de Consultas';
      case 'vaccines': return 'Controle de Vacinas';
      case 'clients': return 'Gestão de Clientes';
      case 'reports': return 'Relatórios';
      case 'settings': return 'Configurações';
      default: return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'animals': return <AnimalsSection />;
      case 'appointments': return <AppointmentsSection />;
      case 'vaccines': return <VaccinesSection />;
      case 'clients': return <ClientsSection />;
      case 'reports': return <ReportsSection />;
      case 'settings': return <SettingsSection />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                      fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 
                      transition-transform duration-300 ease-in-out`}>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title={getPageTitle()} 
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)} 
        />
        
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <ProtectedRoute>
            {renderContent()}
          </ProtectedRoute>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;

