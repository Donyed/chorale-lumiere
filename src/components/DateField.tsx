import { useState } from 'react';
import { View } from 'react-native';

import { Chip, Input, T } from '@/components/ui';
import { addDays, fmtDate, parseFr, toFr, todayIso } from '@/data/calendar';
import { colors } from '@/theme/tokens';

/** Saisie d'une date : raccourcis + saisie libre JJ/MM/AAAA. */
export function DateField({ label, value, onChange }: { label: string; value?: string; onChange: (iso: string) => void }) {
  const [text, setText] = useState(value ? toFr(value) : '');
  const t = todayIso();
  const quick = [
    { k: t, l: 'Aujourd’hui' },
    { k: addDays(t, 1), l: 'Demain' },
    { k: addDays(t, 7), l: 'Dans 1 semaine' },
    { k: addDays(t, 30), l: 'Dans 1 mois' },
  ];
  return (
    <View style={{ gap: 6 }}>
      <Input label={label} value={text} placeholder="JJ/MM/AAAA" keyboardType="numbers-and-punctuation" onChangeText={(v) => { setText(v); const p = parseFr(v); if (p) onChange(p); }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {quick.map((q) => <Chip key={q.l} label={q.l} active={value === q.k} onPress={() => { onChange(q.k); setText(toFr(q.k)); }} />)}
      </View>
      {value ? <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(value, { weekday: true, long: true, year: true })}</T> : null}
    </View>
  );
}
