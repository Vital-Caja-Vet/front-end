import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const ChangePasswordCard = () => {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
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
            <Input
              id="settings-old-password"
              type="password"
              value={form.oldPassword}
              onChange={handleChange('oldPassword')}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="settings-new-password">Nova senha</label>
            <Input
              id="settings-new-password"
              type="password"
              value={form.newPassword}
              onChange={handleChange('newPassword')}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="settings-confirm-password">Confirmar nova senha</label>
            <Input
              id="settings-confirm-password"
              type="password"
              value={form.confirmNewPassword}
              onChange={handleChange('confirmNewPassword')}
              required
            />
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