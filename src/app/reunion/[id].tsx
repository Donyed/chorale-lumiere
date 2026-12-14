import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DateField } from '@/components/DateField';
import { MemberPicker } from '@/components/MemberPicker';
import { PointCard } from '@/components/PointCard';
import { Avatar, Button, Card, Empty, H, Input, Screen, T, Tag } from '@/components/ui';
import { fmtDate } from '@/data/calendar';
import { useApp } from '@/data/hooks';
import { memberById } from '@/data/members';
import { commissionById } from '@/data/organisation';
import { actions } from '@/data/store';
import { colors } from '@/theme/tokens';

export default function Reunion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useApp();
  const m = s.meetings.find((x) => x.id === id);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [ownerId, setOwnerId] = useState<string | undefined>();
  const [due, setDue] = useState<string | undefined>();
  const [notes, setNotes] = useState(m?.notes ?? '');
  const [addingPeople, setAddingPeople] = useState(false);

  if (!m) return <Screen title="Réunion introuvable"><T>Cette réunion n’existe plus.</T></Screen>;

  const addPoint = () => {
    actions.addPoint(m.id, { title: title.trim(), detail: detail.trim() || undefined, ownerId, due });
    setTitle('');
    setDetail('');
    setOwnerId(undefined);
    setDue(undefined);
    setAdding(false);
  };
  const realised = m.points.filter((p) => p.status === 'realise').length;

  return (
    <Screen title={m.title} subtitle={`${fmtDate(m.date, { weekday: true, long: true, year: true })}${m.time ? ` · ${m.time}` : ''}`}>
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Tag label={m.kind === 'Commission' ? commissionById(m.commissionId)?.name ?? 'Commission' : `Réunion ${m.kind.toLowerCase()}`} tone="gold" />
          {m.example ? <Tag label="Exemple à supprimer" tone="warn" /> : null}
        </View>
        <T style={{ color: '#FFFFFF' }}>{m.points.length} point{m.points.length > 1 ? 's' : ''} à l’ordre du jour · {realised} réalisé{realised > 1 ? 's' : ''}</T>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H size={17} style={{ flex: 1 }}>Participants ({m.attendees.length})</H>
          <Pressable accessibilityRole="button" onPress={() => setAddingPeople(!addingPeople)} hitSlop={8}><T weight="semibold" style={{ color: colors.ember }}>{addingPeople ? 'Fermer' : 'Ajouter'}</T></Pressable>
        </View>
        {addingPeople ? <MemberPicker onChange={(x) => x && !m.attendees.includes(x) && actions.updateMeeting(m.id, { attendees: [...m.attendees, x] })} placeholder="Ajouter un participant" /> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {m.attendees.map((a) => {
            const p = memberById(a);
            return p ? (
              <Pressable key={a} accessibilityRole="button" accessibilityLabel={`Retirer ${p.name}`} onLongPress={() => actions.updateMeeting(m.id, { attendees: m.attendees.filter((x) => x !== a) })} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.chip, borderRadius: 16, paddingRight: 10 }}>
                <Avatar initials={p.initials} color={p.color} size={28} />
                <T style={{ fontSize: 13 }}>{p.name}</T>
              </Pressable>
            ) : null;
          })}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <H size={19} style={{ flex: 1 }}>Ordre du jour</H>
        {!adding ? <Button label="Ajouter un point" icon="plus" height={40} onPress={() => setAdding(true)} /> : null}
      </View>
      {adding ? (
        <Card>
          <Input label="Point" value={title} onChangeText={setTitle} placeholder="Ex. : Tenues pour la prestation de Noël" />
          <Input label="Détails" value={detail} onChangeText={setDetail} placeholder="Contexte, proposition, budget…" multiline />
          <MemberPicker label="Responsable" value={ownerId} onChange={setOwnerId} allowNone />
          <DateField label="Échéance" value={due} onChange={setDue} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setAdding(false)} />
            <Button label="Ajouter" style={{ flex: 1 }} disabled={!title.trim()} onPress={addPoint} />
          </View>
        </Card>
      ) : null}
      {m.points.length ? m.points.map((p) => <PointCard key={p.id} meetingId={m.id} point={p} />) : !adding ? <Empty icon="check" title="Ordre du jour vide" text="Ajoutez les points à traiter. Chacun aura un responsable, une échéance et une faisabilité évaluée au fil des semaines." /> : null}

      <Card>
        <H size={17}>Compte rendu</H>
        <Input value={notes} onChangeText={setNotes} placeholder="Décisions, remarques, prière…" multiline style={{ minHeight: 120 }} />
        <Button label="Enregistrer le compte rendu" variant="outline" height={42} disabled={notes === (m.notes ?? '')} onPress={() => actions.updateMeeting(m.id, { notes })} />
      </Card>

      <Button label="Supprimer cette réunion" variant="outline" height={42} onPress={() => { actions.deleteMeeting(m.id); router.back(); }} />
    </Screen>
  );
}
