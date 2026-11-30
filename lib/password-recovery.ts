import { NextResponse } from 'next/server';
import { backendUrl, isSameOrigin, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth';

export async function passwordRecoveryRequest(request: Request, action: 'forgot-password' | 'reset-password') {
  const reply = (message: string, status: number) => NextResponse.json(
    { message }, { status, headers: { 'Cache-Control': 'no-store' } },
  );
  if (!isSameOrigin(request)) return reply('Origem da solicitação inválida.', 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return reply('Dados inválidos. Confira os campos informados.', 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return reply('Dados inválidos. Confira os campos informados.', 400);
  }

  let payload;
  if (action === 'forgot-password') {
    if (typeof body.email !== 'string' || body.email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      return reply('Informe um e-mail válido.', 400);
    }
    payload = { email: body.email.trim() };
  } else {
    if (typeof body.token !== 'string' || !/^[a-f0-9]{64}$/.test(body.token)) {
      return reply('Link de recuperação inválido ou expirado. Solicite um novo link.', 400);
    }
    if (typeof body.password !== 'string' || typeof body.confirmPassword !== 'string' ||
      Array.from(body.password).length < 8 || Buffer.byteLength(body.password, 'utf8') > 72 ||
      !/[A-Z]/.test(body.password) || !/[a-z]/.test(body.password) ||
      !/\d/.test(body.password) || !/[^A-Za-z0-9]/.test(body.password)) {
      return reply('Use pelo menos 8 caracteres, com maiúscula, minúscula, número e caractere especial. O limite é de 72 bytes.', 400);
    }
    if (body.password !== body.confirmPassword) return reply('As senhas não coincidem.', 400);
    payload = { token: body.token, password: body.password, confirmPassword: body.confirmPassword };
  }

  try {
    const response = await fetch(backendUrl(`/auth/${action}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      if (response.status === 400) {
        return reply(action === 'reset-password'
          ? 'Link de recuperação inválido ou expirado. Solicite um novo link.'
          : 'Informe um e-mail válido.', 400);
      }
      return reply('O serviço de recuperação está indisponível. Tente novamente mais tarde.', 503);
    }
    const result = reply(action === 'forgot-password'
      ? 'Se houver uma conta com esse e-mail, você receberá um link para redefinir sua senha. Confira também a pasta de spam.'
      : 'Senha alterada com sucesso. Entre com sua nova senha.', 200);
    if (action === 'reset-password') {
      result.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
    }
    return result;
  } catch {
    return reply('Não foi possível conectar ao serviço de recuperação. Tente novamente.', 503);
  }
}
