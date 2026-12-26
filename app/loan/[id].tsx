import { useLocalSearchParams } from 'expo-router';
import { LoanDetail } from '../../components/LoanDetail';

export default function LoanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LoanDetail loanId={id} />;
}
