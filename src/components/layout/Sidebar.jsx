import React, { useState } from 'react';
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
  PawPrint,
} from 'lucide-react';

const BRAND_LOGO_SRC = '/branding/logo.png';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const [hasBrandLogo, setHasBrandLogo] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'animals', label: 'Prontuários de Animais', icon: PawPrint },
    { id: 'appointments', label: 'Agendar Consultas', icon: Calendar },
    { id: 'vaccines', label: 'Estoque de Vacinas', icon: Syringe },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white shadow-lg h-full flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center space-x-3">
          {hasBrandLogo ? (
            <img
              src={BRAND_LOGO_SRC}
              alt="Vital Caja Vet"
              className="h-10 w-10 object-contain drop-shadow-sm"
              onError={() => setHasBrandLogo(false)}
            />
          ) : (
            <Heart className="h-8 w-8 text-green-600" />
          )}
          <div>
            <h1 className="text-xl font-bold text-gray-900">Vital Caja Vet</h1>
            <p className="text-sm text-gray-600">Sistema Veterinário</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-1">Bem-vindo(a),</p>
          <p className="font-semibold text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          {user?.crv && (
            <p className="text-xs text-gray-500">CRV: {user.crv}</p>
          )}
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? 'default' : 'ghost'}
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
    </div>
  );
};

export default Sidebar;



