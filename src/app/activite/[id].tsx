import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DateField } from '@/components/DateField';
import { MemberPicker } from '@/components/MemberPicker';
import { Button, Card, Choice, H, Input, Screen, Stars, T } from '@/components/ui';
import { todayIso } from '@/data/calendar';
import { useApp } from '@/data/hooks';
import { ACT_STATUS, ACTIVITY_KINDS } from '@/data/labels';
import { COMMISSIONS } from '@/data/organisation';
import { actions, Activity, ActivityStatus } from '@/data/store';
import { colors } from '@/theme/tokens';

/** Fiche d'une activité du carnet : création, modification et bilan. */
export default function ActiviteScreen() {
  const { id, commission } = useLocalSearchParams<{ id: string; commission?: string }>();
  const s = useApp();
  const existing = s.carnet.find((a) => a.id === id);
  const [a, setA] = useState<Activity>(
    existing ?? { id: actions.newActivityId(), title: '', date: todayIso(), kind: 'Prestation', status: 'prevue', commissionId: commission },
  );
  const up = (patch: Partial<Activity>) => setA((x) => ({ ...x, ...patch }));
  const isNew = !existing;
  const done = a.status === 'realisee';

  const save = () => {
    actions.saveActivity({ ...a, title: a.title.trim() });
    router.back();
  };

  return (
    <Screen title={isNew ? 'Nouvelle activité' : a.title} subtitle="Carnet de suivi">
      <Card>
        <H size={17}>L’activité</H>
        <Input label="Titre" value={a.title} onChangeText={(v) => up({ title: v })} placeholder="Ex. : Nuit d’adoration" />
        <T weight="semibold" style={{ fontSize: 13, color: colors.inkSoft }}>Type</T>
        <Choice options={ACTIVITY_KINDS.map((k) => ({ key: k, label: k }))} value={a.kind} onChange={(k) => up({ kind: k })} color={colors.ember} />
        <DateField label="Date" value={a.date} onChange={(d) => up({ date: d })} />
        <Input label="Lieu" value={a.place ?? ''} onChangeText={(v) => up({ place: v })} placeholder="Église 5e CELPA Bethel" />
        <Input label="Thème" value={a.theme ?? ''} onChangeText={(v) => up({ theme: v })} placeholder="Facultatif" />
        <Input label="Verset" value={a.verse ?? ''} onChangeText={(v) => up({ verse: v })} placeholder="Ex. : 2 Corinthiens 3.18" />
        <Input label="Objectif" value={a.objective ?? ''} onChangeText={(v) => up({ objective: v })} placeholder="Ce que nous voulons atteindre" multiline />
        <T weight="semibold" style={{ fontSize: 13, color: colors.inkSoft }}>Commission</T>
        <Choice options={COMMISSIONS.map((c) => ({ key: c.id, label: c.name }))} value={a.commissionId} onChange={(k) => up({ commissionId: k })} />
        <MemberPicker label="Responsable" value={a.responsibleId} onChange={(m) => up({ responsibleId: m })} allowNone />
        <T weight="semibold" style={{ fontSize: 13, color: colors.inkSoft }}>Statut</T>
        <Choice options={(Object.keys(ACT_STATUS) as ActivityStatus[]).map((k) => ({ key: k, label: ACT_STATUS[k].label }))} value={a.status} onChange={(k) => up({ status: k })} color={colors.ember} />
      </Card>

      {done ? (
        <Card style={{ borderColor: colors.gold, borderWidth: 1.5 }}>
          <H size={17}>Bilan</H>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T style={{ color: colors.inkSoft }}>Note globale</T>
            <Stars value={a.rating ?? 0} onChange={(v) => up({ rating: v })} label="Note de l’activité" />
          </View>
          <Input label="Participants (nombre)" value={a.participants ? String(a.participants) : ''} onChangeText={(v) => up({ participants: Number(v.replace(/\D/g, '')) || undefined })} keyboardType="number-pad" placeholder="Ex. : 28" />
          <Input label="Points forts" value={a.strengths ?? ''} onChangeText={(v) => up({ strengths: v })} placeholder="Ce qui a bien marché, les témoignages…" multiline />
          <Input label="À améliorer" value={a.improve ?? ''} onChangeText={(v) => up({ improve: v })} placeholder="Ce qu’on fera mieux la prochaine fois" multiline />
          <Input label="Suites à donner" value={a.nextSteps ?? ''} onChangeText={(v) => up({ nextSteps: v })} placeholder="Personnes à recontacter, décisions…" multiline />
        </Card>
      ) : (
        <T style={{ color: colors.muted, fontSize: 13 }}>Le bilan (note, points forts, à améliorer, suites) s’ouvre quand l’activité est marquée « Réalisée ».</T>
      )}

      <Button label={isNew ? 'Ajouter au carnet' : 'Enregistrer'} icon="check" height={52} disabled={!a.title.trim()} onPress={save} />
      {!isNew ? <Button label="Supprimer du carnet" variant="outline" height={42} onPress={() => { actions.deleteActivity(a.id); router.back(); }} /> : null}
    </Screen>
  );
}
