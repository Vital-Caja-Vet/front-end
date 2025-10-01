import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { VacinasService } from '@/services/msVacinas';

const initial = {
  nome: '', fabricante: '', lote: '', data_validade: '', quantidade_estoque: '', tipo: '', unidade: '', valor: '', observacoes: ''
};

const VaccineForm = ({ onCancel, onSaved }) => {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nome: form.nome,
        fabricante: form.fabricante,
        lote: form.lote,
        data_validade: form.data_validade,
        quantidade_estoque: form.quantidade_estoque ? Number(form.quantidade_estoque) : undefined,
        tipo: form.tipo || undefined,
        unidade: form.unidade || undefined,
        valor: form.valor ? Number(form.valor) : undefined,
        observacoes: form.observacoes || undefined,
      };
      await VacinasService.criar(payload);
      onSaved?.();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || 'Erro ao salvar vacina');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">Nome*</label>
          <Input name="nome" value={form.nome} onChange={onChange} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Fabricante*</label>
          <Input name="fabricante" value={form.fabricante} onChange={onChange} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Lote*</label>
          <Input name="lote" value={form.lote} onChange={onChange} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Data de Validade*</label>
          <Input type="date" name="data_validade" value={form.data_validade} onChange={onChange} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Quantidade em estoque</label>
          <Input type="number" min="0" name="quantidade_estoque" value={form.quantidade_estoque} onChange={onChange} />
        </div>
        <div>
          <label className="block text-sm mb-1">Tipo</label>
          <Input name="tipo" value={form.tipo} onChange={onChange} />
        </div>
        <div>
          <label className="block text-sm mb-1">Unidade</label>
          <Input name="unidade" value={form.unidade} onChange={onChange} />
        </div>
        <div>
          <label className="block text-sm mb-1">Valor</label>
          <Input type="number" step="0.01" min="0" name="valor" value={form.valor} onChange={onChange} />
        </div>
      </div>
      <div>
        <label className="block text-sm mb-1">Observações</label>
        <Textarea name="observacoes" value={form.observacoes} onChange={onChange} rows={3} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
          {saving ? 'Salvando...' : 'Cadastrar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
};

export default VaccineForm;

