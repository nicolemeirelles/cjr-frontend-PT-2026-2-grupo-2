import { passwordRecoveryRequest } from '@/lib/password-recovery';

export async function POST(request: Request) {
  return passwordRecoveryRequest(request, 'forgot-password');
}
