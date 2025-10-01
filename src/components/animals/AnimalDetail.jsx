import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, PawPrint, User, Phone, Mail, MapPin, Calendar, Weight, Palette, FileText, Syringe, Plus, Image as ImageIcon, X, ZoomIn } from 'lucide-react';
import { formatAgePt } from '@/lib/formatters';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ProntuarioService } from '@/services/msProntuario';
import { VacinasService } from '@/services/msVacinas';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import VaccineApplicationForm from '@/components/vaccines/VaccineApplicationForm';

const AnimalDetail = ({ animal, onBack, onEdit, onAddConsulta }) => {
  const data = animal ?? {};

  const formatDate = (value) => {
    try { return format(new Date(value), 'dd/MM/yyyy', { locale: ptBR }); } catch { return '-'; }
  };

  const basic = useMemo(() => ({
    id: data.id,
    name: data.nome || data.name || '-',
  }), [data]);

  const details = useMemo(() => ({
    breed: data.raca || data.breed || '-',
    species: data.especie || data.species || '-',
    gender: data.sexo || data.gender || '-',
    age: data.idade ?? data.age ?? '-',
    // Peso removido da visão geral; será mostrado apenas no histórico de consultas
    color: data.cor || data.color || '-',
    status: data.ativo === false ? 'Inativo' : 'Ativo',
    registrationDate: data.data_cadastro || data.registrationDate || null,
    observacoes: data.observacoes || data.observations || "",
    owner: {
      name: data.nome_tutor || data?.owner?.name || '-',
      phone: data.telefone_tutor || data?.owner?.phone || '-',
      email: data.email_tutor || data?.owner?.email || '-',
      address: data.endereco_tutor || data?.owner?.address || '-',
    },
  }), [data]);

  const [historico, setHistorico] = useState({ consultas: [], total_consultas: 0 });
  const [apps, setApps] = useState([]);
  const [loadingHist, setLoadingHist] = useState(false);
  const [loadingApps, setLoadingApps] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!basic.id) { setHistorico({ consultas: [], total_consultas: 0 }); return; }
      setLoadingHist(true);
      try {
        const h = await ProntuarioService.historicoAnimal(basic.id);
        setHistorico({
          consultas: Array.isArray(h?.consultas) ? h.consultas : [],
          total_consultas: h?.total_consultas || 0,
        });
      } catch { setHistorico({ consultas: [], total_consultas: 0 }); }
      finally { setLoadingHist(false); }
    };
    load();
  }, [basic.id]);

  useEffect(() => {
    const loadApps = async () => {
      if (!basic.id) { setApps([]); return; }
      setLoadingApps(true);
      try {
        const data = await VacinasService.historicoPorAnimal(basic.id);
        const items = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
        setApps(items);
      } catch { setApps([]); } finally { setLoadingApps(false); }
    };
    loadApps();
  }, [basic.id]);

  const renderImagens = (lista) => {
    if (!Array.isArray(lista) || lista.length === 0) return null;
    return (
      <div className="space-y-1">
        <span className="font-medium">Imagens/Exames:</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-1">
          {lista.map((url, idx) => {
            const u = String(url || '').trim();
            const isInlineImg = /^data:image\//i.test(u);
            const isKnownImg = /\.(png|jpg|jpeg|gif)(\?|$)/i.test(u);
            return (
              <div key={`${u}-${idx}`} className="border rounded p-2">
                {isInlineImg || isKnownImg ? (
                  <div className="relative group inline-block">
                    <img src={u} alt={`Exame ${idx + 1}`} className="w-24 h-24 md:w-28 md:h-28 object-cover rounded" />
                    <button
                      type="button"
                      onClick={() => setPreviewUrl(u)}
                      className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity rounded cursor-zoom-in"
                      aria-label="Ampliar imagem"
                    >
                      <ZoomIn className="text-white h-6 w-6" />
                    </button>
                  </div>
                ) : (
                  <a href={u} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center">
                    <ImageIcon className="h-4 w-4 mr-1" /> Abrir imagem/exame
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPreview = () => (
    previewUrl ? (
      <div className="fixed inset-0 bg-black/80 z-50 grid place-items-center" onClick={() => setPreviewUrl(null)}>
        <div className="absolute top-4 right-4">
          <Button variant="outline" className="bg-white/90" onClick={(e) => { e.stopPropagation(); setPreviewUrl(null); }}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        {/* Exibe automaticamente ajustada à tela (sem botões extras) */}
        <img src={previewUrl} alt="Preview" className="block max-w-[95vw] max-h-[95vh] object-contain" onClick={(e) => e.stopPropagation()} />
      </div>
    ) : null
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{basic.name}</h2>
            <p className="text-gray-600">{details.breed} | {details.species}</p>
          </div>
        </div>
        {/* Botões removidos a pedido: sem Editar e sem Nova Consulta nesta tela */}
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informações Gerais</TabsTrigger>
          <TabsTrigger value="history">Histórico Médico</TabsTrigger>
          <TabsTrigger value="vaccines">Vacinas</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center"><PawPrint className="mr-2 h-5 w-5" />Dados do Animal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium text-gray-500">Espécie</label><p className="text-gray-900">{details.species}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">Raça</label><p className="text-gray-900">{details.breed}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">Sexo</label><p className="text-gray-900">{details.gender}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">Idade</label><p className="text-gray-900 flex items-center"><Calendar className="mr-1 h-3 w-3" />{formatAgePt(details.age)}</p></div>
                  {null}
                  <div><label className="text-sm font-medium text-gray-500">Cor</label><p className="text-gray-900 flex items-center"><Palette className="mr-1 h-3 w-3" />{details.color}</p></div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1"><Badge className={details.status === 'Ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{details.status}</Badge></div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Data de Cadastro</label>
                  <p className="text-gray-900">{details.registrationDate ? formatDate(details.registrationDate) : '-'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Observações</label>
                  <p className="text-gray-900 whitespace-pre-wrap">{details.observacoes || "Nenhuma"}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5" />Dados do Tutor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium text-gray-500">Nome</label><p className="text-gray-900">{details.owner.name}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">Telefone</label><p className="text-gray-900 flex items-center"><Phone className="mr-1 h-3 w-3" />{details.owner.phone}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">E-mail</label><p className="text-gray-900 flex items-center"><Mail className="mr-1 h-3 w-3" />{details.owner.email}</p></div>
                  <div><label className="text-sm font-medium text-gray-500">Endereço</label><p className="text-gray-900 flex items-center"><MapPin className="mr-1 h-3 w-3" />{details.owner.address}</p></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><FileText className="mr-2 h-5 w-5" />Histórico</CardTitle>
              <CardDescription>Consultas registradas</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingHist ? (
                <div className="space-y-2 animate-pulse">{Array.from({ length: 4 }).map((_, i) => (<div key={`sk-hist-${i}`} className="h-12 w-full bg-gray-100 rounded" />))}</div>
              ) : historico.consultas.length > 0 ? (
                <div className="space-y-4">
                  {historico.consultas.map((c) => (
                    <div key={c.id} className="border-l-4 border-green-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-2"><h4 className="font-semibold text-gray-900">Consulta</h4><span className="text-sm text-gray-500">{c.data_consulta ? formatDate(c.data_consulta) : '-'}</span></div>
                      <div className="space-y-1 text-sm">
                        {typeof c.peso_consulta !== 'undefined' && c.peso_consulta !== null && (<p><span className="font-medium">Peso (kg):</span> {c.peso_consulta}</p>)}
                        {c.agendamento_id && (<p><span className="font-medium">Agendamento vinculado:</span> #{c.agendamento_id}</p>)}
                        {c.diagnostico && (<p><span className="font-medium">Diagnóstico:</span> {c.diagnostico}</p>)}
                        {c.tratamento && (<p><span className="font-medium">Tratamento:</span> {c.tratamento}</p>)}
                        {c.cirurgias && (<p><span className="font-medium">Cirurgias:</span> {c.cirurgias}</p>)}
                        <p><span className="font-medium">Observacoes:</span> {c.observacoes || 'Nenhuma'}</p>
                        {renderImagens(c.imagens_exames)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (<p className="text-gray-500 text-center py-8">Nenhum registro médico encontrado.</p>)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vaccines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><Syringe className="mr-2 h-5 w-5" />Carteira de Vacinação</CardTitle>
              <CardDescription>Histórico de vacinas aplicadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end pb-2">
                <Button size="sm" variant="outline" onClick={() => setApplyOpen(true)}><Plus className="h-3 w-3 mr-1" /> Aplicar Vacina</Button>
              </div>
              {loadingApps ? (
                <div className="space-y-3 animate-pulse">{Array.from({ length: 3 }).map((_, i) => (<div key={`sk-app-${i}`} className="h-14 w-full bg-gray-100 rounded" />))}</div>
              ) : apps && apps.length > 0 ? (
                <div className="space-y-4">
                  {apps.map((ap) => (
                    <div key={ap.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2"><h4 className="font-semibold text-gray-900">Vacina #{ap.vacina_id}</h4><Badge variant="outline">Aplicada em {ap.data_aplicacao ? formatDate(ap.data_aplicacao) : '-'}</Badge></div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium">Veterinário:</span> {ap.veterinario || '-'}</p>
                        <p><span className="font-medium">Quantidade:</span> {ap.quantidade}</p>
                        {ap.local && <p><span className="font-medium">Local:</span> {ap.local}</p>}
                        <p><span className="font-medium">Observacoes:</span> {ap.observacoes || 'Nenhuma'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (<p className="text-gray-500 text-center py-8">Nenhuma vacina registrada.</p>)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aplicar vacina</DialogTitle>
            <DialogDescription>Registre uma aplicação para {basic.name} (#{basic.id}).</DialogDescription>
          </DialogHeader>
          <VaccineApplicationForm
            initialAnimalId={basic.id}
            onCancel={() => setApplyOpen(false)}
            onSaved={async () => {
              setApplyOpen(false);
              try {
                const data = await VacinasService.historicoPorAnimal(basic.id);
                const items = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
                setApps(items);
              } catch (e) { void e; }
            }}
          />
        </DialogContent>
      </Dialog>

      {renderPreview()}
    </div>
  );
};

export default AnimalDetail;


