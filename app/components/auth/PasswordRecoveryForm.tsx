'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { League_Spartan } from 'next/font/google';
import './password-recovery.css';

const leagueSpartan = League_Spartan({ subsets: ['latin'], display: 'swap' });

export default function PasswordRecoveryForm({ reset = false }: { reset?: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError('');
    setMessage('');
    const token = reset ? new URLSearchParams(window.location.hash.slice(1)).get('token') : null;
    if (reset) {
      if (!token || !/^[a-f0-9]{64}$/.test(token)) {
        setError('Link de recuperação inválido ou expirado. Solicite um novo link.');
        return;
      }
      if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72 ||
        !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
        setError('Use pelo menos 8 caracteres, com maiúscula, minúscula, número e caractere especial. O limite é de 72 bytes.');
        return;
      }
      if (password !== confirmPassword) {
        setError('As senhas não coincidem.');
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) {
      setError('Informe um e-mail válido.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${reset ? 'reset-password' : 'forgot-password'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { token, password, confirmPassword } : { email: email.trim() }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.message === 'string' ? data.message : 'Não foi possível concluir. Tente novamente.');
        return;
      }
      setMessage(reset ? 'Senha alterada com sucesso. Entre com sua nova senha.' : data.message);
      setPassword('');
      setConfirmPassword('');
      if (reset) window.history.replaceState(null, '', window.location.pathname);
    } catch {
      setError('Não foi possível conectar ao serviço de recuperação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={`${leagueSpartan.className} recovery-page`}>
      <Link href="/login" className="recovery-brand" aria-label="Stock.io: voltar ao login">
        <Image src="/logo.svg" alt="Stock.io" width={230} height={122} priority />
      </Link>
      <section className="recovery-panel" aria-labelledby="recovery-title">
        <h1 id="recovery-title">{reset ? 'NOVA SENHA' : 'RECUPERAR SENHA'}</h1>
        <p className="recovery-description">
          {reset ? 'Escolha uma nova senha para voltar a acessar sua conta.' : 'Informe o e-mail da sua conta para receber um link de recuperação válido por 15 minutos.'}
        </p>
        {message ? (
          <div role="status" className="recovery-success">
            <p>{message}</p>
            {!reset && <p>Aguarde pelo menos um minuto antes de solicitar outro link.</p>}
            {!reset && <button type="button" onClick={() => setMessage('')} className="recovery-secondary">Enviar outro link</button>}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
            {reset ? (
              <>
                <label htmlFor="new-password">Nova senha</label>
                <input id="new-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={loading} aria-describedby="password-hint recovery-error" />
                <p id="password-hint" className="recovery-hint">Use pelo menos 8 caracteres, com maiúscula, minúscula, número e caractere especial. Acentos, espaços e letras maiúsculas fazem diferença.</p>
                <label htmlFor="confirm-password">Confirme a nova senha</label>
                <input id="confirm-password" name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required disabled={loading} aria-describedby="recovery-error" />
                <button type="button" className="recovery-secondary" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword}>{showPassword ? 'Ocultar senhas' : 'Mostrar senhas'}</button>
              </>
            ) : (
              <>
                <label htmlFor="recovery-email">E-mail da conta</label>
                <input id="recovery-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} disabled={loading} aria-describedby="recovery-error" />
              </>
            )}
            <p id="recovery-error" role="alert" className="recovery-error">{error}</p>
            <button type="submit" className="recovery-submit" disabled={loading}>{loading ? 'AGUARDE...' : reset ? 'SALVAR NOVA SENHA' : 'ENVIAR LINK'}</button>
          </form>
        )}
        {reset && <Link href="/recuperar-senha" className="recovery-link">Solicitar um novo link</Link>}
        <Link href="/login" className="recovery-link">Voltar para o login</Link>
      </section>
    </main>
  );
}
