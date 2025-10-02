import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { VacinasService } from '@/services/msVacinas';
import { ProntuarioService } from '@/services/msProntuario';
import { AgendamentoService } from '@/services/msAgendamento';
import { Search, X } from 'lucide-react';

const VaccineApplicationForm = ({ onCancel, onSaved, initialAnimalId = '', initialVacinaId = '', initialVeterinario = '' }) => {
  const [animal_id, setAnimalId] = useState(initialAnimalId || '');
  const [vacina_id, setVacinaId] = useState(initialVacinaId || '');
  const [veterinario, setVeterinario] = useState(initialVeterinario || '');
  const [quantidade, setQuantidade] = useState('1');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [saving, setSaving] = useState(false);
  const [vacinas, setVacinas] = useState([]);

  const [animals, setAnimals] = useState([]);
  const [animalQuery, setAnimalQuery] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [animalInlineOpen, setAnimalInlineOpen] = useState(false);
  const animalFixed = useMemo(() => {
    const value = initialAnimalId ?? '';
    return String(value).trim() !== '';
  }, [initialAnimalId]);

  const [veterinarios, setVeterinarios] = useState([]);
  const [vetQuery, setVetQuery] = useState(initialVeterinario || '');
  const [vetPickerOpen, setVetPickerOpen] = useState(false);
  const [vetInlineOpen, setVetInlineOpen] = useState(false);
  const vetDebounce = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const list = await VacinasService.listar({ ativo: true });
        const items = Array.isArray(list?.data) ? list.data : Array.isArray(list) ? list : [];
        setVacinas(items);
      } catch (error) {
        console.error('Erro ao carregar vacinas:', error);
        setVacinas([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (animalFixed) {
      setAnimalInlineOpen(false);
      return;
    }
    const hasText = Boolean((animalQuery || '').trim());
    setAnimalInlineOpen(hasText);
    if (!hasText) setAnimalId('');
  }, [animalQuery, animalFixed]);
  useEffect(() => {
    if (animalFixed) {
      setPickerOpen(false);
    }
  }, [animalFixed]);
  useEffect(() => {
    const hasText = Boolean((vetQuery || '').trim());
    setVetInlineOpen(hasText);
  }, [vetQuery]);

  useEffect(() => {
    (async () => {
      try {
        const [alist, vlist] = await Promise.all([
          ProntuarioService.listAnimais(),
          AgendamentoService.veterinariosAtivos ? AgendamentoService.veterinariosAtivos() : AgendamentoService.veterinarios(),
        ]);
        setAnimals(Array.isArray(alist) ? alist : []);
        setVeterinarios(Array.isArray(vlist) ? vlist : []);
      } catch (error) {
        console.error('Erro ao carregar animais e veterinários:', error);
        setAnimals([]);
        setVeterinarios([]);
      }
    })();
  }, []);

  useEffect(() => { if (initialAnimalId && initialAnimalId !== animal_id) setAnimalId(initialAnimalId); }, [initialAnimalId, animal_id]);
  useEffect(() => { if (initialVacinaId && initialVacinaId !== vacina_id) setVacinaId(initialVacinaId); }, [initialVacinaId, vacina_id]);
  useEffect(() => {
    if (initialVeterinario && initialVeterinario !== veterinario) {
      setVeterinario(initialVeterinario);
      setVetQuery(initialVeterinario);
    }
  }, [initialVeterinario, veterinario]);

  const animalOptions = useMemo(() => {
    const q = (animalQuery || '').toLowerCase();
    const list = (animals || []).map((a) => ({
      id: a.id,
      label: `${a.nome || a.name} - ${a.nome_tutor || ''}`.trim(),
    }));
    if (!q) return list.slice(0, 10);
    return list.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 10);
  }, [animals, animalQuery]);

  useEffect(() => {
    if (!animal_id || !animals || !animals.length) return;
    const found = animals.find((a) => String(a.id) === String(animal_id));
    if (found) {
      const label = `${found.nome || found.name} - ${found.nome_tutor || ''}`.trim();
      if (label && animalQuery !== label) setAnimalQuery(label);
    }
  }, [animals, animal_id, animalQuery]);

  const selectedAnimalLabel = useMemo(() => {
    const current = (animalQuery || '').trim();
    if (current) return current;
    if (!animal_id) return '';
    const found = (animals || []).find((a) => String(a.id) === String(animal_id));
    if (found) {
      return `${found.nome || found.name} - ${found.nome_tutor || ''}`.trim();
    }
    return `#${animal_id}`;
  }, [animalQuery, animals, animal_id]);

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

  useEffect(() => {
    if (vetDebounce.current) clearTimeout(vetDebounce.current);
    vetDebounce.current = setTimeout(async () => {
      const term = (vetQuery || '').trim();
      if (!term || term.length < 2) return;
      try {
        const res = await AgendamentoService.buscarVeterinariosPorNome?.(term);
        if (Array.isArray(res) && res.length) setVeterinarios(res);
      } catch (error) {
        console.error('Erro ao buscar veterinários:', error);
      }
    }, 300);
    return () => {
      if (vetDebounce.current) clearTimeout(vetDebounce.current);
    };
  }, [vetQuery]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        animal_id: Number(animal_id),
        vacina_id: Number(vacina_id),
        veterinario,
        quantidade: Number(quantidade),
        data: data ? new Date(data).toISOString() : undefined,
        local: local || undefined,
        observacoes: observacoes || undefined,
      };
      if (!payload.animal_id) {
        alert('Selecione um animal da lista.');
        setSaving(false);
        return;
      }
      if (!payload.vacina_id) {
        alert('Selecione a vacina.');
        setSaving(false);
        return;
      }
      await VacinasService.criarAplicacao(payload);
      onSaved?.();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || 'Erro ao registrar aplicação');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {animalFixed && (
        <div className="text-sm text-gray-600">
          Aplicando para: <span className="font-medium">{selectedAnimalLabel}</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!animalFixed && (
          <div className="space-y-1 relative">
            <label className="block text-sm">Animal*</label>
            <div className="relative flex items-center gap-2">
              <Input
                placeholder="Buscar por nome do animal ou tutor"
                value={animalQuery}
                onChange={(e) => { setAnimalQuery(e.target.value); }}
                className="flex-1"
                required
              />
              <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
                <Search className="h-4 w-4 mr-1" /> Pesquisar
              </Button>
            </div>
            {animalInlineOpen && (animalQuery || '').trim() && (
              <div className="absolute z-20 mt-1 w-[calc(100%-3rem)] bg-white border rounded shadow max-h-64 overflow-auto">
                {animalOptions.length === 0 ? (
                  <div className="px-2 py-2 text-sm text-gray-500">Nenhum animal encontrado</div>
                ) : (
                  animalOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setAnimalId(String(opt.id)); setAnimalQuery(opt.label); setAnimalInlineOpen(false); }}
                      className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                    >
                      {opt.label}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
        <div className="relative">
          <label className="block text-sm mb-1">Vacina*</label>
          <select className="w-full border rounded px-3 py-2" value={vacina_id} onChange={(e) => setVacinaId(e.target.value)} required>
            <option value="">Selecione</option>
            {vacinas.map((v) => (
              <option key={v.id} value={v.id}>{v.nome} </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Veterinário*</label>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Buscar por nome do veterinario"
              value={vetQuery}
              onChange={(e) => { setVetQuery(e.target.value); setVeterinario(e.target.value); }}
              className="flex-1"
              required
            />
            <Button type="button" variant="outline" onClick={() => setVetPickerOpen(true)}>
              <Search className="h-4 w-4 mr-1" /> Pesquisar
            </Button>
          </div>
        </div>
        {vetInlineOpen && (vetQuery || '').trim() && (
          <div className="mt-1 w-full bg-white border rounded shadow max-h-64 overflow-auto">
            {veterinarianOptions.length === 0 ? (
              <div className="px-2 py-2 text-sm text-gray-500">Nenhum veterinário encontrado</div>
            ) : (
              veterinarianOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => { setVeterinario(opt.name); setVetQuery(opt.name); setVetInlineOpen(false); }}
                  className="w-full text-left px-2 py-2 hover:bg-gray-50 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{opt.name}</div>
                      {opt.subtitle && <div className="text-xs text-gray-500">{opt.subtitle}</div>}
                    </div>

                  </div>
                </button>
              ))
            )}
          </div>
        )}
        <div>
          <label className="block text-sm mb-1">Quantidade*</label>
          <Input type="number" min="0.001" step="0.001" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Data</label>
          <Input type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Local</label>
          <Input value={local} onChange={(e) => setLocal(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="block text-sm mb-1">Observações</label>
        <Textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} rows={3} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
          {saving ? 'Salvando...' : 'Registrar Aplicação'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
      {!animalFixed && pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setPickerOpen(false)}>
          <div
            className="absolute inset-0 md:inset-auto md:top-20 md:bottom-20 md:left-1/2 md:-translate-x-1/2 md:w-[720px] bg-white md:rounded shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b">
              <div className="flex items-center gap-2 w-full">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Buscar por nome do animal ou tutor"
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
              {animalOptions.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhum animal encontrado.</p>
              ) : (
                <div className="divide-y">
                  {animalOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAnimalId(String(opt.id));
                        setAnimalQuery(opt.label);
                        setPickerOpen(false);
                      }}
                      className="w-full text-left py-2 px-2 hover:bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">{opt.label}</div>

                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {vetPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setVetPickerOpen(false)}>
          <div
            className="absolute inset-0 md:inset-auto md:top-24 md:bottom-24 md:left-1/2 md:-translate-x-1/2 md:w-[640px] bg-white md:rounded shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b">
              <div className="flex items-center gap-2 w-full">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Buscar por nome do veterinario"
                  value={vetQuery}
                  onChange={(e) => setVetQuery(e.target.value)}
                  className="flex-1"
                />
              </div>
              <Button variant="outline" className="ml-2" onClick={() => setVetPickerOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-3 overflow-auto max-h-[65vh]">
              {veterinarianOptions.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhum veterinario encontrado.</p>
              ) : (
                <div className="divide-y">
                  {veterinarianOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setVeterinario(opt.name);
                        setVetQuery(opt.name);
                        setVetPickerOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-gray-50 ${vetQuery === opt.name ? 'bg-green-50' : ''
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{opt.name}</div>
                          {opt.subtitle && <div className="text-xs text-gray-500">{opt.subtitle}</div>}
                        </div>

                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

export default VaccineApplicationForm;

