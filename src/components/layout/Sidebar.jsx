import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Heart, 
  Calendar, 
  Syringe, 
  Users, 
  FileText, 
  Settings, 
  LogOut,
  PawPrint
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, roles: ['admin', 'veterinario', 'atendente'] },
    { id: 'animals', label: 'Prontuários', icon: PawPrint, roles: ['admin', 'veterinario', 'atendente'] },
    { id: 'appointments', label: 'Consultas', icon: Calendar, roles: ['admin', 'veterinario', 'atendente'] },
    { id: 'vaccines', label: 'Vacinas', icon: Syringe, roles: ['admin', 'veterinario'] },
    { id: 'clients', label: 'Clientes', icon: Users, roles: ['admin', 'atendente'] },
    { id: 'reports', label: 'Relatórios', icon: FileText, roles: ['admin'] },
    { id: 'settings', label: 'Configurações', icon: Settings, roles: ['admin'] }
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user?.role)
  );

  return (
    <div className="w-64 bg-white shadow-lg h-full flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center space-x-3">
          <Heart className="h-8 w-8 text-green-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Vital Cajá Pet</h1>
            <p className="text-sm text-gray-600">Sistema Veterinário</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-1">Bem-vindo,</p>
          <p className="font-semibold text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          {user?.crv && (
            <p className="text-xs text-gray-500">CRV: {user.crv}</p>
          )}
        </div>

        <nav className="space-y-2">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "default" : "ghost"}
                className={`w-full justify-start ${
                  activeTab === item.id 
                    ? 'bg-green-600 text-white hover:bg-green-700' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon className="mr-3 h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={logout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;

