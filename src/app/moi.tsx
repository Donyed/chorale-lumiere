import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, Choice, GuideBlock, H, Input, Screen, T, Tag } from '@/components/ui';
import { academyStatus } from '@/data/academy';
import { fmtDate, todayIso } from '@/data/calendar';
import { SECTIONS } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { displayName, SHARING } from '@/data/members';
import { BASE_DUTIES, COMMISSIONS, commissionById } from '@/data/organisation';
import { actions, attendanceOf, Section } from '@/data/store';
import { colors } from '@/theme/tokens';

export default function Moi() {
  const { member: me, profile, role, state: s, isComite } = useMe();
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [birthday, setBirthday] = useState(profile.birthday ?? '');
  const [task, setTask] = useState('');
  const today = todayIso();
  const commission = commissionById(profile.commissionId);
  const att = attendanceOf(s, me.id);
  const aca = academyStatus(s.academy[me.id] ?? {});
  const share = SHARING.find((x) => x.memberId === me.id);
  const points = s.meetings.flatMap((m) => m.points.filter((p) => p.ownerId === me.id && !['realise', 'abandonne'].includes(p.status)).map((p) => ({ m, p })));
  const acts = s.carnet.filter((a) => a.responsibleId === me.id && a.date >= today && a.status !== 'annulee');
  const tasks = profile.tasks ?? [];

  return (
    <Screen title="Mon espace" subtitle="Mon rôle, ce que je dois faire, pourquoi et comment">
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night, flexDirection: 'row', alignItems: 'center' }}>
        <Avatar initials={me.initials} color={me.color} size={58} ring={colors.gold} />
        <View style={{ flex: 1, gap: 4 }}>
          <H size={21} color="#FFFFFF">{displayName(me)}</H>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Tag label={role.title} tone="gold" />
            {profile.section ? <Tag label={SECTIONS.find((x) => x.id === profile.section)!.label} tone="ember" /> : null}
            {commission ? <Tag label={commission.name} tone="info" /> : null}
            {isComite ? <Tag label="Comité" tone="success" icon="target" /> : null}
          </View>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Mini value={att.rate == null ? '—' : `${Math.round(att.rate * 100)} %`} label="présence" />
        <Mini value={`${aca.total}`} label="leçons Academy" />
        <Mini value={`${points.length + acts.length + tasks.length}`} label="tâches ouvertes" />
      </View>

      <Card>
        <T weight="bold" style={{ color: colors.ember, fontSize: 12, letterSpacing: 1 }}>MON RÔLE · {role.title.toUpperCase()}</T>
        <GuideBlock quoi={role.quoi} pourquoi={role.pourquoi} comment={role.comment} />
      </Card>

      {commission ? (
        <Card onPress={() => router.push(`/commission/${commission.id}`)}>
          <T weight="bold" style={{ color: commission.color, fontSize: 12, letterSpacing: 1 }}>MA COMMISSION · {commission.name.toUpperCase()}</T>
          <T weight="semibold" style={{ fontSize: 15 }}>{commission.role}</T>
          <T style={{ fontSize: 13, color: colors.muted }}>Voir ce que fait la commission →</T>
        </Card>
      ) : null}

      <Card>
        <T weight="bold" style={{ color: colors.muted, fontSize: 12, letterSpacing: 1 }}>CE QUE TOUT CHANTRE FAIT</T>
        <GuideBlock quoi={BASE_DUTIES.quoi} pourquoi={BASE_DUTIES.pourquoi} comment={BASE_DUTIES.comment} accent={colors.gold} />
      </Card>

      <Card>
        <H size={17}>Mes tâches</H>
        {share ? (
          <TaskRow icon="book" title={`Partage biblique n° ${share.n}`} sub={`${fmtDate(share.date, { weekday: true, long: true })}${s.sharing[share.n]?.done ? ' · fait' : ''}`} onPress={() => router.push('/partage')} />
        ) : null}
        {points.map(({ m, p }) => (
          <TaskRow key={p.id} icon="target" title={p.title} sub={`Point de « ${m.title} »${p.due ? ` · pour le ${fmtDate(p.due)}` : ''}`} late={!!p.due && p.due < today} onPress={() => router.push(`/reunion/${m.id}`)} />
        ))}
        {acts.map((a) => (
          <TaskRow key={a.id} icon="calendar" title={`Responsable : ${a.title}`} sub={fmtDate(a.date, { weekday: true })} onPress={() => router.push({ pathname: '/activite/[id]', params: { id: a.id } })} />
        ))}
        {tasks.map((t, i) => (
          <Pressable key={`${t}-${i}`} accessibilityRole="button" accessibilityLabel={`Terminer : ${t}`} onPress={() => actions.setProfile(me.id, { tasks: tasks.filter((_, j) => j !== i) })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
            <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colors.lineStrong }} />
            <T style={{ flex: 1 }}>{t}</T>
          </Pressable>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Input value={task} onChangeText={setTask} placeholder="Ajouter une tâche personnelle" /></View>
          <Button label="Ajouter" variant="outline" disabled={!task.trim()} onPress={() => { actions.setProfile(me.id, { tasks: [...tasks, task.trim()] }); setTask(''); }} />
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H size={17} style={{ flex: 1 }}>Mon profil</H>
          {!editing ? <Button label="Modifier" variant="outline" height={38} onPress={() => setEditing(true)} /> : null}
        </View>
        <T weight="semibold" style={{ fontSize: 13, color: colors.muted }}>Pupitre</T>
        <Choice options={SECTIONS.map((x) => ({ key: x.id as Section, label: x.label }))} value={profile.section} onChange={(k) => actions.setProfile(me.id, { section: k })} />
        <T weight="semibold" style={{ fontSize: 13, color: colors.muted }}>Commission</T>
        <Choice options={COMMISSIONS.map((c) => ({ key: c.id, label: c.name }))} value={profile.commissionId} onChange={(k) => actions.setProfile(me.id, { commissionId: k })} />
        {editing ? (
          <>
            <Input label="Anniversaire (JJ/MM)" value={birthday} onChangeText={setBirthday} placeholder="ex. 24/03" keyboardType="numbers-and-punctuation" />
            <Input label="Téléphone" value={phone} onChangeText={setPhone} placeholder="+243 …" keyboardType="phone-pad" />
            <Button label="Enregistrer" onPress={() => { actions.setProfile(me.id, { phone: phone.trim() || undefined, birthday: /^\d{2}\/\d{2}$/.test(birthday.trim()) ? birthday.trim() : undefined }); setEditing(false); }} />
          </>
        ) : (
          <T style={{ fontSize: 14, color: colors.inkSoft }}>Anniversaire : {profile.birthday ?? 'non renseigné'} · Téléphone : {profile.phone ?? 'non renseigné'}</T>
        )}
        <T style={{ fontSize: 12, color: colors.muted }}>Le rôle est attribué par le comité depuis la fiche membre.</T>
      </Card>

      <Button label="Voir ma fiche de suivi" variant="outline" icon="chart" onPress={() => router.push(`/membre/${me.id}`)} />
      <Button label="Se déconnecter" variant="outline" icon="logout" onPress={() => { actions.logout(); router.replace('/login'); }} />
    </Screen>
  );
}

function Mini({ value, label }: { value: string; label: string }) {
  return (
    <Card style={{ flex: 1, padding: 12, gap: 2 }}>
      <T weight="display" style={{ fontSize: 20 }}>{value}</T>
      <T style={{ fontSize: 11, color: colors.muted }}>{label}</T>
    </Card>
  );
}

function TaskRow({ icon, title, sub, late, onPress }: { icon: 'book' | 'target' | 'calendar'; title: string; sub: string; late?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: colors.emberSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={17} color={colors.ember} />
      </View>
      <View style={{ flex: 1 }}>
        <T weight="semibold" style={{ fontSize: 14 }}>{title}</T>
        <T style={{ fontSize: 12, color: late ? colors.alert : colors.muted }}>{late ? 'En retard · ' : ''}{sub}</T>
      </View>
      <Icon name="chevron" size={16} color={colors.muted} />
    </Pressable>
  );
}
