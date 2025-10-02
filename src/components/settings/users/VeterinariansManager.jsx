import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AgendamentoService } from '@/services/msAgendamento';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Plus, Edit, Trash, Search, RefreshCcw, UserMinus, UserPlus } from 'lucide-react';

const emptyForm = { nome: '', cpf: '', especialidade: '', sexo: '', ativo: true };

const SEXO_OPTIONS = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMININO', label: 'Feminino' },
];

const formatDateTime = (v) => {
  try {
    const d = v ? new Date(v) : null;
    return d ? d.toLocaleString('pt-BR') : '-';
  } catch {
    return '-';
  }
};

const formatSexo = (value) => {
  if (!value) return '-';
  const upper = String(value).toUpperCase();
  if (upper === 'MASCULINO') return 'Masculino';
  if (upper === 'FEMININO') return 'Feminino';
  return value;
};

const statusBadgeClass = (ativo) => (ativo === false ? 'bg-gray-100 text-gray-800' : 'bg-green-100 text-green-800');

const VeterinariansManager = () => {
  const [veterinarians, setVeterinarians] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [listError, setListError] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(() => ({ ...emptyForm }));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);

  const searchTimer = useRef(null);
  const didInitialLoad = useRef(false);
  const prevSearch = useRef('');

  const loadVeterinarians = async (term = '') => {
    setLoading(true);
    setListError('');
    try {
      let data;
      const trimmed = (term || '').trim();
      if (trimmed.length >= 2) {
        data = await AgendamentoService.buscarVeterinariosPorNome(trimmed);
      } else {
        data = await AgendamentoService.veterinarios();
      }
      setVeterinarians(Array.isArray(data) ? data : []);
      didInitialLoad.current = true;
    } catch (error) {
      const messageText = error?.response?.data?.message || 'Não foi possível carregar os veterinários.';
      setListError(messageText);
      setVeterinarians([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadVeterinarians(); }, []);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    const trimmed = (search || '').trim();
    const prevTrimmed = (prevSearch.current || '').trim();

    if (trimmed.length >= 2) {
      searchTimer.current = setTimeout(() => { loadVeterinarians(trimmed); }, 400);
    } else if (trimmed.length === 0) {
      if (didInitialLoad.current && prevTrimmed.length >= 2) {
        searchTimer.current = setTimeout(() => { loadVeterinarians(''); }, 250);
      }
    }

    prevSearch.current = trimmed;
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [search]);

  const activeCount = useMemo(() => veterinarians.filter((v) => v?.ativo !== false).length, [veterinarians]);

  const resetDialogState = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setFormError('');
    setDialogOpen(false);
  };

  const handleDialogOpen = (open) => { if (!open) resetDialogState(); else setDialogOpen(true); };

  const handleNew = () => { setEditing(null); setForm({ ...emptyForm }); setDialogOpen(true); };

  const handleEdit = (vet) => {
    setEditing(vet);
    setForm({
      nome: vet?.nome || '',
      cpf: vet?.cpf || '',
      especialidade: vet?.especialidade || '',
      sexo: vet?.sexo || '',
      ativo: vet?.ativo !== false,
    });
    setDialogOpen(true);
  };

  const handleToggleStatus = async (vet) => {
    if (!vet?.id) return;
    setPendingId(vet.id);
    setMessage('');
    setListError('');
    try {
      await AgendamentoService.atualizarVeterinario(vet.id, {
        nome: vet.nome,
        cpf: vet.cpf,
        especialidade: vet.especialidade,
        sexo: vet.sexo,
        ativo: !(vet.ativo !== false),
      });
      const action = vet?.ativo === false ? 'ativado' : 'desativado';
      setMessage(`Veterinário ${action} com sucesso.`);
      await loadVeterinarians(search);
    } catch (error) {
      const messageText = error?.response?.data?.message || 'Não foi possível alterar o status do veterinário.';
      setListError(messageText);
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (vet) => {
    if (!vet?.id) return;
    if (!window.confirm('Tem certeza que deseja excluir este veterinário?')) return;
    setPendingId(vet.id);
    setMessage('');
    setListError('');
    try {
      await AgendamentoService.deletarVeterinario(vet.id);
      setMessage('Veterinário excluído com sucesso.');
      await loadVeterinarians(search);
    } catch (error) {
      const messageText = error?.response?.data?.message || 'Não foi possível excluir o veterinário.';
      setListError(messageText);
    } finally {
      setPendingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    setMessage('');
    try {
      const payload = {
        nome: form.nome?.trim(),
        cpf: form.cpf?.trim(),
        especialidade: form.especialidade?.trim(),
        sexo: form.sexo ? String(form.sexo).toUpperCase() : '',
        ativo: !!form.ativo,
      };
      if (!payload.nome || !payload.cpf || !payload.especialidade || !payload.sexo) {
        setFormError('Preencha nome, CPF, sexo e especialidade.');
        setSaving(false);
        return;
      }

      if (editing?.id) {
        await AgendamentoService.atualizarVeterinario(editing.id, payload);
        setMessage('Veterinário atualizado com sucesso.');
      } else {
        await AgendamentoService.criarVeterinario(payload);
        setMessage('Veterinário cadastrado com sucesso.');
      }
      resetDialogState();
      await loadVeterinarians(search);
    } catch (error) {
      const status = error?.response?.status;
      const msg = error?.response?.data?.message || (status === 409 ? 'CPF já cadastrado.' : 'Não foi possível salvar o veterinário.');
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Veterinários</CardTitle>
            <CardDescription>Gerencie profissionais e disponibilidade</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => loadVeterinarians(search)} disabled={loading}>
              <RefreshCcw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Atualizar
            </Button>
            <Button onClick={handleNew} className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-1" /> Novo
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {message && <div className="mb-3 text-sm text-green-700">{message}</div>}
        {listError && <div className="mb-3 text-sm text-red-600">{listError}</div>}

        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar por nome"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="text-sm text-gray-600">Ativos: {activeCount} / {veterinarians.length}</div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={`sk-${i}`} className="h-8 w-full bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : veterinarians.length === 0 ? (
          <div className="text-center text-gray-500 py-8">Nenhum veterinário encontrado.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Sexo</TableHead>
                <TableHead>Especialidade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Atualizado</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {veterinarians.map((vet) => (
                <TableRow key={vet.id}>
                  <TableCell>
                    <div className="font-semibold text-gray-900">{vet.nome}</div>
                    <div className="text-xs text-gray-500">ID #{vet.id}</div>
                  </TableCell>
                  <TableCell>{vet.cpf || '-'}</TableCell>
                  <TableCell>{formatSexo(vet.sexo)}</TableCell>
                  <TableCell>{vet.especialidade || '-'}</TableCell>
                  <TableCell>
                    <Badge className={statusBadgeClass(vet.ativo)}>
                      {vet?.ativo === false ? 'Inativo' : 'Ativo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-700">{formatDateTime(vet.updatedAt || vet.createdAt)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(vet)} disabled={pendingId === vet.id}>
                        <Edit className="h-3 w-3 mr-1" /> Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleStatus(vet)}
                        disabled={pendingId === vet.id}
                        className={vet?.ativo === false ? 'text-green-600 border-green-200 hover:bg-green-50' : 'text-amber-600 border-amber-200 hover:bg-amber-50'}
                      >
                        {vet?.ativo === false ? <UserPlus className="h-3 w-3 mr-1" /> : <UserMinus className="h-3 w-3 mr-1" />}
                        {vet?.ativo === false ? 'Ativar' : 'Desativar'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(vet)}
                        disabled={pendingId === vet.id}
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
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Veterinário' : 'Novo Veterinário'}</DialogTitle>
              <DialogDescription>Informe os dados do profissional responsável pelos atendimentos.</DialogDescription>
            </DialogHeader>

            {formError && <p className="text-sm text-red-600">{formError}</p>}

            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="vet-nome">Nome</Label>
                <Input id="vet-nome" value={form.nome} onChange={(e) => setForm((prev) => ({ ...prev, nome: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vet-cpf">CPF</Label>
                <Input id="vet-cpf" value={form.cpf} onChange={(e) => setForm((prev) => ({ ...prev, cpf: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="vet-sexo">Sexo</Label>
                <Select value={form.sexo || ''} onValueChange={(value) => setForm((prev) => ({ ...prev, sexo: value }))}>
                  <SelectTrigger id="vet-sexo">
                    <SelectValue placeholder="Selecione o sexo" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEXO_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="vet-especialidade">Especialidade</Label>
                <Input id="vet-especialidade" value={form.especialidade} onChange={(e) => setForm((prev) => ({ ...prev, especialidade: e.target.value }))} required />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Profissional ativo</p>
                  <p className="text-xs text-gray-500">Veterinários inativos não aparecem para novos agendamentos.</p>
                </div>
                <Switch checked={form.ativo} onCheckedChange={(checked) => setForm((prev) => ({ ...prev, ativo: checked }))} />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default VeterinariansManager;
