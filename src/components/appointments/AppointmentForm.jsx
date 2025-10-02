import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AgendamentoService } from "@/services/msAgendamento";
import { ProntuarioService } from "@/services/msProntuario";

const toLocalDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
};

const nowLocalDateTimeInput = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};


const formatLocalDateTimeForPayload = (value) => {
  if (!value) return "";
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?$/.exec(value);
  if (match) {
    return `${match[1]}${match[2] || ":00"}`;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  const pad = (n) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
};

const AppointmentForm = ({ onCancel, onSaved, initialData = null }) => {
  const isEditing = Boolean(initialData?.id);

  const [animalId, setAnimalId] = useState(initialData?.animalId ? String(initialData.animalId) : "");
  const [veterinarioId, setVeterinarioId] = useState(initialData?.veterinarioId ? String(initialData.veterinarioId) : "");
  const [dataHora, setDataHora] = useState(initialData?.dataHora ? toLocalDateTimeInput(initialData.dataHora) : "");
  const [tipo, setTipo] = useState(initialData?.tipo || "ROTINA");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [veterinarios, setVeterinarios] = useState([]);
  const [vetQuery, setVetQuery] = useState(initialData?.veterinarioNome || "");
  const [vetPickerOpen, setVetPickerOpen] = useState(false);
  const [vetInlineOpen, setVetInlineOpen] = useState(false);
  const vetDebounce = useRef(null);

  const [animals, setAnimals] = useState([]);
  const [animalQuery, setAnimalQuery] = useState(initialData?.animalNomeTutor || "");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [animalInlineOpen, setAnimalInlineOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [vlist, alist] = await Promise.all([
          AgendamentoService.veterinariosAtivos(),
          ProntuarioService.listAnimais(),
        ]);
        setVeterinarios(Array.isArray(vlist) ? vlist : []);
        setAnimals(Array.isArray(alist) ? alist : []);
      } catch (error) {
        console.error('Erro ao carregar veterinários e animais:', error);
        setVeterinarios([]);
        setAnimals([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (!initialData) return;
    setAnimalId(initialData.animalId ? String(initialData.animalId) : "");
    setVeterinarioId(initialData.veterinarioId ? String(initialData.veterinarioId) : "");
    setDataHora(initialData.dataHora ? toLocalDateTimeInput(initialData.dataHora) : "");
    setTipo(initialData.tipo || "ROTINA");
    setVetQuery(initialData.veterinarioNome || "");
    setAnimalQuery(initialData.animalNomeTutor || "");
    setVetPickerOpen(false);
    setPickerOpen(false);
  }, [initialData]);

  useEffect(() => {
    if (vetDebounce.current) clearTimeout(vetDebounce.current);
    vetDebounce.current = setTimeout(async () => {
      const term = vetQuery.trim();
      if (!term || term.length < 2) return;
      try {
        const res = await AgendamentoService.buscarVeterinariosPorNome(term);
        if (Array.isArray(res) && res.length) setVeterinarios(res);
      } catch (error) {
        console.error('Erro ao pesquisar veterinários:', error);
}
    }, 300);
    return () => {
      if (vetDebounce.current) clearTimeout(vetDebounce.current);
    };
  }, [vetQuery]);

  const veterinarianOptions = useMemo(() => {
    const list = (veterinarios || []).map((v) => {
      const name = v.nome || "Sem nome";
      const subtitle = v.especialidade || "";
      const search = `${name} ${subtitle} ${v.cpf || ""} ${v.id}`.toLowerCase();
      return {
        id: v.id,
        name,
        subtitle,
        label: subtitle ? `${name} (${subtitle})` : name,
        search,
      };
    });
    const query = (vetQuery || "").trim().toLowerCase();
    if (!query) return list.slice(0, 10);
    return list.filter((opt) => opt.search.includes(query)).slice(0, 10);
  }, [veterinarios, vetQuery]);

  const animalOptions = useMemo(() => {
    const q = (animalQuery || "").toLowerCase();
    const list = (animals || []).map((a) => ({
      id: a.id,
      label: `${a.nome || a.name} - ${a.nome_tutor || ""}`.trim(),
      tutor: a.nome_tutor || a?.owner?.name || "",
      nome: a.nome || a.name,
    }));
    if (!q) return list.slice(0, 10);
    return list.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 10);
  }, [animals, animalQuery]);

  useEffect(() => {
    const hasText = Boolean((animalQuery || '').trim());
    setAnimalInlineOpen(hasText);
    if (!hasText) setAnimalId('');
  }, [animalQuery]);
  useEffect(() => {
    const hasText = Boolean((vetQuery || '').trim());
    setVetInlineOpen(hasText);
  }, [vetQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!animalId || !veterinarioId || !dataHora) {
      alert("Selecione animal, veterinário e data/hora");
      return;
    }

    const selected = new Date(dataHora);
    const now = new Date();
    if (selected.getTime && selected.getTime() < now.getTime()) {
      setFieldErrors({ dataHora: ["Data e hora devem ser futuras"] });
      setError("Corrija os campos destacados");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        animalId: Number(animalId),
        veterinarioId: Number(veterinarioId),
        dataHora: formatLocalDateTimeForPayload(dataHora),
        tipo,
      };

      if (isEditing && initialData?.id) {
        await AgendamentoService.atualizar(initialData.id, payload);
      } else {
        await AgendamentoService.agendar(payload);
      }
      setError("");
      setFieldErrors({});
      onSaved?.({ ...payload, id: initialData?.id || null });
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data || {};
      const apiMessage = data?.message || err?.message || "Erro ao salvar consulta";
      const apiFieldErrors = data?.fieldErrors || {};

      if (status === 409) {
        setError("Já existe uma consulta para este veterinário neste horário.");
      } else if (status === 400) {

        setError(apiMessage || "Dados inválidos");
      } else if (status === 401) {
        setError("Sessão expirada. Faça login novamente.");
      } else {
        setError(apiMessage);
      }

      setFieldErrors(apiFieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const renderVeterinarianOption = (opt) => (
    <button
      key={opt.id}
      type="button"
      onClick={() => {
        setVeterinarioId(String(opt.id));
        setVetQuery(opt.name);
        setVetPickerOpen(false);
      }}
      className={`w-full text-left px-3 py-2 hover:bg-gray-50 ${
        String(veterinarioId) === String(opt.id) ? "bg-green-50" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-gray-900">{opt.name}</div>
          {opt.subtitle && <div className="text-xs text-gray-500">{opt.subtitle}</div>}
        </div>
        
      </div>
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-sm text-red-600">{error}</div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1 relative">
          <label className="block text-sm">Animal</label>
          <div className="relative flex items-center gap-2">
            <Input
              placeholder="Buscar por nome do animal ou tutor"
              value={animalQuery}
              onChange={(e) => setAnimalQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
              <Search className="h-4 w-4 mr-1" /> Pesquisar
            </Button>
          </div>
          {animalInlineOpen && (animalQuery || '').trim() && (
            <div className="absolute z-20 mt-1 w-[calc(100%-3rem)] bg-white border rounded shadow max-h-64 overflow-auto">
              {animalOptions.length === 0 ? (
                <div className="px-2 py-2 text-sm text-gray-500">Nenhum animal encontrado.</div>
              ) : (
                animalOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAnimalId(String(opt.id));
                      setAnimalQuery(opt.label);
                      setAnimalInlineOpen(false);
                    }}
                    className="w-full text-left py-2 px-2 hover:bg-gray-50 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium">{opt.label}</div>
                      
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="space-y-1 relative">
          <label className="block text-sm">Veterinário</label>
          <div className="relative flex items-center gap-2">
            <Input
              placeholder="Buscar por nome do veterinário"
              value={vetQuery}
              onChange={(e) => setVetQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => setVetPickerOpen(true)}>
              <Search className="h-4 w-4 mr-1" /> Pesquisar
            </Button>
          </div>
          {vetInlineOpen && (vetQuery || '').trim() && (
            <div className="absolute z-20 mt-1 w-[calc(100%-3rem)] bg-white border rounded shadow max-h-64 overflow-auto">
              {veterinarianOptions.length === 0 ? (
                <div className="px-2 py-2 text-sm text-gray-500">Nenhum veterinário encontrado.</div>
              ) : (
                veterinarianOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setVeterinarioId(String(opt.id));
                      setVetQuery(opt.name);
                      setVetInlineOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm"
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
        </div>

        <div>
          <label className="block text-sm mb-1">Data e Hora</label>
          <Input
            value={dataHora}
            onChange={(e) => {
              setDataHora(e.target.value);
              if (fieldErrors?.dataHora) {
                setFieldErrors((prev) => ({ ...prev, dataHora: undefined }));
              }
            }}
            type="datetime-local"
            min={nowLocalDateTimeInput()}
            required
          />
          {Array.isArray(fieldErrors?.dataHora) && fieldErrors.dataHora[0] && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.dataHora[0]}</p>
          )}
        </div>
        <div>
          <label className="block text-sm mb-1">Tipo</label>
          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ROTINA">Rotina</SelectItem>
              <SelectItem value="EMERGENCIA">Emergência</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
          {saving ? "Salvando..." : isEditing ? "Atualizar" : "Agendar"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>

      {pickerOpen && (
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
                  placeholder="Buscar por nome do veterinário"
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
                <p className="text-sm text-gray-500">Nenhum veterinário encontrado.</p>
              ) : (
                <div className="divide-y">
                  {veterinarianOptions.map(renderVeterinarianOption)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

export default AppointmentForm;