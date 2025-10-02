import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';

const ChangePasswordCard = () => {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showPassword, setShowPassword] = useState({ old: false, new: false, confirm: false });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    try {
      if (form.newPassword !== form.confirmNewPassword) {
        throw new Error('A confirmação deve ser igual à nova senha.');
      }

      await changePassword({
        old_password: form.oldPassword,
        new_password: form.newPassword,
        confirm_new_password: form.confirmNewPassword,
      });

      setStatus({ loading: false, error: '', success: 'Senha alterada com sucesso.' });
      setForm({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (error) {
      const message = error?.response?.data?.detail || error?.message || 'Não foi possível alterar a senha.';
      setStatus({ loading: false, error: message, success: '' });
    }
  };

  const toggleVisibility = (field) => () => setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alterar senha</CardTitle>
        <CardDescription>Atualize a senha do seu usuário com uma combinação segura.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="settings-old-password">Senha atual</label>
            <div className="relative">
              <Input
                id="settings-old-password"
                type={showPassword.old ? 'text' : 'password'}
                value={form.oldPassword}
                onChange={handleChange('oldPassword')}
                required
                className="pr-10"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                onClick={toggleVisibility('old')}
                aria-label={showPassword.old ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword.old ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="settings-new-password">Nova senha</label>
            <div className="relative">
              <Input
                id="settings-new-password"
                type={showPassword.new ? 'text' : 'password'}
                value={form.newPassword}
                onChange={handleChange('newPassword')}
                required
                className="pr-10"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                onClick={toggleVisibility('new')}
                aria-label={showPassword.new ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword.new ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="settings-confirm-password">Confirmar nova senha</label>
            <div className="relative">
              <Input
                id="settings-confirm-password"
                type={showPassword.confirm ? 'text' : 'password'}
                value={form.confirmNewPassword}
                onChange={handleChange('confirmNewPassword')}
                required
                className="pr-10"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                onClick={toggleVisibility('confirm')}
                aria-label={showPassword.confirm ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword.confirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {status.error && <p className="text-sm text-red-600">{status.error}</p>}
          {status.success && <p className="text-sm text-green-700">{status.success}</p>}

          <Button type="submit" disabled={status.loading} className="bg-green-600 hover:bg-green-700">
            {status.loading ? 'Salvando...' : 'Salvar senha'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ChangePasswordCard;