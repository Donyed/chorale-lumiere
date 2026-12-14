import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PairBars } from '@/components/charts';
import { DateField } from '@/components/DateField';
import { Icon } from '@/components/Icon';
import { MemberPicker } from '@/components/MemberPicker';
import { Avatar, Button, Card, Choice, Chip, Empty, H, Input, Progress, Screen, T } from '@/components/ui';
import { fmtDate, todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { MEMBERS, memberById } from '@/data/members';
import { actions, Tx } from '@/data/store';
import { colors, formatCdf, formatUsd, USD_TO_CDF } from '@/theme/tokens';

const CATS_IN = ['Cotisation', 'Offrande', 'Don', 'Contribution projet', 'Autre entrée'];
const CATS_OUT = ['Transport', 'Sonorisation & instruments', 'Uniformes', 'Visite / social', 'Évangélisation', 'Autre dépense'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export default function Finances() {
  const { member: me, state: s, isComite, profile } = useMe();
  const canWrite = isComite || profile.commissionId === 'finances';
  const [view, setView] = useState<'caisse' | 'cotisations'>('caisse');
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<Tx['kind']>('in');
  const [category, setCategory] = useState('Cotisation');
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [memberId, setMemberId] = useState<string | undefined>();
  const [date, setDate] = useState(todayIso());
  const [due, setDue] = useState(String(s.monthlyDue));

  const year = todayIso().slice(0, 4);
  const monthsElapsed = Number(todayIso().slice(5, 7));
  const yearDue = s.monthlyDue * monthsElapsed;
  const tx = [...s.transactions].sort((a, b) => b.date.localeCompare(a.date));
  const balance = tx.reduce((n, t) => n + (t.kind === 'in' ? t.amount : -t.amount), 0);
  const paidBy = (id: string) => tx.filter((t) => t.memberId === id && t.category === 'Cotisation' && t.date.startsWith(year)).reduce((n, t) => n + t.amount, 0);
  const collected = MEMBERS.reduce((n, m) => n + paidBy(m.id), 0);
  const expected = MEMBERS.length * yearDue;

  // 6 derniers mois
  const now = new Date();
  const cash = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const inMonth = tx.filter((t) => t.date.startsWith(key));
    return { label: MONTHS[d.getMonth()], a: inMonth.filter((t) => t.kind === 'in').reduce((n, t) => n + t.amount, 0), b: inMonth.filter((t) => t.kind === 'out').reduce((n, t) => n + t.amount, 0) };
  });

  const value = Number(amount.replace(',', '.'));
  const valid = value > 0 && (category !== 'Cotisation' || !!memberId);
  const save = () => {
    actions.addTx({ date, kind, category, amount: value, memberId, label: label.trim() || (memberId ? `${category} · ${memberById(memberId)?.name}` : category) });
    setAdding(false);
    setAmount('');
    setLabel('');
    setMemberId(undefined);
  };
  const mine = paidBy(me.id);

  return (
    <Screen title="Finances" subtitle="Commission des Finances · transparence pour tous">
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
        <T weight="semibold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1 }}>SOLDE DE LA CAISSE</T>
        <T weight="display" style={{ color: '#FFFFFF', fontSize: 38 }}>{formatUsd(balance)}</T>
        <T style={{ color: colors.onNight }}>≈ {formatCdf(balance * USD_TO_CDF)} · {tx.length} écriture{tx.length > 1 ? 's' : ''}</T>
        <View style={styles.box}>
          <T style={{ color: colors.onNight, fontSize: 12 }}>Ma cotisation {year}</T>
          <T weight="display" style={{ color: '#FFFFFF', fontSize: 18 }}>{formatUsd(mine)} / {formatUsd(yearDue)}</T>
          <Progress value={yearDue ? mine / yearDue : 0} track="rgba(255,255,255,0.15)" />
        </View>
        {canWrite && !adding ? <Button label="Enregistrer une entrée ou une dépense" icon="plus" variant="gold" height={44} onPress={() => setAdding(true)} /> : null}
      </Card>

      {adding ? (
        <Card>
          <H size={17}>Nouvelle écriture</H>
          <Choice options={[{ key: 'in', label: 'Entrée' }, { key: 'out', label: 'Dépense' }]} value={kind} onChange={(k) => { setKind(k); setCategory(k === 'in' ? 'Cotisation' : CATS_OUT[0]); }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {(kind === 'in' ? CATS_IN : CATS_OUT).map((c) => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />)}
          </View>
          <Input label="Montant (USD)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="ex. 5" />
          {value > 0 ? <T style={{ fontSize: 12, color: colors.muted, marginTop: -6 }}>≈ {formatCdf(value * USD_TO_CDF)}</T> : null}
          <MemberPicker label={category === 'Cotisation' ? 'Membre (obligatoire)' : 'Membre concerné (facultatif)'} value={memberId} onChange={setMemberId} allowNone />
          <Input label="Libellé (facultatif)" value={label} onChangeText={setLabel} placeholder="ex. Location sono pour la veillée" />
          <DateField label="Date" value={date} onChange={setDate} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setAdding(false)} />
            <Button label="Enregistrer" style={{ flex: 1 }} disabled={!valid} onPress={save} />
          </View>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="Caisse" active={view === 'caisse'} onPress={() => setView('caisse')} />
        <Chip label="Compte de chaque chantre" active={view === 'cotisations'} onPress={() => setView('cotisations')} />
      </View>

      {view === 'caisse' ? (
        tx.length ? (
          <>
            <Card>
              <H size={17}>Évolution sur 6 mois</H>
              <PairBars data={cash} labels={['Entrées', 'Sorties']} />
            </Card>
            <Card style={{ gap: 0, paddingVertical: 6 }}>
              <H size={17} style={{ paddingVertical: 6 }}>Mouvements</H>
              {tx.slice(0, 40).map((t, i) => {
                const m = memberById(t.memberId);
                const isIn = t.kind === 'in';
                return (
                  <View key={t.id} style={[styles.tx, i < Math.min(tx.length, 40) - 1 && { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
                    <View style={[styles.txIcon, { backgroundColor: isIn ? colors.successSoft : colors.alertSoft }]}>
                      <Icon name={isIn ? 'download' : 'send'} size={16} color={isIn ? colors.success : colors.alert} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <T weight="semibold" style={{ fontSize: 14 }}>{t.label}</T>
                      <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(t.date, { year: true })} · {t.category}{m && !t.label.includes(m.name) ? ` · ${m.name}` : ''}</T>
                    </View>
                    <T weight="display" style={{ fontSize: 15, color: isIn ? colors.success : colors.ink }}>{isIn ? '+' : '−'}{formatUsd(t.amount)}</T>
                  </View>
                );
              })}
            </Card>
          </>
        ) : (
          <Empty icon="wallet" title="Aucune écriture pour l’instant" text={canWrite ? 'Enregistrez la première cotisation ou dépense : le solde et la courbe se calculent tout seuls.' : 'Le trésorier enregistre les cotisations et les dépenses ici, visibles par tous.'} />
        )
      ) : (
        <>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T weight="display" style={{ fontSize: 28 }}>{expected ? Math.round((collected / expected) * 100) : 0} %</T>
              <T style={{ color: colors.muted, flex: 1 }}>des cotisations {year} attendues à ce jour</T>
            </View>
            <Progress value={expected ? collected / expected : 0} color={colors.success} />
            <T style={{ fontSize: 13, color: colors.inkSoft }}>{formatUsd(collected)} sur {formatUsd(expected)} · {formatUsd(s.monthlyDue)} par membre et par mois</T>
            {canWrite ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                <View style={{ flex: 1 }}><Input label="Cotisation mensuelle (USD)" value={due} onChangeText={setDue} keyboardType="decimal-pad" /></View>
                <Button label="Appliquer" variant="outline" disabled={!(Number(due.replace(',', '.')) > 0)} onPress={() => actions.setMonthlyDue(Number(due.replace(',', '.')))} />
              </View>
            ) : null}
          </Card>
          <Card style={{ gap: 10 }}>
            <H size={17}>Compte de chaque chantre</H>
            {[...MEMBERS].sort((a, b) => paidBy(a.id) - paidBy(b.id)).map((m) => {
              const p = paidBy(m.id);
              const ok = p >= yearDue;
              return (
                <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar initials={m.initials} color={m.color} size={32} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <T weight="semibold" style={{ fontSize: 14 }}>{m.name}</T>
                      <T weight="semibold" style={{ fontSize: 13, color: ok ? colors.success : colors.inkSoft }}>{formatUsd(p)} / {formatUsd(yearDue)}</T>
                    </View>
                    <Progress value={yearDue ? p / yearDue : 0} height={6} color={ok ? colors.success : p >= yearDue / 2 ? colors.gold : colors.alert} />
                  </View>
                </Pressable>
              );
            })}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.nightSoft, borderRadius: 14, padding: 12, gap: 6 },
  tx: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  txIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
