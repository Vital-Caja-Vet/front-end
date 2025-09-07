import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  PawPrint, 
  Calendar, 
  Syringe, 
  Users, 
  TrendingUp, 
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    {
      title: 'Animais Cadastrados',
      value: '1,234',
      change: '+12%',
      icon: PawPrint,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Consultas Hoje',
      value: '28',
      change: '+5%',
      icon: Calendar,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Vacinas Aplicadas',
      value: '156',
      change: '+8%',
      icon: Syringe,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Clientes Ativos',
      value: '892',
      change: '+3%',
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const recentAppointments = [
    {
      id: 1,
      pet: 'Rex',
      owner: 'João Silva',
      time: '09:00',
      type: 'Consulta de Rotina',
      status: 'confirmed'
    },
    {
      id: 2,
      pet: 'Mimi',
      owner: 'Maria Santos',
      time: '10:30',
      type: 'Vacinação',
      status: 'confirmed'
    },
    {
      id: 3,
      pet: 'Thor',
      owner: 'Pedro Costa',
      time: '14:00',
      type: 'Emergência',
      status: 'urgent'
    },
    {
      id: 4,
      pet: 'Luna',
      owner: 'Ana Oliveira',
      time: '15:30',
      type: 'Retorno',
      status: 'confirmed'
    }
  ];

  const alerts = [
    {
      id: 1,
      type: 'warning',
      message: 'Estoque baixo: Vacina V10 (5 unidades restantes)',
      time: '2 horas atrás'
    },
    {
      id: 2,
      type: 'info',
      message: 'Lembrete: Consulta de Rex às 16:00',
      time: '30 min atrás'
    },
    {
      id: 3,
      type: 'success',
      message: 'Backup do sistema realizado com sucesso',
      time: '1 hora atrás'
    }
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'urgent':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          Bem-vindo, {user?.name}!
        </h2>
        <p className="text-gray-600 mt-1">
          Aqui está um resumo das atividades de hoje
        </p>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {stat.change} este mês
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Consultas do Dia */}
        <Card>
          <CardHeader>
            <CardTitle>Consultas de Hoje</CardTitle>
            <CardDescription>
              Próximas consultas agendadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(appointment.status)}
                    <div>
                      <p className="font-medium text-gray-900">
                        {appointment.pet} - {appointment.owner}
                      </p>
                      <p className="text-sm text-gray-600">
                        {appointment.type}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {appointment.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alertas e Notificações */}
        <Card>
          <CardHeader>
            <CardTitle>Alertas e Notificações</CardTitle>
            <CardDescription>
              Informações importantes do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  {getAlertIcon(alert.type)}
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      {alert.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {alert.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

