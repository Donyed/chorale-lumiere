import { Redirect } from 'expo-router';

import { useStore } from '@/data/store';

/** Membre déjà identifié sur cet appareil : accueil. Sinon : connexion. */
export default function Index() {
  const meId = useStore((s) => s.meId);
  return <Redirect href={meId ? '/accueil' : '/login'} />;
}
