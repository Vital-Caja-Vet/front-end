import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VeterinariansManager from './users/VeterinariansManager';

const SettingsSection = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Configurações</h2>
        <p className="text-gray-600">Personalize preferências do sistema e gerencie usuários autorizados.</p>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Usuários</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Usuários do Sistema</h3>
            <p className="text-gray-600">Controle de perfis responsáveis por atendimentos clínicos.</p>
          </div>

          <Tabs defaultValue="veterinarians" className="space-y-4">
            <TabsList>
              <TabsTrigger value="veterinarians">Veterinários</TabsTrigger>
            </TabsList>
            <TabsContent value="veterinarians">
              <VeterinariansManager />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsSection;


