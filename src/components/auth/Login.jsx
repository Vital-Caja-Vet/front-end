import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Heart, Eye, EyeOff } from 'lucide-react';

const LOGIN_LOGO_SRC = '/branding/logo.png';

const Login = () => {
  const [mode, setMode] = useState('login');
  const [loginField, setLoginField] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);
  const [showRecoveryNewPassword, setShowRecoveryNewPassword] = useState(false);
  const [showRecoveryConfirmPassword, setShowRecoveryConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasBrandLogo, setHasBrandLogo] = useState(true);
  const { login, register, sendRecoveryEmail, validateRecoveryCode, recoveryPassword } = useAuth();

  const [reg, setReg] = useState({ name: '', username: '', email: '', phone_number: '', password: '', confirm_password: '' });
  const [recoveryStep, setRecoveryStep] = useState('start');
  const [recovery, setRecovery] = useState({ email: '', code: '', new_password: '', confirm_new_password: '' });

  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    const result = await login(loginField, password);
    if (!result.success) setError(result.error);
    setLoading(false);
  };

  const handleSubmitRegister = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await register(reg);
      setSuccess('Conta criada com sucesso! Você já pode fazer login.');
      setMode('login');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Falha ao registrar. Verifique os dados.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRecoveryEmail = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await sendRecoveryEmail({ email: recovery.email });
      setSuccess('E-mail enviado! Verifique sua caixa de entrada.');
      setRecoveryStep('validate');
    } catch (err) {
      const msg = err?.response?.status === 409 ? 'E-mail inválido. Verifique seu E-mail.' : 'Falha ao enviar E-mail.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateCode = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const handleRecoveryPassword = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await recoveryPassword({
        code: recovery.code,
        new_password: recovery.new_password,
        confirm_new_password: recovery.confirm_new_password,
      });
      setSuccess('Senha redefinida com sucesso! Faça login.');
      try {
        localStorage.removeItem('recovery_token');
        localStorage.removeItem('recovery_token_expires');
      } catch (error) {
        console.error('Erro ao remover tokens:', error);
      }
      setMode('login');
    } catch (err) {
      const s = err?.response?.status;
      if (s === 401) setError('Token inválido ou ausente.');
      else if (s === 403) setError('Sem permissão. Código inválido.');
      else setError('Falha ao redefinir a senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex flex-col items-center justify-center mb-4">
            {hasBrandLogo ? (
              <img
                src={LOGIN_LOGO_SRC}
                alt="Vital Caja Vet"
                className="h-20 w-auto mb-2 drop-shadow-sm"
                onError={() => setHasBrandLogo(false)}
              />
            ) : (
              <Heart className="h-12 w-12 text-green-600 mb-2" />
            )}
            <h1 className="text-3xl font-bold text-gray-900">Vital Cajá Vet</h1>
          </div>
          <p className="text-gray-600">Sistema de Gestão Veterinária de Cajazeiras</p>
        </div>

        {mode === 'login' && (
          <Card>
            <CardHeader>
              <CardTitle>Entrar no Sistema</CardTitle>
              <CardDescription>Use seu E-mail/usuário e senha</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login">E-mail ou usuário</Label>
                  <Input
                    id="login"
                    type="text"
                    value={loginField}
                    onChange={(e) => setLoginField(e.target.value)}
                    placeholder="seu@email.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showLoginPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {showLoginPassword ? (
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
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    className="text-sm text-gray-700 hover:underline"
                    onClick={() => setMode('register')}
                  >
                    Criar conta
                  </button>
                  <button
                    type="button"
                    className="text-sm text-gray-700 hover:underline"
                    onClick={() => setMode('recovery')}
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {mode === 'register' && (
          <Card>
            <CardHeader>
              <CardTitle>Criar conta</CardTitle>
              <CardDescription>Preencha seus dados para cadastrar</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitRegister} className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="reg_name">Nome</Label>
                    <Input
                      id="reg_name"
                      value={reg.name}
                      onChange={(e) => setReg({ ...reg, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg_username">Usuário</Label>
                    <Input
                      id="reg_username"
                      value={reg.username}
                      onChange={(e) => setReg({ ...reg, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg_email">E-mail</Label>
                    <Input
                      id="reg_email"
                      type="email"
                      value={reg.email}
                      onChange={(e) => setReg({ ...reg, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg_phone">Telefone</Label>
                    <Input
                      id="reg_phone"
                      value={reg.phone_number}
                      onChange={(e) => setReg({ ...reg, phone_number: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg_pass">Senha</Label>
                    <div className="relative">
                      <Input
                        id="reg_pass"
                        type={showRegisterPassword ? 'text' : 'password'}
                        value={reg.password}
                        onChange={(e) => setReg({ ...reg, password: e.target.value })}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowRegisterPassword((prev) => !prev)}
                        aria-label={showRegisterPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="reg_conf">Confirmar senha</Label>
                    <div className="relative">
                      <Input
                        id="reg_conf"
                        type={showRegisterConfirmPassword ? 'text' : 'password'}
                        value={reg.confirm_password}
                        onChange={(e) => setReg({ ...reg, confirm_password: e.target.value })}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowRegisterConfirmPassword((prev) => !prev)}
                        aria-label={showRegisterConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showRegisterConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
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
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    className="text-sm text-gray-700 hover:underline"
                    onClick={() => setMode('login')}
                  >
                    Voltar ao login
                  </button>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Cadastrar'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {mode === 'recovery' && (
          <Card>
            <CardHeader>
              <CardTitle>Recuperar Senha</CardTitle>
              <CardDescription>
                {recoveryStep === 'start' && '1) Digite seu E-mail para receber um código.'}
                {recoveryStep === 'validate' && '2) Digite o código recebido para validar e obter o token.'}
                {recoveryStep === 'reset' && '3) Informe o código e a nova senha para concluir.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recoveryStep === 'start' && (
                <form onSubmit={handleSendRecoveryEmail} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="rec_email">E-mail</Label>
                    <Input
                      id="rec_email"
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
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      className="text-sm text-gray-700 hover:underline"
                      onClick={() => setMode('login')}
                    >
                      Voltar ao login
                    </button>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      'Enviar E-mail'
                    )}
                  </Button>
                </form>
              )}

              {recoveryStep === 'validate' && (
                <form onSubmit={handleValidateCode} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="val_email">E-mail</Label>
                    <Input
                      id="val_email"
                      type="email"
                      value={recovery.email}
                      onChange={(e) => setRecovery({ ...recovery, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="code">Código (6 dígitos)</Label>
                    <Input
                      id="code"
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
                      onClick={() => setMode('login')}
                    >
                      Voltar ao login
                    </button>
                    <button
                      type="button"
                      className="text-sm text-green-700 hover:underline"
                      onClick={() => setRecoveryStep('start')}
                    >
                      Não recebeu o E-mail?
                    </button>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Validando...
                      </>
                    ) : (
                      'Validar código'
                    )}
                  </Button>
                </form>
              )}

              {recoveryStep === 'reset' && (
                <form onSubmit={handleRecoveryPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="code2">Código (6 dígitos)</Label>
                    <Input
                      id="code2"
                      maxLength={6}
                      value={recovery.code}
                      onChange={(e) => setRecovery({ ...recovery, code: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new_pass">Nova senha</Label>
                    <div className="relative">
                      <Input
                        id="new_pass"
                        type={showRecoveryNewPassword ? 'text' : 'password'}
                        value={recovery.new_password}
                        onChange={(e) => setRecovery({ ...recovery, new_password: e.target.value })}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowRecoveryNewPassword((prev) => !prev)}
                        aria-label={showRecoveryNewPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showRecoveryNewPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="conf_pass">Confirmar nova senha</Label>
                    <div className="relative">
                      <Input
                        id="conf_pass"
                        type={showRecoveryConfirmPassword ? 'text' : 'password'}
                        value={recovery.confirm_new_password}
                        onChange={(e) => setRecovery({ ...recovery, confirm_new_password: e.target.value })}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowRecoveryConfirmPassword((prev) => !prev)}
                        aria-label={showRecoveryConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showRecoveryConfirmPassword ? (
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
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      className="text-sm text-gray-700 hover:underline"
                      onClick={() => setMode('login')}
                    >
                      Voltar ao login
                    </button>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      'Redefinir senha'
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Login;