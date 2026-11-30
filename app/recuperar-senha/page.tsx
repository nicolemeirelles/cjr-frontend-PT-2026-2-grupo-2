import type { Metadata } from 'next';
import PasswordRecoveryForm from '@/app/components/auth/PasswordRecoveryForm';

export const metadata: Metadata = {
  title: 'Recuperar senha | Stock.io',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function RecoverPasswordPage() {
  return <PasswordRecoveryForm />;
}
