import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Bell, Search, Menu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import ProfileDialog from '../profile/ProfileDialog';

const Header = ({ title, onMenuToggle }) => {
  const { user, logout } = useAuth();
  const [openProfile, setOpenProfile] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuToggle}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar..."
              className="w-64"
            />
          </div>
          
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full text-xs"></span>
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center space-x-2 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/30">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {user?.name?.charAt(0)}
                  </span>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate max-w-[160px]">{user?.email}</p>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2" align="end">
              <div className="flex flex-col">
                <button
                  className="text-sm px-3 py-2 text-left rounded hover:bg-gray-50"
                  onClick={() => setOpenProfile(true)}
                >
                  Editar perfil
                </button>
                <button
                  className="text-sm px-3 py-2 text-left rounded text-red-600 hover:bg-red-50"
                  onClick={logout}
                >
                  Sair
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <ProfileDialog open={openProfile} onOpenChange={setOpenProfile} />
    </header>
  );
};

export default Header;
