import { MEMBERS, memberById } from '@/data/members';
import { roleById } from '@/data/organisation';
import { useStore } from '@/data/store';

/** Tout l'état (référence stable tant que rien ne change). */
export const useApp = () => useStore((s) => s);

/** Le membre connecté, son profil et son rôle. Par défaut le premier membre si personne n'est connecté. */
export function useMe() {
  const s = useApp();
  const member = memberById(s.meId) ?? MEMBERS[0];
  const profile = s.profiles[member.id] ?? {};
  const role = roleById(profile.roleId ?? member.defaultRole);
  return { member, profile, role, state: s, isComite: !!role.comite || profile.commissionId === 'comite-suivi' };
}
