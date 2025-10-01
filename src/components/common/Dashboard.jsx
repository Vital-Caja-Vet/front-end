import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PawPrint,
  Calendar as CalendarIcon,
  Syringe,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ProntuarioService } from '@/services/msProntuario';
import { AgendamentoService } from '@/services/msAgendamento';
import { VacinasService } from '@/services/msVacinas';

const Dashboard = () => {
  const { user } = useAuth();

  const [animalsCount, setAnimalsCount] = useState(0);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [vaccinesAppliedMonth, setVaccinesAppliedMonth] = useState(0);
  const [vacAlerts, setVacAlerts] = useState({ estoque_baixo: [], validade_proxima: [] });
  const [loading, setLoading] = useState(false);

  const formatDate = (dateString) => {
    try { return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR }); } catch { return '-'; }
  };
  const formatTime = (dateString) => {
    try {
      const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      return format(d, 'HH:mm', { locale: ptBR });
    } catch { return '--:--'; }
  };

  const unidadeLabel = (qtd) => {
    const n = Number(qtd);
    const label = n === 1 ? 'unidade' : 'unidades';
    return `${n} ${label}`;
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const monthStart = new Date();
        monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0, 23, 59, 59, 999);

        const [animals, consultasHoje, dash, aplicacoesMes] = await Promise.all([
          ProntuarioService.listAnimais().catch(() => []),
          AgendamentoService.hoje().catch(() => []),
          VacinasService.dashboard().catch(() => ({ data: { estoque_baixo: [], validade_proxima: [] } })),
          VacinasService.listarAplicacoes({
            data_inicio: monthStart.toISOString().slice(0, 10),
            data_fim: monthEnd.toISOString().slice(0, 10)
          }).catch(() => ({ data: [] })),
        ]);

        const animalList = Array.isArray(animals) ? animals : (animals?.data || []);
        setAnimalsCount(animalList.length);
        

        const todayList = Array.isArray(consultasHoje) ? consultasHoje : (consultasHoje?.data || []);
        const animalMap = animalList.reduce((acc, it) => { acc[it.id] = it; return acc; }, {});
        const mappedToday = todayList
          .filter((c) => c && c.dataHora && isSameDay(parseISO(c.dataHora), new Date()))
          .map((c) => {
            const a = animalMap[c.animalId] || {};
            return {
              id: c.id,
              time: formatTime(c.dataHora),
              animalName: a.nome || a.name || `Animal #${c.animalId}`,
              ownerName: a.nome_tutor || a?.owner?.name || '-',
              type: c.tipo || 'ROTINA',
              status: c.status || 'AGENDADA',
            };
          })
          .sort((x, y) => (x.time < y.time ? -1 : 1))
          .slice(0, 6);
        setTodayAppointments(mappedToday);

        const d = dash?.data || dash || {};
        setVacAlerts({
          estoque_baixo: Array.isArray(d.estoque_baixo) ? d.estoque_baixo : [],
          validade_proxima: Array.isArray(d.validade_proxima) ? d.validade_proxima : [],
        });

        const aplList = Array.isArray(aplicacoesMes?.data) ? aplicacoesMes.data : (Array.isArray(aplicacoesMes) ? aplicacoesMes : []);
        setVaccinesAppliedMonth(aplList.length);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = useMemo(() => ([
    {
      title: 'Animais Cadastrados',
      value: String(animalsCount),
      change: '',
      icon: PawPrint,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Consultas Hoje',
      value: String(todayAppointments.length),
      change: '',
      icon: CalendarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Vacinas Aplicadas (mês)',
      value: String(vaccinesAppliedMonth),
      change: '',
      icon: Syringe,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    
  ]), [animalsCount, todayAppointments.length, vaccinesAppliedMonth]);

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

    if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-80 bg-gray-100 rounded mt-2 animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                  <div className="h-6 w-20 bg-gray-300 rounded animate-pulse" />
                  <div className="h-3 w-28 bg-gray-100 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-5 w-56 bg-gray-200 rounded animate-pulse" />
                <div className="h-3 w-72 bg-gray-100 rounded mt-2 animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((__, j) => (
                    <div key={j} className="h-4 w-full bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          Bem-vindo, {user?.name}!
        </h2>
        <p className="text-gray-600 mt-1">
          Resumo das atividades com dados reais
        </p>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      {stat.change || ''}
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
            {loading && (
              <div className="text-center py-8 text-gray-500">Carregando...</div>
            )}
            {!loading && todayAppointments.length === 0 && (
              <div className="text-center py-8 text-gray-500">Nenhuma consulta encontrada para hoje.</div>
            )}
            {!loading && todayAppointments.length > 0 && (
              <div className="space-y-4">
                {todayAppointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(appointment.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {appointment.animalName}
                        </p>
                        <p className="text-sm text-gray-600">
                          {appointment.type === 'EMERGENCIA' ? 'Emergência' : 'Rotina'}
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
            )}
          </CardContent>
        </Card>

        {/* Alertas e Notificações */}
        <Card>
          <CardHeader>
            <CardTitle>Alertas e Notificações</CardTitle>
            <CardDescription>
              Estoque e validade de vacinas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium text-gray-900">Estoque baixo</span>
                </div>
                {loading ? (
                  <p className="text-sm text-gray-500">Carregando...</p>
                ) : vacAlerts.estoque_baixo.length === 0 ? (
                  <p className="text-sm text-gray-500">Nenhum item no limite.</p>
                ) : (
                  <ul className="text-sm text-gray-800 list-disc pl-5 space-y-1">
                    {vacAlerts.estoque_baixo.slice(0, 5).map((v) => (
                      <li key={v.id}>{v.nome} — {unidadeLabel(v.quantidade_estoque)}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-orange-600" />
                  <span className="font-medium text-gray-900">Validade próxima</span>
                </div>
                {loading ? (
                  <p className="text-sm text-gray-500">Carregando...</p>
                ) : vacAlerts.validade_proxima.length === 0 ? (
                  <p className="text-sm text-gray-500">Nenhuma vacina perto de vencer.</p>
                ) : (
                  <ul className="text-sm text-gray-800 list-disc pl-5 space-y-1">
                    {vacAlerts.validade_proxima.slice(0, 5).map((v) => (
                      <li key={v.id}>{v.nome} — vence em {formatDate(v.data_validade)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
