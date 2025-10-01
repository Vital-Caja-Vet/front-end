import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Plus,
  Search,
  Eye,
  Edit,
  X,
  Trash,
  PawPrint,
  User,
  Stethoscope,
  Syringe,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { AgendamentoService } from '@/services/msAgendamento';
import { ProntuarioService } from '@/services/msProntuario';
import AppointmentForm from './AppointmentForm';
import VaccineApplicationForm from '@/components/vaccines/VaccineApplicationForm';

const statusBadge = (status) => {
  switch (status) {
    case 'AGENDADA':
      return 'bg-blue-100 text-blue-800';
    case 'REALIZADA':
      return 'bg-gray-100 text-gray-800';
    case 'CANCELADA':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const typeBadge = (tipo) => (tipo === 'EMERGENCIA' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800');

const mapAppointment = (raw, animals, vets) => {
  const animal = animals?.[raw.animalId] || {};
  const vet = vets?.[raw.veterinarioId] || {};
  const date = raw.dataHora ? parseISO(raw.dataHora) : null;

  return {
    id: raw.id,
    raw,
    date,
    dataHora: raw.dataHora,
    timeLabel: date ? format(date, 'HH:mm') : '-',
    dateLabel: date ? format(date, 'dd/MM/yyyy') : '-',
    status: raw.status || 'AGENDADA',
    tipo: raw.tipo || 'ROTINA',
    animalId: raw.animalId,
    animalName: animal.nome || animal.name || `Animal #${raw.animalId}`,
    tutorName: animal.nome_tutor || animal?.owner?.name || '-',
    veterinarianId: raw.veterinarioId,
    veterinarianName: vet.nome || `Veterinário #${raw.veterinarioId}`,
  };
};

const buildFormData = (appointment) => ({
  id: appointment.id,
  animalId: appointment.animalId,
  animalNomeTutor: `${appointment.animalName}${appointment.tutorName ? ` - ${appointment.tutorName}` : ''}`,
  veterinarioId: appointment.veterinarianId,
  veterinarioNome: appointment.veterinarianName,
  dataHora: appointment.dataHora,
  tipo: appointment.tipo,
});

const AppointmentsSection = () => {
  const [appointments, setAppointments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyFor, setApplyFor] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [consultas, animais, veterinarios] = await Promise.all([
        AgendamentoService.listarTodas(),
        ProntuarioService.listAnimais(),
        AgendamentoService.veterinarios(),
      ]);

      const animalMap = Array.isArray(animais)
        ? animais.reduce((acc, item) => {
            acc[item.id] = item;
            return acc;
          }, {})
        : {};
      const vetMap = Array.isArray(veterinarios)
        ? veterinarios.reduce((acc, item) => {
            acc[item.id] = item;
            return acc;
          }, {})
        : {};

      const mapped = Array.isArray(consultas)
        ? consultas.map((c) => mapAppointment(c, animalMap, vetMap))
        : [];

      setAppointments(mapped);
    } catch (error) {
      console.error(error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredAppointments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return appointments;
    return appointments.filter((appointment) => {
      const searchBlob = [
        appointment.animalName,
        appointment.tutorName,
        appointment.veterinarianName,
        appointment.tipo,
        appointment.status,
      ]
        .join(' ')
        .toLowerCase();
      return searchBlob.includes(term);
    });
  }, [appointments, searchTerm]);

  const openCreateForm = () => {
    setFormData(null);
    setFormOpen(true);
  };

  const openEditForm = (appointment) => {
    setFormData(buildFormData(appointment));
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setFormData(null);
  };


  const handleSaved = async () => {
    closeForm();
    await load();
  };

  const handleCancelAppointment = async (appointment) => {
    if (!appointment?.id) return;
    const confirmed = window.confirm('Excluir esta consulta?');
    if (!confirmed) return;
    try {
      await AgendamentoService.cancelar(appointment.id);
      await load();
    } catch (error) {
      alert(error?.response?.data?.message || error?.message || 'Nao foi possivel excluir a consulta');
    }
  };

  const appointmentsCountLabel = loading
    ? 'Carregando...'
    : `${filteredAppointments.length} consulta(s)`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Agendamento de Consultas</h2>
          <p className="text-gray-600">Visualize e gerencie todas as consultas.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar por animal, tutor ou veterinario"
              className="pl-9"
            />
          </div>
          <Button onClick={openCreateForm} className="bg-green-600 hover:bg-green-700">
            <Plus className="mr-2 h-4 w-4" /> Nova consulta
          </Button>
        </div>
      </div>

      {formOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{formData ? 'Editar consulta' : 'Nova consulta'}</CardTitle>
            <CardDescription>
              {formData ? 'Atualize os dados da consulta selecionada.' : 'Preencha os dados para registrar uma nova consulta.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AppointmentForm onCancel={closeForm} onSaved={handleSaved} initialData={formData} />
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
        

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Lista de Consultas
            </CardTitle>
            <CardDescription>{appointmentsCountLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`sk-${i}`} className="h-8 w-full bg-gray-100 rounded animate-pulse" />
                ))}
              </div>
            )}

            {!loading && filteredAppointments.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                Nenhuma consulta encontrada.
              </div>
            )}

            {!loading && filteredAppointments.length > 0 && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Horario</TableHead>
                      <TableHead>Animal</TableHead>
                      <TableHead>Tutor</TableHead>
                      <TableHead>Veterinário</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell className="font-medium text-gray-900">{appointment.dateLabel} {appointment.timeLabel}</TableCell>
                        <TableCell>{appointment.animalName}</TableCell>
                        <TableCell>{appointment.tutorName || '-'}</TableCell>
                        <TableCell>{appointment.veterinarianName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={typeBadge(appointment.tipo)}>
                            {appointment.tipo === 'EMERGENCIA' ? 'Emergência' : 'Rotina'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusBadge(appointment.status)}>
                            {appointment.status.charAt(0) + appointment.status.slice(1).toLowerCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setViewing(appointment)}>
                              <Eye className="h-3 w-3 mr-1" /> Ver
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => openEditForm(appointment)}>
                              <Edit className="h-3 w-3 mr-1" /> Editar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelAppointment(appointment)}
                              className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                              <Trash className="h-3 w-3 mr-1" /> Excluir
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent>
          {viewing && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Detalhes da consulta</DialogTitle>
                <DialogDescription>
                  {viewing.date ? format(viewing.date, "dd/MM/yyyy 'às' HH:mm") : '-'}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 text-sm text-gray-700">
                <div>
                  <p className="text-xs uppercase text-gray-500">Animal</p>
                  <p className="font-medium">{viewing.animalName}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500">Tutor</p>
                  <p className="font-medium">{viewing.tutorName || '-'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500">Veterinário</p>
                  <p className="font-medium">{viewing.veterinarianName}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={statusBadge(viewing.status)}>
                    {viewing.status.charAt(0) + viewing.status.slice(1).toLowerCase()}
                  </Badge>
                  <Badge variant="outline" className={typeBadge(viewing.tipo)}>
                    {viewing.tipo === 'EMERGENCIA' ? 'Emergência' : 'Rotina'}
                  </Badge>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setViewing(null)}>
                  <X className="h-4 w-4 mr-1" /> Fechar
                </Button>
                {/* Aplicar Vacina removido desta aba por regra de negócio */}
                <Button variant="outline" onClick={() => {
                  setViewing(null);
                  openEditForm(viewing);
                }}>
                  <Edit className="h-4 w-4 mr-1" /> Editar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de aplicaçAo de vacina a partir do agendamento */}
      <Dialog open={applyOpen} onOpenChange={(open) => { setApplyOpen(open); if (!open) setApplyFor(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aplicar vacina</DialogTitle>
            <DialogDescription>
              Registre uma aplicaçAo para {applyFor?.animalName} (#{applyFor?.animalId}).
            </DialogDescription>
          </DialogHeader>
          <VaccineApplicationForm
            initialAnimalId={applyFor?.animalId}
            initialVeterinario={applyFor?.veterinarianName}
            onCancel={() => { setApplyOpen(false); setApplyFor(null); }}
            onSaved={() => { setApplyOpen(false); setApplyFor(null); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentsSection;
