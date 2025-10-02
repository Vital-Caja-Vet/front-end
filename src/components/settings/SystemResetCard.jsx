import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SystemService } from '@/services/system';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';

const ADMIN_PASSWORD = '@admin@admin';

const SystemResetCard = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logs, setLogs] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);

  const resetState = () => {
    setPassword('');
    setLogs([]);
    setProcessing(false);
    setError('');
    setCompleted(false);
  };

  const handleOpenChange = (open) => {
    if (!open && !processing) {
      setDialogOpen(false);
      resetState();
    } else if (open && !processing) {
      setDialogOpen(true);
    }
  };

  const appendLog = (entry) => {
    setLogs((prev) => [
      ...prev,
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      },
    ]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (processing) return;
    if (password.trim() !== ADMIN_PASSWORD) {
      setError('Senha inválida.');
      return;
    }

    setProcessing(true);
    setError('');
    setLogs([]);
    setCompleted(false);

    try {
      const results = await SystemService.resetAll((entry) => appendLog(entry), password);
      let hasFailure = results.some((item) => item.ok === false);

      if (hasFailure) {
        appendLog({ type: 'info', message: 'Tentando fallback (limpeza via APIs)...' });
        const fallback = await SystemService.nukeAll((entry) => appendLog(entry));
        hasFailure = fallback.some((item) => item.ok === false);
      }

      if (hasFailure) {
        setError('Nem todas as limpezas foram concluídas. Verifique o log.');
      } else {
        setCompleted(true);
      }
    } catch (err) {
      const message = err?.message || 'Falha desconhecida durante o reset.';
      setError(message);
      appendLog({ type: 'error', message });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hard reset do sistema</CardTitle>
        <CardDescription>
          Reinicia dados e tabelas dos microsserviços. Use apenas em ambientes de teste.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" onClick={() => handleOpenChange(true)}>
          Executar hard reset
        </Button>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Confirmar hard reset</DialogTitle>
              <DialogDescription>
                <span className="flex items-start gap-2 text-sm text-gray-700">
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                  Esta ação limpa bases de dados e reinicia todos os microsserviços configurados.
                </span>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="system-reset-password">Senha de administrador</Label>
              <div className="relative">
                <Input
                  id="system-reset-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Informe @admin@admin"
                  required
                  disabled={processing}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  disabled={processing}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {error && !processing && !completed && (
                <p className="text-sm text-red-600">{error}</p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase text-gray-500">Log</p>
              <div className="max-h-40 overflow-auto rounded border bg-gray-50 p-3 text-sm space-y-1">
                {logs.length === 0 && (
                  <p className="text-gray-500">Aguardando execução...</p>
                )}
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className={
                      log.type === 'error'
                        ? 'text-red-600'
                        : log.type === 'success'
                          ? 'text-green-700'
                          : 'text-gray-700'
                    }
                  >
                    {log.message}
                  </div>
                ))}
              </div>
              {completed && (
                <p className="text-sm text-green-700">Hard reset finalizado com sucesso.</p>
              )}
              {error && processing && (
                <p className="text-sm text-red-600">{error}</p>
              )}
            </div>

            <DialogFooter className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={processing}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-red-600 hover:bg-red-700" disabled={processing}>
                {processing ? 'Executando...' : 'Resetar agora'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default SystemResetCard;




