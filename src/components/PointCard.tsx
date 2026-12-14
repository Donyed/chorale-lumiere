import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spark } from '@/components/charts';
import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, Choice, Input, Progress, Stars, T, Tag } from '@/components/ui';
import { fmtDate, todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { memberById } from '@/data/members';
import { actions, feasibility, Point, PointStatus } from '@/data/store';
import { colors } from '@/theme/tokens';

export const POINT_STATUS: Record<PointStatus, { label: string; tone: 'chip' | 'info' | 'ember' | 'gold' | 'success' | 'alert' }> = {
  propose: { label: 'Proposé', tone: 'chip' },
  etude: { label: 'À l’étude', tone: 'info' },
  adopte: { label: 'Adopté', tone: 'ember' },
  'en-cours': { label: 'En cours', tone: 'gold' },
  realise: { label: 'Réalisé', tone: 'success' },
  abandonne: { label: 'Abandonné', tone: 'alert' },
};

export function feasibilityLabel(score: number) {
  if (score >= 4) return { label: 'Réalisable', color: colors.success };
  if (score >= 3) return { label: 'À consolider', color: colors.warn };
  return { label: 'Difficile', color: colors.alert };
}

/** Un point de l'ordre du jour : statut, responsable, échéance, faisabilité évaluée petit à petit. */
export function PointCard({ meetingId, point, meetingTitle, onOpenMeeting }: { meetingId: string; point: Point; meetingTitle?: string; onOpenMeeting?: () => void }) {
  const { member: me } = useMe();
  const [open, setOpen] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [moyens, setMoyens] = useState(3);
  const [personnes, setPersonnes] = useState(3);
  const [delai, setDelai] = useState(3);
  const [progress, setProgress] = useState(feasibility(point)?.progress ?? 0);
  const [comment, setComment] = useState('');
  const f = feasibility(point);
  const owner = memberById(point.ownerId);
  const late = point.due && point.due < todayIso() && !['realise', 'abandonne'].includes(point.status);
  const scores = point.evaluations.map((e) => (e.moyens + e.personnes + e.delai) / 3);

  const save = () => {
    actions.evaluatePoint(meetingId, point.id, { date: todayIso(), by: me.id, moyens, personnes, delai, progress, comment: comment.trim() || undefined });
    if (progress >= 100) actions.updatePoint(meetingId, point.id, { status: 'realise' });
    else if (progress > 0 && ['propose', 'etude', 'adopte'].includes(point.status)) actions.updatePoint(meetingId, point.id, { status: 'en-cours' });
    setEvaluating(false);
    setComment('');
  };

  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <T weight="bold" style={{ fontSize: 15 }}>{point.title}</T>
            {meetingTitle ? <T style={{ fontSize: 12, color: colors.muted }}>{meetingTitle}</T> : null}
          </View>
          <Tag label={POINT_STATUS[point.status].label} tone={POINT_STATUS[point.status].tone} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {owner ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Avatar initials={owner.initials} color={owner.color} size={22} /><T style={{ fontSize: 12 }}>{owner.name}</T></View> : <T style={{ fontSize: 12, color: colors.muted }}>Responsable à désigner</T>}
          {point.due ? <T weight={late ? 'bold' : 'regular'} style={{ fontSize: 12, color: late ? colors.alert : colors.muted }}>{late ? 'En retard · ' : 'Échéance '}{fmtDate(point.due)}</T> : null}
        </View>
        {f ? (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.score, { backgroundColor: feasibilityLabel(f.score).color }]}><T weight="display" style={{ color: '#FFFFFF', fontSize: 14 }}>{f.score.toFixed(1)}</T></View>
              <T weight="semibold" style={{ fontSize: 13, color: feasibilityLabel(f.score).color }}>{feasibilityLabel(f.score).label}</T>
              <T style={{ fontSize: 12, color: colors.muted, flex: 1 }}>· {point.evaluations.length} évaluation{point.evaluations.length > 1 ? 's' : ''}</T>
              {scores.length > 1 ? <Spark values={scores} width={60} height={22} /> : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1 }}><Progress value={f.progress / 100} color={colors.ember} height={7} /></View>
              <T weight="semibold" style={{ fontSize: 12, width: 40, textAlign: 'right' }}>{f.progress} %</T>
            </View>
          </View>
        ) : <T style={{ fontSize: 12, color: colors.muted }}>Faisabilité pas encore évaluée</T>}
      </Pressable>

      {open ? (
        <View style={{ gap: 12 }}>
          {point.detail ? <T style={{ color: colors.inkSoft, lineHeight: 21 }}>{point.detail}</T> : null}
          <Choice options={(Object.keys(POINT_STATUS) as PointStatus[]).map((k) => ({ key: k, label: POINT_STATUS[k].label }))} value={point.status} onChange={(k) => actions.updatePoint(meetingId, point.id, { status: k })} color={colors.ember} />

          {point.evaluations.length ? (
            <View style={{ gap: 8 }}>
              <T weight="bold" style={{ fontSize: 13 }}>Historique de faisabilité</T>
              {[...point.evaluations].reverse().map((e, i) => {
                const sc = (e.moyens + e.personnes + e.delai) / 3;
                return (
                  <View key={i} style={styles.hist}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <T weight="semibold" style={{ fontSize: 12 }}>{fmtDate(e.date, { year: true })}</T>
                      <T style={{ fontSize: 12, color: feasibilityLabel(sc).color }}>{sc.toFixed(1)}/5</T>
                      <T style={{ fontSize: 12, color: colors.muted, flex: 1 }}>· avancement {e.progress} % · {memberById(e.by)?.name}</T>
                    </View>
                    <T style={{ fontSize: 12, color: colors.muted }}>Moyens {e.moyens}/5 · Personnes {e.personnes}/5 · Délai {e.delai}/5</T>
                    {e.comment ? <T style={{ fontSize: 13, color: colors.inkSoft }}>{e.comment}</T> : null}
                  </View>
                );
              })}
            </View>
          ) : null}

          {evaluating ? (
            <View style={styles.evalBox}>
              <T weight="bold">Évaluer la faisabilité aujourd’hui</T>
              <Row label="Moyens (argent, matériel)"><Stars value={moyens} onChange={setMoyens} label="Moyens" size={24} /></Row>
              <Row label="Personnes disponibles"><Stars value={personnes} onChange={setPersonnes} label="Personnes" size={24} /></Row>
              <Row label="Délai réaliste"><Stars value={delai} onChange={setDelai} label="Délai" size={24} /></Row>
              <T weight="semibold" style={{ fontSize: 13 }}>Avancement</T>
              <Choice options={[0, 10, 25, 50, 75, 90, 100].map((v) => ({ key: String(v), label: `${v} %` }))} value={String(progress)} onChange={(k) => setProgress(Number(k))} />
              <Input placeholder="Ce qui a avancé, ce qui bloque…" value={comment} onChangeText={setComment} multiline />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setEvaluating(false)} />
                <Button label="Enregistrer" style={{ flex: 1 }} onPress={save} />
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button label="Évaluer" icon="chart" height={42} style={{ flex: 1 }} onPress={() => setEvaluating(true)} />
              {onOpenMeeting ? <Button label="Réunion" variant="outline" height={42} onPress={onOpenMeeting} /> : (
                <Pressable accessibilityRole="button" accessibilityLabel="Supprimer le point" onPress={() => actions.deletePoint(meetingId, point.id)} style={styles.del}><Icon name="close" size={18} color={colors.alert} /></Pressable>
              )}
            </View>
          )}
        </View>
      ) : null}
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
      <T style={{ fontSize: 13, color: colors.inkSoft }}>{label}</T>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  score: { minWidth: 38, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  hist: { gap: 2, borderLeftWidth: 3, borderLeftColor: colors.gold, paddingLeft: 10 },
  evalBox: { gap: 10, backgroundColor: colors.ground, borderRadius: 16, padding: 12 },
  del: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.alertSoft, alignItems: 'center', justifyContent: 'center' },
});
