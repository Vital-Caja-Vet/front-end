import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Package, AlertTriangle, Plus, Search, Eye, Edit, TrendingDown, Calendar, DollarSign } from 'lucide-react';
import { formatUnitsPt } from '@/lib/formatters';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { VacinasService } from '@/services/msVacinas';
import { AgendamentoService } from '@/services/msAgendamento';
import VaccineForm from './VaccineForm';

const InventorySection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState({ estoque_baixo: [], validade_proxima: [] });
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [apps, setApps] = useState([]);
  const [repLoading, setRepLoading] = useState(false);
  const [filtroVacinaId, setFiltroVacinaId] = useState('');
  const [filtroVet, setFiltroVet] = useState('');
  const [filtroInicio, setFiltroInicio] = useState('');
  const [filtroFim, setFiltroFim] = useState('');
  const [vacinaQuery, setVacinaQuery] = useState('');
  const [vacPickerOpen, setVacPickerOpen] = useState(false);
  const [vacInlineOpen, setVacInlineOpen] = useState(false);
  const [vetPickerOpen, setVetPickerOpen] = useState(false);
  const [vetInlineOpen, setVetInlineOpen] = useState(false);
  const [veterinarios, setVeterinarios] = useState([]);
  const [vetQuery, setVetQuery] = useState('');
  const vetDebounce = useRef(null);

  const formatDate = (dateString) => format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
  const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const load = async () => {
    setLoading(true);
    try {
      const [list, dash] = await Promise.all([
        VacinasService.listar({ ativo: true }),
        VacinasService.dashboard().catch(() => ({ data: { estoque_baixo: [], validade_proxima: [] } })),
      ]);
      const items = Array.isArray(list?.data) ? list.data : Array.isArray(list) ? list : [];
      setVaccines(items);
      const d = dash?.data || dash || {};
      setAlerts({
        estoque_baixo: d.estoque_baixo || [],
        validade_proxima: d.validade_proxima || [],
      });
    } catch (e) {
      console.error(e);
      setVaccines([]);
      setAlerts({ estoque_baixo: [], validade_proxima: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 30);
    const fmt = (d) => d.toISOString().slice(0, 10);
    setFiltroInicio(fmt(start));
    setFiltroFim(fmt(today));
  }, []);
  useEffect(() => {
    if (filtroInicio && filtroFim) {
      loadReport();
    }
  }, [filtroInicio, filtroFim]);

  const loadReport = async () => {
    setRepLoading(true);
    try {
      const params = {};
      if (filtroVacinaId) params.vacina_id = filtroVacinaId;
      if (filtroVet) params.veterinario = filtroVet;
      if (filtroInicio) params.data_inicio = filtroInicio;
      if (filtroFim) params.data_fim = filtroFim;
      const resp = await VacinasService.listarAplicacoes(params);
      const items = Array.isArray(resp?.data) ? resp.data : (Array.isArray(resp) ? resp : []);
      setApps(items);
    } catch (e) {
      console.error('ReportLoadError', e);
      setApps([]);
    } finally {
      setRepLoading(false);
    }
  };

  const vaccineOptions = useMemo(() => {
    const q = (vacinaQuery || '').toLowerCase();
    const list = Array.isArray(vaccines) ? vaccines : [];
    const mapped = list.map((v) => ({ id: v.id, label: `${v.nome}` }));
    if (!q) return mapped.slice(0, 10);
    return mapped.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 10);
  }, [vaccines, vacinaQuery]);

  const veterinarianOptions = useMemo(() => {
    const list = (veterinarios || []).map((v) => {
      const name = v.nome || 'Sem nome';
      const subtitle = v.especialidade || '';
      const search = `${name} ${subtitle} ${v.cpf || ''} ${v.id}`.toLowerCase();
      return {
        id: v.id,
        name,
        subtitle,
        label: subtitle ? `${name} (${subtitle})` : name,
        search,
      };
    });
    const q = (vetQuery || '').trim().toLowerCase();
    if (!q) return list.slice(0, 10);
    return list.filter((opt) => opt.search.includes(q)).slice(0, 10);
  }, [veterinarios, vetQuery]);

  const openVetPicker = async () => {
    setVetPickerOpen(true);
    try {
      const list = (await (AgendamentoService.veterinariosAtivos ? AgendamentoService.veterinariosAtivos() : AgendamentoService.veterinarios())) || [];
      setVeterinarios(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Erro ao carregar veterinários', error);
      setVeterinarios([]);
    }
  };

  const ensureVetsLoaded = async () => {
    if (Array.isArray(veterinarios) && veterinarios.length) return;
    try {
      const list = (await (AgendamentoService.veterinariosAtivos ? AgendamentoService.veterinariosAtivos() : AgendamentoService.veterinarios())) || [];
      setVeterinarios(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Erro ao carregar veterinários', error);
      setVeterinarios([]);
    }
  };

  useEffect(() => {
    const searchActive = vetPickerOpen || vetInlineOpen;
    if (!searchActive) return;
    if (vetDebounce.current) clearTimeout(vetDebounce.current);
    vetDebounce.current = setTimeout(async () => {
      const term = (vetQuery || '').trim();
      if (!term || term.length < 2) return;
      try {
        const found = await AgendamentoService.buscarVeterinariosPorNome?.(term);
        if (Array.isArray(found) && found.length) setVeterinarios(found);
      } catch (error) {
        console.warn('BuscarVeterinariosPorNome falhou', error);
      }
    }, 300);
    return () => { if (vetDebounce.current) clearTimeout(vetDebounce.current); };
  }, [vetQuery, vetPickerOpen, vetInlineOpen]);

  const filteredVaccines = useMemo(() => {
    const term = (searchTerm || '').trim().toLowerCase();
    const list = Array.isArray(vaccines) ? vaccines : [];
    if (!term) return list;
    return list.filter((v) =>
      String(v.id ?? '').toLowerCase().includes(term) ||
      (v.nome || '').toLowerCase().includes(term) ||
      (v.fabricante || '').toLowerCase().includes(term) ||
      (v.lote || '').toLowerCase().includes(term)
    );
  }, [vaccines, searchTerm]);

  const getStockStatus = (vaccine) => {
    const stock = Number(vaccine.quantidade_estoque || 0);
    const minStock = 5;
    if (stock <= minStock) return { status: 'low', color: 'bg-red-100 text-red-800', label: 'Estoque Baixo' };
    if (stock <= minStock * 1.5) return { status: 'medium', color: 'bg-yellow-100 text-yellow-800', label: 'Estoque Médio' };
    return { status: 'good', color: 'bg-green-100 text-green-800', label: 'Estoque OK' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Estoque de Vacinas</h2>
          <p className="text-gray-600">Gerencie o estoque de vacinas e medicamentos</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowForm((s) => !s)} className="bg-green-600 hover:bg-green-700">
            <Plus className="mr-2 h-4 w-4" />
            {showForm ? 'Fechar' : 'Nova Vacina'}
          </Button>
        </div>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nova Vacina</CardTitle>
          </CardHeader>
          <CardContent>
            <VaccineForm onCancel={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
          </CardContent>
        </Card>
      )}

      {(alerts.estoque_baixo.length > 0 || alerts.validade_proxima.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.estoque_baixo.length > 0 && (
            <Card className="border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-red-700">
                  <TrendingDown className="mr-2 h-5 w-5" />
                  Estoque Baixo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {alerts.estoque_baixo.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.nome}</span>
                      <Badge variant="destructive">{formatUnitsPt(vaccine.quantidade_estoque)}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {alerts.validade_proxima.length > 0 && (
            <Card className="border-yellow-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-yellow-700">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  Vencimento Próximo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {alerts.validade_proxima.map((vaccine) => (
                    <div key={vaccine.id} className="flex items-center justify-between text-sm">
                      <span>{vaccine.nome}</span>
                      <Badge variant="outline" className="text-yellow-700">
                        {formatDate(vaccine.data_validade)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Tabs defaultValue="stock" className="space-y-4">
        <TabsList>
          <TabsTrigger value="stock">Estoque</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-4">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar por ID, nome, fabricante, lote..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading && (
              <>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={`sk-${i}`} className="animate-pulse">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-40 bg-gray-200 rounded" />
                        <div className="h-5 w-20 bg-gray-100 rounded" />
                      </div>
                      <div className="mt-2 h-3 w-24 bg-gray-100 rounded" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        {Array.from({ length: 4 }).map((__, j) => (
                          <div key={j} className="h-3 w-full bg-gray-100 rounded" />
                        ))}
                      </div>
                      <div className="h-3 w-32 bg-gray-100 rounded" />
                      <div className="flex gap-2">
                        <div className="h-8 w-24 bg-gray-100 rounded" />
                        <div className="h-8 w-24 bg-gray-100 rounded" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
            {filteredVaccines.map((vaccine) => {
              const stockStatus = getStockStatus(vaccine);
              return (
                <Card key={vaccine.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{vaccine.nome}</CardTitle>
                      <Badge className={stockStatus.color}>{stockStatus.label}</Badge>
                    </div>
                    <CardDescription>{vaccine.fabricante}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Estoque Atual</p>
                        <p className="font-semibold text-lg">{formatUnitsPt(vaccine.quantidade_estoque)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Tipo</p>
                        <p className="font-medium">{vaccine.tipo || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Lote</p>
                        <p className="font-medium">{vaccine.lote}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Preço Unit.</p>
                        <p className="font-medium">{vaccine.valor ? formatCurrency(vaccine.valor) : '-'}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Validade:</span>
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {vaccine.data_validade ? formatDate(vaccine.data_validade) : '-'}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => setViewing(vaccine)}>
                        <Eye className="mr-1 h-3 w-3" />
                        Ver
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditing({ ...vaccine })}>
                        <Edit className="mr-1 h-3 w-3" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                        onClick={async () => {
                          const ok = window.confirm(`Inativar a vacina "${vaccine.nome}"?`);
                          if (!ok) return;
                          try {
                            await VacinasService.inativar(vaccine.id);
                            await load();
                          } catch (err) {
                            alert(err?.response?.data?.error || 'Falha ao inativar vacina');
                          }
                        }}
                      >
                        Inativar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredVaccines.length === 0 && !loading && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma vacina encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'Tente ajustar os termos de busca.' : 'Comece adicionando uma nova vacina.'}
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Relatórios de Estoque
              </CardTitle>
              <CardDescription>Histórico e rastreio de aplicações (quem, quando, quanto)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filtros */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-sm mb-1">Vacina</label>
                  <div className="relative flex items-center gap-2">
                    <Input
                      placeholder="Digite para buscar vacina"
                      value={vacinaQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVacinaQuery(val);
                        const hasText = Boolean(val && val.trim().length);
                        setVacInlineOpen(hasText);
                        if (!hasText) {
                          setFiltroVacinaId('');
                        }
                      }}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={() => setVacPickerOpen(true)}>
                      <Search className="h-4 w-4 mr-1" /> Pesquisar
                    </Button>
                    {filtroVacinaId && (
                      <Button type="button" variant="ghost" onClick={() => { setFiltroVacinaId(''); setVacinaQuery(''); }}>Limpar</Button>
                    )}
                    {vacInlineOpen && (vacinaQuery || '').trim() && (
                      <div
                        className="absolute top-full left-0 mt-1 w-full bg-white border rounded shadow z-20 max-h-64 overflow-auto"
                        onMouseLeave={() => setVacInlineOpen(false)}
                      >
                        {vaccineOptions.length === 0 ? (
                          <div className="px-2 py-2 text-sm text-gray-500">Nenhuma vacina encontrada</div>
                        ) : (
                          vaccineOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setFiltroVacinaId(String(opt.id));
                                setVacinaQuery(opt.label);
                                setVacInlineOpen(false);
                              }}
                              className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                            >
                              {opt.label}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm mb-1">Veterinário</label>
                  <div className="relative flex items-center gap-2">
                    <Input
                      placeholder="Digite para buscar por nome"
                      value={vetQuery}
                      onChange={async (e) => {
                        const val = e.target.value;
                        setVetQuery(val);
                        const hasText = Boolean(val && val.trim().length);
                        setVetInlineOpen(hasText);
                        if (hasText) {
                          await ensureVetsLoaded();
                        } else {
                          setFiltroVet('');
                        }
                      }}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={openVetPicker}>
                      <Search className="h-4 w-4 mr-1" /> Pesquisar
                    </Button>
                    {filtroVet && (
                      <Button type="button" variant="ghost" onClick={() => { setFiltroVet(''); setVetQuery(''); }}>Limpar</Button>
                    )}
                    {vetInlineOpen && (vetQuery || '').trim() && (
                      <div
                        className="absolute top-full left-0 mt-1 w-full bg-white border rounded shadow z-20 max-h-64 overflow-auto"
                        onMouseLeave={() => setVetInlineOpen(false)}
                      >
                        {veterinarianOptions.length === 0 ? (
                          <div className="px-2 py-2 text-sm text-gray-500">Nenhum veterinário encontrado</div>
                        ) : (
                          veterinarianOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setFiltroVet(opt.name);
                                setVetQuery(opt.name);
                                setVetInlineOpen(false);
                              }}
                              className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{opt.name}</div>
                                  {opt.subtitle && <div className="text-xs text-gray-500">{opt.subtitle}</div>}
                                </div>
                                <div className="text-xs text-gray-600"></div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm mb-1">Início</label>
                  <Input type="date" value={filtroInicio} onChange={(e) => setFiltroInicio(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Fim</label>
                  <Input type="date" value={filtroFim} onChange={(e) => setFiltroFim(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={loadReport} disabled={repLoading}>
                  {repLoading ? 'Carregando...' : 'Filtrar'}
                </Button>
              </div>

              {/* KPIs */}
              {Array.isArray(apps) && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {(() => {
                    const totalAplicacoes = apps.length;
                    const totalDoses = apps.reduce((sum, a) => sum + Number(a.quantidade || 0), 0);
                    const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
                    const uniqAnimals = uniq(apps.map((a) => String(a.animal_id || ''))).length;
                    const uniqVets = uniq(apps.map((a) => String(a.veterinario || ''))).length;
                    const Kpi = ({ title, value }) => (
                      <Card>
                        <CardHeader className="pb-2"><CardDescription>{title}</CardDescription></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{value}</div></CardContent>
                      </Card>
                    );
                    return (
                      <>
                        <Kpi title="Aplicações" value={totalAplicacoes} />
                        <Kpi title="Doses utilizadas" value={totalDoses} />
                        <Kpi title="Animais atendidos" value={uniqAnimals} />
                        <Kpi title="Veterinários" value={uniqVets} />
                      </>
                    );
                  })()}
                </div>
              )}

              {/* Histórico detalhado */}
              <div className="overflow-x-auto">
                {repLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={`sk-hist-${i}`} className="h-8 w-full bg-gray-100 rounded animate-pulse" />
                    ))}
                  </div>
                ) : apps.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-500">Sem registros para os filtros selecionados.</div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600">{apps.length} registros</div>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-600">
                          <th className="py-2 pr-2">Data</th>
                          <th className="py-2 pr-2">Vacina</th>
                          <th className="py-2 pr-2">Animal</th>
                          <th className="py-2 pr-2">Veterinário</th>
                          <th className="py-2 pr-2">Qtd</th>
                          <th className="py-2 pr-2">Local</th>
                          <th className="py-2 pr-2">Usuário</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {apps.map((ap) => {
                          const vac = (vaccines || []).find((v) => String(v.id) === String(ap.vacina_id));
                          const vacLabel = vac ? vac.nome : `#${ap.vacina_id}`;
                          const animalLabel = ap.animal_nome ? `${ap.animal_nome} (#${ap.animal_id})` : `Animal #${ap.animal_id}`;
                          return (
                            <tr key={ap.id}>
                              <td className="py-1 pr-2">{ap.data_aplicacao ? formatDate(ap.data_aplicacao) : '-'}</td>
                              <td className="py-1 pr-2">{vacLabel}</td>
                              <td className="py-1 pr-2">{animalLabel}</td>
                              <td className="py-1 pr-2">{ap.veterinario || '-'}</td>
                              <td className="py-1 pr-2">{ap.quantidade}</td>
                              <td className="py-1 pr-2">{ap.local || '-'}</td>
                              <td className="py-1 pr-2">{ap.usuario_id || '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog: Ver vacina */}
      <Dialog open={Boolean(viewing)} onOpenChange={(open) => { if (!open) setViewing(null); }}>
        <DialogContent>
          {viewing && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Detalhes da vacina</DialogTitle>
                <DialogDescription>Informações completas do item de estoque</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">Nome</span><div className="font-medium">{viewing.nome}</div></div>
                <div><span className="text-gray-500">Fabricante</span><div className="font-medium">{viewing.fabricante}</div></div>
                <div><span className="text-gray-500">Lote</span><div className="font-medium">{viewing.lote}</div></div>
                <div><span className="text-gray-500">Validade</span><div className="font-medium">{viewing.data_validade ? formatDate(viewing.data_validade) : '-'}</div></div>
                <div><span className="text-gray-500">Tipo</span><div className="font-medium">{viewing.tipo || '-'}</div></div>
                <div><span className="text-gray-500">Unidade</span><div className="font-medium">{viewing.unidade || '-'}</div></div>
                <div><span className="text-gray-500">Estoque</span><div className="font-medium">{viewing.quantidade_estoque}</div></div>
                <div><span className="text-gray-500">Valor</span><div className="font-medium">{viewing.valor ? formatCurrency(viewing.valor) : '-'}</div></div>
                <div className="col-span-2">
                  <span className="text-gray-500">Observações</span>
                  <div className="font-medium whitespace-pre-wrap">{viewing.observacoes || '-'}</div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setViewing(null)}>Fechar</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar vacina (campos permitidos) */}
      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent>
          {editing && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Editar vacina</DialogTitle>
                <DialogDescription>Campos permitidos: estoque, valor e observações</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Quantidade em estoque</label>
                  <Input
                    type="number"
                    min="0"
                    value={editing.quantidade_estoque ?? ''}
                    onChange={(e) => setEditing((s) => ({ ...s, quantidade_estoque: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Valor</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editing.valor ?? ''}
                    onChange={(e) => setEditing((s) => ({ ...s, valor: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm mb-1">Observações</label>
                <Textarea
                  rows={3}
                  value={editing.observacoes || ''}
                  onChange={(e) => setEditing((s) => ({ ...s, observacoes: e.target.value }))}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
                <Button
                  onClick={async () => {
                    setEditSaving(true);
                    try {
                      const payload = {};
                      if (editing.quantidade_estoque !== undefined && editing.quantidade_estoque !== null && editing.quantidade_estoque !== '') {
                        payload.quantidade_estoque = Number(editing.quantidade_estoque);
                      }
                      if (editing.valor !== undefined && editing.valor !== null && editing.valor !== '') {
                        payload.valor = Number(editing.valor);
                      }
                      if (editing.observacoes !== undefined) {
                        payload.observacoes = editing.observacoes || undefined;
                      }
                      await VacinasService.atualizar(editing.id, payload);
                      setEditing(null);
                      await load();
                    } catch (err) {
                      alert(err?.response?.data?.error || 'Falha ao atualizar vacina');
                    } finally {
                      setEditSaving(false);
                    }
                  }}
                  disabled={editSaving}
                >
                  {editSaving ? 'Salvando...' : 'Salvar alterações'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog: Selecionar Vacina */}
      <Dialog open={vacPickerOpen} onOpenChange={(open) => setVacPickerOpen(open)}>
        <DialogContent>
          <div className="space-y-3">
            <DialogHeader>
              <DialogTitle>Buscar vacina</DialogTitle>
              <DialogDescription>Pesquise pelo nome e selecione</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Digite o nome da vacina"
                value={vacinaQuery}
                onChange={(e) => setVacinaQuery(e.target.value)}
                className="flex-1"
              />
            </div>
            <div className="max-h-[60vh] overflow-auto divide-y">
              {vaccineOptions.length === 0 ? (
                <div className="text-sm text-gray-500 px-2 py-3">Nenhuma vacina encontrada</div>
              ) : (
                vaccineOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFiltroVacinaId(String(opt.id));
                      setVacinaQuery(opt.label);
                      setVacPickerOpen(false);
                    }}
                    className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </div>
            {filtroVacinaId && (
              <div className="flex justify-end">
                <Button variant="ghost" onClick={() => { setFiltroVacinaId(''); setVacinaQuery(''); }}>Limpar seleção</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Selecionar Veterinário */}
      <Dialog open={vetPickerOpen} onOpenChange={(open) => setVetPickerOpen(open)}>
        <DialogContent>
          <div className="space-y-3">
            <DialogHeader>
              <DialogTitle>Buscar veterinário</DialogTitle>
              <DialogDescription>Digite o nome para filtrar</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Nome do veterinário"
                value={vetQuery}
                onChange={(e) => setVetQuery(e.target.value)}
                className="flex-1"
              />
            </div>
            <div className="max-h-[60vh] overflow-auto divide-y">
              {veterinarianOptions.length === 0 ? (
                <div className="text-sm text-gray-500 px-2 py-3">Nenhum veterinário encontrado</div>
              ) : (
                veterinarianOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFiltroVet(opt.name);
                      setVetQuery(opt.name);
                      setVetPickerOpen(false);
                    }}
                    className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{opt.name}</div>
                        {opt.subtitle && <div className="text-xs text-gray-500">{opt.subtitle}</div>}
                      </div>
                      <div className="text-xs text-gray-600"></div>
                    </div>
                  </button>
                ))
              )}
            </div>
            {filtroVet && (
              <div className="flex justify-end">
                <Button variant="ghost" onClick={() => { setFiltroVet(''); setVetQuery(''); }}>Limpar seleção</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventorySection;
