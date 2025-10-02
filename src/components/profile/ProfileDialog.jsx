import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff } from 'lucide-react';

const ProfileDialog = ({ open, onOpenChange }) => {
  const { user, sendRecoveryEmail, validateRecoveryCode, recoveryPassword } = useAuth();

  const [tab, setTab] = useState('perfil');

  const [recoveryStep, setRecoveryStep] = useState('start');
  const [recovery, setRecovery] = useState({
    email: user?.email || '',
    code: '',
    new_password: '',
    confirm_new_password: '',
  });
  const [showResetPassword, setShowResetPassword] = useState({ new: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const resetFeedback = () => { setError(''); setSuccess(''); };
  const toggleResetVisibility = (field) => () => setShowResetPassword((prev) => ({ ...prev, [field]: !prev[field] }));

  const handleSendRecoveryEmail = async (e) => {
    e?.preventDefault?.();
    resetFeedback(); setLoading(true);
    try {
      await sendRecoveryEmail({ email: recovery.email });
      setSuccess('E-mail enviado! Verifique sua caixa de entrada.');
      setRecoveryStep('validate');
    } catch (err) {
      const msg = err?.response?.status === 409 ? 'E-mail inválido. Verifique seu e-mail.' : 'Falha ao enviar e-mail.';
      setError(msg);
    } finally { setLoading(false); }
  };

  const handleValidateCode = async (e) => {
    e?.preventDefault?.();
    resetFeedback(); setLoading(true);
    try {
      const res = await validateRecoveryCode({ email: recovery.email, code: recovery.code });
      const recToken = typeof res === 'string' ? res : (res?.temporary_token ?? res?.token ?? res?.access ?? res?.key ?? null);
      if (!recToken) { 
        setError('Não foi possível obter o token temporário. Tente novamente.'); 
        return; 
      }
      try { 
        localStorage.setItem('recovery_token', recToken); 
      } catch (error) {
        console.error('Erro ao salvar token de recuperação:', error);
      }
      setRecoveryStep('reset');
    } catch (error) {
      console.error('Erro ao validar código de recuperação:', error);
      setError('Código inválido e/ou expirado.');
    } finally { setLoading(false); }
  };

  const handleRecoveryPassword = async (e) => {
    e?.preventDefault?.();
    resetFeedback(); setLoading(true);
    try {
      await recoveryPassword({
        code: recovery.code,
        new_password: recovery.new_password,
        confirm_new_password: recovery.confirm_new_password,
      });
      setSuccess('Senha redefinida com sucesso!');
      try { 
        localStorage.removeItem('recovery_token'); 
        localStorage.removeItem('recovery_token_expires'); 
      } catch (error) {
        console.error('Erro ao remover tokens de recuperação:', error);
      }
      setRecoveryStep('start');
      setRecovery((prev) => ({ ...prev, code: '', new_password: '', confirm_new_password: '' }));
    } catch (err) {
      const s = err?.response?.status;
      if (s === 401) setError('Token inválido ou ausente.');
      else if (s === 403) setError('Sem permissão. Código inválido.');
      else setError('Falha ao redefinir a senha.');
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Meu Perfil</DialogTitle>
          <DialogDescription>Dados da conta e redefinição de senha</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="perfil" value={tab} onValueChange={setTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="perfil">Perfil</TabsTrigger>
            <TabsTrigger value="senha">Redefinir Senha</TabsTrigger>
          </TabsList>

          <TabsContent value="perfil">
            <div className="space-y-3">
              <div>
                <Label>Nome</Label>
                <Input value={user?.name || ''} readOnly disabled />
              </div>
              <div>
                <Label>E-mail</Label>
                <Input value={user?.email || ''} readOnly disabled />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="senha">
            <div className="space-y-4">
              {recoveryStep === 'start' && (
                <form onSubmit={handleSendRecoveryEmail} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="prof_rec_email">E-mail</Label>
                    <Input 
                      id="prof_rec_email" 
                      type="email" 
                      value={recovery.email} 
                      onChange={(e) => setRecovery({ ...recovery, email: e.target.value })} 
                      required 
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {success && (
                    <Alert>
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}
                  <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={loading}>
                    {loading ? 'Enviando...' : 'Enviar e-mail de recuperação'}
                  </Button>
                </form>
              )}

              {recoveryStep === 'validate' && (
                <form onSubmit={handleValidateCode} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="prof_val_email">E-mail</Label>
                    <Input 
                      id="prof_val_email" 
                      type="email" 
                      value={recovery.email} 
                      onChange={(e) => setRecovery({ ...recovery, email: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="prof_code">Código (6 dígitos)</Label>
                    <Input 
                      id="prof_code" 
                      maxLength={6} 
                      value={recovery.code} 
                      onChange={(e) => setRecovery({ ...recovery, code: e.target.value })} 
                      required 
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {success && (
                    <Alert>
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}
                  <div className="flex items-center justify-between">
                    <button 
                      type="button" 
                      className="text-sm text-gray-700 hover:underline" 
                      onClick={() => setRecoveryStep('start')}
                    >
                      Não recebeu o e-mail?
                    </button>
                  </div>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={loading}>
                    {loading ? 'Validando...' : 'Validar código'}
                  </Button>
                </form>
              )}

              {recoveryStep === 'reset' && (
                <form onSubmit={handleRecoveryPassword} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="prof_code2">Código (6 dígitos)</Label>
                    <Input 
                      id="prof_code2" 
                      maxLength={6} 
                      value={recovery.code} 
                      onChange={(e) => setRecovery({ ...recovery, code: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="prof_new">Nova senha</Label>
                    <div className="relative">
                      <Input 
                        id="prof_new" 
                        type={showResetPassword.new ? 'text' : 'password'} 
                        value={recovery.new_password} 
                        onChange={(e) => setRecovery({ ...recovery, new_password: e.target.value })} 
                        required 
                        className="pr-10" 
                      />
                      <button 
                        type="button" 
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700" 
                        onClick={toggleResetVisibility('new')} 
                        aria-label={showResetPassword.new ? 'Ocultar senha' : 'Mostrar senha'} 
                      >
                        {showResetPassword.new ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="prof_conf">Confirmar nova senha</Label>
                    <div className="relative">
                      <Input 
                        id="prof_conf" 
                        type={showResetPassword.confirm ? 'text' : 'password'} 
                        value={recovery.confirm_new_password} 
                        onChange={(e) => setRecovery({ ...recovery, confirm_new_password: e.target.value })} 
                        required 
                        className="pr-10" 
                      />
                      <button 
                        type="button" 
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700" 
                        onClick={toggleResetVisibility('confirm')} 
                        aria-label={showResetPassword.confirm ? 'Ocultar senha' : 'Mostrar senha'} 
                      >
                        {showResetPassword.confirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {success && (
                    <Alert>
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}
                  <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={loading}>
                    {loading ? 'Salvando...' : 'Redefinir senha'}
                  </Button>
                </form>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;