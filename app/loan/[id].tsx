import { useLocalSearchParams } from 'expo-router';
import { LoanDetail } from '../../components/LoanDetail';
import { isLate } from '../../lib/loanText';
import { loans } from '../../store/loans';
import { useStatusBar } from '../../store/theme';

export default function LoanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const loan = loans.use().find((l) => l.id === id);
  useStatusBar(loan && isLate(loan) ? 'dark' : 'light');
  return <LoanDetail loanId={id} />;
}
