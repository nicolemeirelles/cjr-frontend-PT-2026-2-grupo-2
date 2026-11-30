import type { Metadata } from 'next';
import PasswordRecoveryForm from '@/app/components/auth/PasswordRecoveryForm';

export const metadata: Metadata = {
  title: 'Nova senha | Stock.io',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function ResetPasswordPage() {
  return <PasswordRecoveryForm reset />;
}
