import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProntuarioService } from '@/services/msProntuario';
import { AgendamentoService } from '@/services/msAgendamento';
import { Search, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const initial = (animal) => ({
  animal_id: animal?.id,
  peso_consulta: '',
  diagnostico: '',
  tratamento: '',
  cirurgias: '',
  imagens_exames: [],
});

const ConsultaForm = ({ animal, onCancel, onSaved }) => {
  const [form, setForm] = useState(initial(animal));
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const [imagesInput, setImagesInput] = useState('');
  
  const [pickerOpen, setPickerOpen] = useState(false);
  const [animals, setAnimals] = useState([]);
  const [animalsLoading, setAnimalsLoading] = useState(false);
  const [animalsError, setAnimalsError] = useState("");
  const [animalQuery, setAnimalQuery] = useState('');
  const [animalInlineOpen, setAnimalInlineOpen] = useState(false);
  
  const [apptQuery, setApptQuery] = useState('');
  const [apptInlineOpen, setApptInlineOpen] = useState(false);
  const [apptPickerOpen, setApptPickerOpen] = useState(false);
  
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState('');
  
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Prefill animal search input when opening from Animal details
  useEffect(() => {
    if (animal && (animal.nome || animal.name)) {
      const lbl = `${animal.nome || animal.name || ''} - ${animal.nome_tutor || ''}`.trim();
      if (lbl && animalQuery !== lbl) setAnimalQuery(lbl);
    }
  }, [animal]);

  useEffect(() => {
    const text = (form.imagens_exames || []).join('\n');
    setImagesInput(text);
  }, [form.imagens_exames]);

  const openPicker = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const lockedAnimal = Boolean(animal && animal.id);

  useEffect(() => {
    if (lockedAnimal && animal?.id) {
      setForm((prev) => (prev.animal_id === animal.id ? prev : { ...prev, animal_id: animal.id }));
    }
  }, [lockedAnimal, animal?.id]);

  const openAnimalPicker = async () => {
    if (lockedAnimal) return; // quando aberto a partir do prontuário, não permitir troca
    setPickerOpen(true);
    if (!animals || animals.length === 0 || animalsError) {
      try {
        setAnimalsLoading(true);
        setAnimalsError("");
        const list = await ProntuarioService.listAnimais();
        setAnimals(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error('[ConsultaForm] Falha ao carregar animais', error);
        setAnimals([]);
        const msg = error?.response?.data?.message || error?.message || 'Erro ao carregar animais';
        setAnimalsError(msg);
      } finally {
        setAnimalsLoading(false);
      }
    }
  };

  const onFilePicked = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const readAsDataUrl = (f) => new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(typeof r.result === 'string' ? r.result : '');
      r.readAsDataURL(f);
    });
    const dataUrls = (await Promise.all(files.map(readAsDataUrl))).filter(Boolean);
    if (dataUrls.length === 0) return;
    setForm((prev) => ({ ...prev, imagens_exames: [...(prev.imagens_exames || []), ...dataUrls] }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onImagesInputChange = (e) => {
    const val = e.target.value || '';
    setImagesInput(val);
    const parts = val
      .split(/\r?\n|,|\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    setForm((prev) => ({ ...prev, imagens_exames: parts }));
  };

  const animalOptions = useMemo(() => {
    const q = (animalQuery || '').toLowerCase();
    const base = Array.isArray(animals) ? animals : [];
    if (!q) return base.slice(0, 50);
    return base.filter((a) => {
      const s = [
        String(a.id || ''),
        a.nome || a.name || '',
        a.nome_tutor || '',
        a.especie || a.species || '',
        a.raca || a.breed || '',
      ].join(' ').toLowerCase();
      return s.includes(q);
    }).slice(0, 50);
  }, [animals, animalQuery]);

  const chooseAnimal = (a) => {
    setForm((prev) => ({ ...prev, animal_id: a.id }));
    const lbl = `${a.nome || a.name || ''} - ${a.nome_tutor || ''}`.trim();
    setAnimalQuery(lbl);
    setAnimalInlineOpen(false);
    setPickerOpen(false);
  };

  useEffect(() => {
    const loadAppointments = async () => {
      if (!form.animal_id) { 
        setAppointments([]); 
        return; 
      }
      try {
        setAppointmentsLoading(true);
        setAppointmentsError('');
        const list = await AgendamentoService.porAnimal(form.animal_id);
        const items = Array.isArray(list)
          ? list
          : (Array.isArray(list?.data) ? list.data : (Array.isArray(list?.items) ? list.items : []));
        setAppointments(items);
      } catch (err) {
        console.error('[ConsultaForm] Falha ao carregar agendamentos do animal', err);
        setAppointments([]);
        const msg = err?.response?.data?.message || err?.message || 'Erro ao carregar agendamentos';
        setAppointmentsError(msg);
      } finally {
        setAppointmentsLoading(false);
      }
    };
    loadAppointments();
  }, [form.animal_id]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        animal_id: form.animal_id,
        peso_consulta: form.peso_consulta ? Number(form.peso_consulta) : undefined,
        diagnostico: form.diagnostico || undefined,
        tratamento: form.tratamento || undefined,
        cirurgias: form.cirurgias || undefined,
        imagens_exames: (form.imagens_exames || []).filter(Boolean),
        agendamento_id: form.agendamento_id || undefined,
      };
      await ProntuarioService.registrarConsulta(payload);
      if (form.agendamento_id) {
        try {
          await AgendamentoService.atualizarStatus(form.agendamento_id, 'REALIZADA');
        } catch (err) {
          console.warn('[ConsultaForm] Não foi possível atualizar status do agendamento', err);
        }
      }
      if (onSaved) onSaved();
    } catch (err) {
      alert(err?.response?.data?.error || 'Falha ao registrar consulta');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Nova Consulta</CardTitle>
          <CardDescription>Registre uma consulta para {animal?.nome || animal?.name}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1 relative">
              <label className="block text-sm">Animal</label>
              {lockedAnimal ? (
                <div className="p-3 border rounded bg-gray-50">
                  <div className="text-sm font-medium">{animal?.nome || animal?.name || `#${form.animal_id}`}</div>
                  <div className="text-xs text-gray-600">Tutor: {animal?.nome_tutor || '-'}</div>
                </div>
              ) : (
                <>
                  <div className="relative flex items-center gap-2">
                    <Input
                      className="flex-1"
                      value={animalQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAnimalQuery(val);
                        const hasText = Boolean(val && val.trim().length);
                        setAnimalInlineOpen(hasText);
                        if (!hasText) {
                          setForm((prev) => ({ ...prev, animal_id: undefined }));
                        }
                      }}
                      placeholder="Digite para buscar por nome/tutor"
                    />
                    <Button type="button" variant="outline" onClick={openAnimalPicker}>
                      <Search className="h-4 w-4 mr-1" /> Pesquisar
                    </Button>
                  </div>
                  {animalInlineOpen && (animalQuery || '').trim() && (
                    <div className="absolute z-20 mt-1 w-[calc(100%-3rem)] bg-white border rounded shadow max-h-64 overflow-auto">
                      {animalOptions.length === 0 ? (
                        <div className="px-2 py-2 text-sm text-gray-500">Nenhum animal encontrado</div>
                      ) : (
                        animalOptions.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => chooseAnimal(a)}
                            className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                          >
                            {(a.nome || a.name) ? `${a.nome || a.name}` : `Sem nome`} {a.nome_tutor ? `- ${a.nome_tutor}` : ''}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="space-y-1 relative">
              <label className="block text-sm">Selecione um agendamento (opcional)</label>
              {!form.animal_id ? (
                <p className="text-xs text-gray-500">Selecione um animal para listar agendamentos.</p>
              ) : appointmentsLoading ? (
                <p className="text-xs text-gray-500">Carregando agendamentos...</p>
              ) : appointmentsError ? (
                <p className="text-xs text-red-600">{String(appointmentsError)}</p>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Buscar por data, status"
                      value={apptQuery}
                      onChange={(e) => { 
                        const v = e.target.value; 
                        setApptQuery(v); 
                        setApptInlineOpen(Boolean(v && v.trim().length)); 
                      }}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={() => setApptPickerOpen(true)}>
                      <Search className="h-4 w-4 mr-1" /> Pesquisar
                    </Button>
                    {form.agendamento_id && (
                      <Button type="button" variant="ghost" onClick={() => setForm({ ...form, agendamento_id: undefined })}>
                        Limpar
                      </Button>
                    )}
                  </div>
                  {apptInlineOpen && (apptQuery || '').trim() && (
                    <div className="mt-1 w-full bg-white border rounded shadow max-h-64 overflow-auto">
                      {(() => {
                        const term = (apptQuery || '').toLowerCase();
                        const list = (appointments || []).filter((a) => (a.status || 'AGENDADA') !== 'CANCELADA');
                        const filtered = list.filter((a) => {
                          const d = a.dataHora ? parseISO(a.dataHora) : null;
                          const when = d ? `${format(d, 'dd/MM/yyyy')} ${format(d, 'HH:mm')}` : '-';
                          const status = (a.status || 'AGENDADA');
                          const blob = [`#${a.id}`, when, status].join(' ').toLowerCase();
                          return blob.includes(term);
                        });
                        return filtered.length === 0 ? (
                          <div className="px-2 py-2 text-sm text-gray-500">Nenhum agendamento encontrado</div>
                        ) : (
                          filtered.slice(0, 30).map((a) => {
                            const d = a.dataHora ? parseISO(a.dataHora) : null;
                            const when = d ? `${format(d, 'dd/MM/yyyy')} | ${format(d, 'HH:mm')}` : '-';
                            const status = (a.status || 'AGENDADA');
                            const label = `#${a.id} - ${when} - ${status.charAt(0) + status.slice(1).toLowerCase()}`;
                            return (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => { 
                                  setForm({ ...form, agendamento_id: a.id }); 
                                  setApptInlineOpen(false); 
                                  setApptQuery(label); 
                                }}
                                className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                              >
                                {label}
                              </button>
                            );
                          })
                        );
                      })()}
                    </div>
                  )}

                  {false && (<select
                    className="border rounded px-2 py-1 text-sm w-full mt-2"
                    value={form.agendamento_id || ''}
                    onChange={(e) => setForm({ ...form, agendamento_id: e.target.value ? Number(e.target.value) : undefined })}
                  >
                    <option value="" disabled>Selecione um agendamento</option>
                    <option value="">Não vincular</option>
                    {(() => {
                      const term = (apptQuery || '').toLowerCase();
                      const list = (appointments || []).filter((a) => (a.status || 'AGENDADA') !== 'CANCELADA');
                      const filtered = term
                        ? list.filter((a) => {
                          const d = a.dataHora ? parseISO(a.dataHora) : null;
                          const when = d ? `${format(d, 'dd/MM/yyyy')} ${format(d, 'HH:mm')}` : '-';
                          const status = (a.status || 'AGENDADA');
                          const blob = [`#${a.id}`, when, status].join(' ').toLowerCase();
                          return blob.includes(term);
                        })
                        : list;
                      return filtered.map((a) => {
                        const d = a.dataHora ? parseISO(a.dataHora) : null;
                        const when = d ? `${format(d, 'dd/MM/yyyy')} | ${format(d, 'HH:mm')}` : '-';
                        const status = (a.status || 'AGENDADA');
                        const label = `#${a.id} - ${when} - ${status.charAt(0) + status.slice(1).toLowerCase()}`;
                        return (<option key={a.id} value={a.id}>{label}</option>);
                      });
                    })()}
                  </select>)}
                  {!form.agendamento_id && (
                    <p className="text-xs text-gray-500 mt-1">Nenhum agendamento selecionado</p>
                  )}
                </>
              )}
              {form.agendamento_id && (
                <p className="text-xs text-gray-600">Vinculado ao agendamento selecionado</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Peso (kg)</label>
                <Input name="peso_consulta" value={form.peso_consulta} onChange={onChange} type="number" step="0.01" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Diagnóstico</label>
                <Textarea name="diagnostico" value={form.diagnostico} onChange={onChange} rows={3} />
              </div>
              <div>
                <label className="block text-sm mb-1">Tratamento</label>
                <Textarea name="tratamento" value={form.tratamento} onChange={onChange} rows={3} />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-1">Cirurgias</label>
              <Textarea name="cirurgias" value={form.cirurgias} onChange={onChange} rows={3} />
            </div>

            <div className="space-y-2">
              <label className="block text-sm">Imagens/Exames</label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Cole URLs (uma por linha)"
                  className="flex-1"
                  value={imagesInput}
                  onChange={onImagesInputChange}
                />
                <Button type="button" variant="outline" onClick={openPicker}>Pesquisar</Button>
              </div>
              {(form.imagens_exames || []).length > 0 && (
                <div className="flex flex-wrap gap-0">
                  {(form.imagens_exames || []).map((v, idx) => (
                    <img key={idx} src={v} alt={`Imagem ${idx + 1}`} className="h-24 w-24 object-cover" />
                  ))}
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif"
              className="hidden"
              onChange={onFilePicked}
              multiple
            />

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar Consulta'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setPickerOpen(false)}>
          <div className="absolute inset-0 md:inset-auto md:top-20 md:bottom-20 md:left-1/2 md:-translate-x-1/2 md:w-[720px] bg-white md:rounded shadow-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b">
              <div className="flex items-center gap-2 w-full">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Buscar por nome, tutor, espécie, raça ou #id"
                  value={animalQuery}
                  onChange={(e) => setAnimalQuery(e.target.value)}
                  className="flex-1"
                />
              </div>
              <Button variant="outline" className="ml-2" onClick={() => setPickerOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-3 overflow-auto max-h-[70vh]">
              {animalsLoading ? (
                <p className="text-sm text-gray-500">Carregando animais...</p>
              ) : animalsError ? (
                <div className="text-sm text-red-600">{String(animalsError)}</div>
              ) : animalOptions.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhum animal encontrado.</p>
              ) : (
                <div className="divide-y">
                  {animalOptions.map((a) => (
                    <button key={a.id} type="button" onClick={() => chooseAnimal(a)} className="w-full text-left py-2 px-2 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">{a.nome || a.name}</div>
                        <div className="text-xs text-gray-600">
                          {a.especie || a.species || ''}{a.raca ? ` • ${a.raca}` : ''}
                        </div>
                      </div>
                      <div className="text-xs text-gray-600">Tutor: {a.nome_tutor || '-'}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {apptPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setApptPickerOpen(false)}>
          <div className="absolute inset-0 md:inset-auto md:top-24 md:bottom-24 md:left-1/2 md:-translate-x-1/2 md:w-[640px] bg-white md:rounded shadow-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b">
              <div className="flex items-center gap-2 w-full">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Buscar por data, status"
                  value={apptQuery}
                  onChange={(e) => setApptQuery(e.target.value)}
                  className="flex-1"
                />
              </div>
              <Button variant="outline" className="ml-2" onClick={() => setApptPickerOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-3 overflow-auto max-h-[65vh]">
              {(() => {
                const term = (apptQuery || '').toLowerCase();
                const list = (appointments || []).filter((a) => (a.status || 'AGENDADA') !== 'CANCELADA');
                const filtered = term
                  ? list.filter((a) => {
                    const d = a.dataHora ? parseISO(a.dataHora) : null;
                    const when = d ? `${format(d, 'dd/MM/yyyy')} ${format(d, 'HH:mm')}` : '-';
                    const status = (a.status || 'AGENDADA');
                    const blob = [`#${a.id}`, when, status].join(' ').toLowerCase();
                    return blob.includes(term);
                  })
                  : list;
                if (!filtered.length) {
                  return <div className="text-sm text-gray-500">Nenhum agendamento encontrado</div>;
                }
                return (
                  <div className="divide-y">
                    {filtered.slice(0, 100).map((a) => {
                      const d = a.dataHora ? parseISO(a.dataHora) : null;
                      const when = d ? `${format(d, 'dd/MM/yyyy')} | ${format(d, 'HH:mm')}` : '-';
                      const status = (a.status || 'AGENDADA');
                      const label = `#${a.id} - ${when} - ${status.charAt(0) + status.slice(1).toLowerCase()}`;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => { 
                            setForm({ ...form, agendamento_id: a.id }); 
                            setApptPickerOpen(false); 
                            setApptQuery(label); 
                          }}
                          className="w-full text-left py-2 px-2 hover:bg-gray-50"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultaForm;
