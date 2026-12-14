import { useLocalSearchParams } from 'expo-router';

import { MemberDetail } from '@/components/MemberDetail';
import { Screen, T } from '@/components/ui';
import { displayName, memberById } from '@/data/members';

export default function Membre() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = memberById(id);
  if (!m) return <Screen title="Membre introuvable"><T>Ce membre n’existe pas.</T></Screen>;
  return (
    <Screen title="Fiche de suivi" subtitle={displayName(m)}>
      <MemberDetail member={m} />
    </Screen>
  );
}
