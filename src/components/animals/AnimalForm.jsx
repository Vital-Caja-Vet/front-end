import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ProntuarioService } from '@/services/msProntuario';

const initialState = {
  nome: '',
  especie: '',
  raca: '',
  idade: '',
  sexo: '',
  cor: '',
  nome_tutor: '',
  cpf_tutor: '',
  telefone_tutor: '',
  email_tutor: '',
  endereco_tutor: '',
  observacoes: '',
};

const AnimalForm = ({ animal = null, onCancel, onSaved }) => {
  const [form, setForm] = useState(initialState);
  const [saving, setSaving] = useState(false);
  const isEdit = !!animal?.id;

  useEffect(() => {
    if (animal) {
      setForm({
        nome: animal.nome || animal.name || '',
        especie: animal.especie || animal.species || '',
        raca: animal.raca || animal.breed || '',
        idade: animal.idade ?? animal.age ?? '',
        sexo: animal.sexo || animal.gender || '',
        cor: animal.cor || animal.color || '',
        nome_tutor: animal.nome_tutor || animal?.owner?.name || '',
        cpf_tutor: animal.cpf_tutor || '',
        telefone_tutor: animal.telefone_tutor || animal?.owner?.phone || '',
        email_tutor: animal.email_tutor || animal?.owner?.email || '',
        endereco_tutor: animal.endereco_tutor || animal?.owner?.address || '',
        observacoes: animal.observacoes || '',
      });
    } else {
      setForm(initialState);
    }
  }, [animal]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        const payload = {
          nome: form.nome,
          raca: form.raca,
          idade: form.idade ? Number(form.idade) : null,
          sexo: form.sexo,
          cor: form.cor,
          telefone_tutor: form.telefone_tutor,
          email_tutor: form.email_tutor,
          endereco_tutor: form.endereco_tutor,
          observacoes: form.observacoes,
        };
        await ProntuarioService.updateAnimal(animal.id, payload);
      } else {
        const payload = {
          nome: form.nome,
          especie: form.especie,
          raca: form.raca || undefined,
          idade: form.idade ? Number(form.idade) : undefined,
          sexo: form.sexo || undefined,
          cor: form.cor || undefined,
          nome_tutor: form.nome_tutor,
          cpf_tutor: form.cpf_tutor,
          telefone_tutor: form.telefone_tutor || undefined,
          email_tutor: form.email_tutor || undefined,
          endereco_tutor: form.endereco_tutor || undefined,
          observacoes: form.observacoes || undefined,
        };
        await ProntuarioService.createAnimal(payload);
      }
      onSaved?.();
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Erro ao salvar';
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">Nome do Animal*</label>
          <Input name="nome" value={form.nome} onChange={onChange} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Espécie{!isEdit && '*'}</label>
          <Input name="especie" value={form.especie} onChange={onChange} required={!isEdit} disabled={isEdit} />
        </div>
        <div>
          <label className="block text-sm mb-1">Raça</label>
          <Input name="raca" value={form.raca} onChange={onChange} />
        </div>
        <div>
                    <label className="block text-sm mb-1">Sexo</label>
          <Select value={form.sexo || ''} onValueChange={(v) => setForm((s) => ({ ...s, sexo: v }))}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Macho">Macho</SelectItem>
              <SelectItem value="Fêmea">Fêmea</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-sm mb-1">Idade</label>
          <Input name="idade" value={form.idade} onChange={onChange} type="number" min="0" />
        </div>
        {/* Peso removido do cadastro; será registrado apenas nas consultas */}
        <div>
          <label className="block text-sm mb-1">Cor</label>
          <Input name="cor" value={form.cor} onChange={onChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">Nome do Tutor*</label>
          <Input name="nome_tutor" value={form.nome_tutor} onChange={onChange} required={!isEdit} disabled={isEdit} />
        </div>
        <div>
          <label className="block text-sm mb-1">CPF do Tutor*</label>
          <Input name="cpf_tutor" value={form.cpf_tutor} onChange={onChange} required={!isEdit} disabled={isEdit} />
        </div>
        <div>
          <label className="block text-sm mb-1">Telefone</label>
          <Input name="telefone_tutor" value={form.telefone_tutor} onChange={onChange} />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <Input name="email_tutor" value={form.email_tutor} onChange={onChange} type="email" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm mb-1">Endereço</label>
          <Textarea name="endereco_tutor" value={form.endereco_tutor} onChange={onChange} rows={3} />
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">Observações</label>
        <Textarea name="observacoes" value={form.observacoes} onChange={onChange} rows={4} />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
          {saving ? 'Salvando...' : (isEdit ? 'Salvar Alterações' : 'Cadastrar Animal')}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
};

export default AnimalForm;



