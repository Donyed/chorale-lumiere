import { useState } from 'react';
import { LayoutChangeEvent, Pressable, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { T } from '@/components/ui';
import { colors, fonts } from '@/theme/tokens';

/** Deux séries catégorielles validées (vision des couleurs) : braise puis bleu. */
export const SERIES = ['#C2410C', '#2F6FB0'] as const;

function useWidth(initial = 320) {
  const [w, setW] = useState(initial);
  return [w, (e: LayoutChangeEvent) => setW(Math.max(200, e.nativeEvent.layout.width))] as const;
}

function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 14, height: it.dashed ? 0 : 10, borderRadius: 3, backgroundColor: it.dashed ? 'transparent' : it.color, borderTopWidth: it.dashed ? 2 : 0, borderStyle: 'dashed', borderColor: it.color }} />
          <T weight="medium" style={{ fontSize: 12, color: colors.inkSoft }}>{it.label}</T>
        </View>
      ))}
    </View>
  );
}

/** Barres groupées (entrées / sorties) par mois. Toucher un mois affiche ses valeurs. */
export function PairBars({ data, labels, unit = '$' }: { data: { label: string; a: number; b: number }[]; labels: [string, string]; unit?: string }) {
  const [w, onLayout] = useWidth();
  const [sel, setSel] = useState(data.length - 1);
  const h = 150;
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b])) * 1.1;
  const slot = w / data.length;
  const bw = Math.min(16, slot / 3.2);
  const y = (v: number) => h - (v / max) * h;
  const d = data[sel];
  return (
    <View style={{ gap: 10 }}>
      <Legend items={[{ label: labels[0], color: SERIES[0] }, { label: labels[1], color: SERIES[1] }]} />
      <T style={{ fontSize: 13, color: colors.inkSoft }} accessibilityLiveRegion="polite">
        <T weight="semibold" style={{ fontSize: 13 }}>{d.label} · </T>
        {labels[0]} {d.a} {unit} · {labels[1]} {d.b} {unit} · Solde {d.a - d.b >= 0 ? '+' : ''}{d.a - d.b} {unit}
      </T>
      <View onLayout={onLayout}>
        <Svg width={w} height={h + 22}>
          {[0.5, 1].map((f) => (
            <Line key={f} x1={0} x2={w} y1={y(max * f / 1.1)} y2={y(max * f / 1.1)} stroke={colors.line} strokeWidth={1} />
          ))}
          <Line x1={0} x2={w} y1={h} y2={h} stroke={colors.lineStrong} strokeWidth={1} />
          {data.map((it, i) => {
            const cx = slot * i + slot / 2;
            const on = i === sel;
            return (
              <G key={it.label} opacity={on ? 1 : 0.55}>
                <Path d={bar(cx - bw - 1, y(it.a), bw, h)} fill={SERIES[0]} />
                <Path d={bar(cx + 1, y(it.b), bw, h)} fill={SERIES[1]} />
                <SvgText x={cx} y={h + 16} fontSize={11} fontFamily={fonts.medium} fill={on ? colors.ink : colors.muted} textAnchor="middle">{it.label}</SvgText>
              </G>
            );
          })}
        </Svg>
        <View style={{ position: 'absolute', inset: 0, flexDirection: 'row' }}>
          {data.map((it, i) => (
            <Pressable key={it.label} accessibilityRole="button" accessibilityLabel={`${it.label} : ${labels[0]} ${it.a}, ${labels[1]} ${it.b}`} onPress={() => setSel(i)} onHoverIn={() => setSel(i)} style={{ flex: 1 }} />
          ))}
        </View>
      </View>
    </View>
  );
}

/** Barre aux coins supérieurs arrondis (4 px), ancrée sur la ligne de base. */
function bar(x: number, top: number, width: number, base: number) {
  const r = Math.min(4, (base - top) / 2, width / 2);
  return `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + width - r}Q${x + width},${top} ${x + width},${top + r}V${base}Z`;
}

/** Courbes d'évolution (en %), nommées en bout de ligne. */
export function TrendLines({ data, series }: { data: { label: string; values: number[] }[]; series: string[] }) {
  const [w, onLayout] = useWidth();
  const [sel, setSel] = useState(data.length - 1);
  const h = 140;
  const right = 86;
  const vals = data.flatMap((d) => d.values);
  const min = Math.floor(Math.min(...vals) / 10) * 10 - 5;
  const max = 100;
  const step = (w - right - 8) / (data.length - 1);
  const x = (i: number) => 8 + i * step;
  const y = (v: number) => 8 + (1 - (v - min) / (max - min)) * (h - 16);
  const lastY = series.map((_, s) => y(data[data.length - 1].values[s]));
  // écarte les étiquettes de fin si elles se chevauchent
  if (lastY.length === 2 && Math.abs(lastY[0] - lastY[1]) < 16) {
    const mid = (lastY[0] + lastY[1]) / 2;
    const up = lastY[0] <= lastY[1] ? 0 : 1;
    lastY[up] = mid - 8;
    lastY[1 - up] = mid + 8;
  }
  return (
    <View style={{ gap: 8 }}>
      <T style={{ fontSize: 13, color: colors.inkSoft }} accessibilityLiveRegion="polite">
        <T weight="semibold" style={{ fontSize: 13 }}>Semaine {data[sel].label.slice(1)} · </T>
        {series.map((s, i) => `${s} ${data[sel].values[i]} %`).join(' · ')}
      </T>
      <View onLayout={onLayout}>
        <Svg width={w} height={h + 20}>
          {[min + (max - min) / 2, max].map((v) => (
            <G key={v}>
              <Line x1={0} x2={w - right} y1={y(v)} y2={y(v)} stroke={colors.line} />
              <SvgText x={0} y={y(v) - 4} fontSize={10} fill={colors.muted} fontFamily={fonts.regular}>{Math.round(v)} %</SvgText>
            </G>
          ))}
          <Line x1={x(sel)} x2={x(sel)} y1={4} y2={h} stroke={colors.lineStrong} strokeDasharray="3 3" />
          {series.map((name, s) => {
            const d = data.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.values[s])}`).join(' ');
            return (
              <G key={name}>
                <Path d={d} stroke={SERIES[s]} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
                <Circle cx={x(sel)} cy={y(data[sel].values[s])} r={4.5} fill={SERIES[s]} stroke="#FFFFFF" strokeWidth={2} />
                <SvgText x={x(data.length - 1) + 8} y={lastY[s] + 4} fontSize={11} fontFamily={fonts.semibold} fill={colors.ink}>{name}</SvgText>
              </G>
            );
          })}
          {data.map((p, i) => (
            <SvgText key={p.label} x={x(i)} y={h + 16} fontSize={10} fill={colors.muted} fontFamily={fonts.regular} textAnchor="middle">{p.label}</SvgText>
          ))}
        </Svg>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: right, flexDirection: 'row' }}>
          {data.map((p, i) => (
            <Pressable key={p.label} accessibilityRole="button" accessibilityLabel={`Semaine ${p.label}`} onPress={() => setSel(i)} onHoverIn={() => setSel(i)} style={{ flex: 1 }} />
          ))}
        </View>
      </View>
    </View>
  );
}

/** Grille de suivi en radar : le membre (braise) face à la moyenne de la chorale (bleu, pointillé). */
export function Radar({ axes, values, compare, max = 5, size = 240, labels = ['Ce membre', 'Moyenne chorale'] }: { axes: string[]; values: number[]; compare?: number[]; max?: number; size?: number; labels?: [string, string] }) {
  const c = size / 2;
  const r = c - 46;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    return [c + Math.cos(a) * r * (v / max), c + Math.sin(a) * r * (v / max)] as const;
  };
  const poly = (vs: number[]) => vs.map((v, i) => pt(i, v).join(',')).join(' ');
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Svg width={size} height={size}>
        {[1, 2, 3, 4, 5].map((l) => (
          <Polygon key={l} points={poly(axes.map(() => l))} fill="none" stroke={colors.line} strokeWidth={1} />
        ))}
        {axes.map((a, i) => {
          const [x2, y2] = pt(i, max);
          const [lx, ly] = pt(i, max + 1.25);
          return (
            <G key={a}>
              <Line x1={c} y1={c} x2={x2} y2={y2} stroke={colors.line} />
              <SvgText x={lx} y={ly + 4} fontSize={10.5} fontFamily={fonts.semibold} fill={colors.inkSoft} textAnchor="middle">{a}</SvgText>
            </G>
          );
        })}
        {compare ? <Polygon points={poly(compare)} fill="none" stroke={SERIES[1]} strokeWidth={2} strokeDasharray="4 3" /> : null}
        <Polygon points={poly(values)} fill={SERIES[0]} fillOpacity={0.16} stroke={SERIES[0]} strokeWidth={2} />
        {values.map((v, i) => {
          const [x, y] = pt(i, v);
          return <Circle key={i} cx={x} cy={y} r={4} fill={SERIES[0]} stroke="#FFFFFF" strokeWidth={2} />;
        })}
      </Svg>
      {compare ? <Legend items={[{ label: labels[0], color: SERIES[0] }, { label: labels[1], color: SERIES[1], dashed: true }]} /> : null}
    </View>
  );
}

/** Anneau de progression avec la valeur au centre. */
export function Ring({ value, size = 72, color = colors.gold, track = 'rgba(255,255,255,0.15)', label, textColor = '#FFFFFF' }: { value: number; size?: number; color?: string; track?: string; label: string; textColor?: string }) {
  const sw = size * 0.11;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={`${label}`}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={sw} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={`${circ * Math.min(1, value)} ${circ}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <T weight="display" style={{ fontSize: size * 0.27, color: textColor }}>{label}</T>
    </View>
  );
}

/** Mini-courbe de tendance (une seule série, pas de légende). */
export function Spark({ values, width = 90, height = 30, color = SERIES[0] }: { values: number[]; width?: number; height?: number; color?: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (i: number) => 3 + (i / (values.length - 1)) * (width - 6);
  const y = (v: number) => 3 + (1 - (v - min) / (max - min || 1)) * (height - 6);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  return (
    <Svg width={width} height={height}>
      <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={3} fill={color} />
    </Svg>
  );
}

/** Forme d'onde décorative d'une piste (déterministe). */
export function Waveform({ seed, width, height = 34, color, progress, muted }: { seed: number; width: number; height?: number; color: string; progress: number; muted?: boolean }) {
  const n = Math.max(20, Math.floor(width / 5));
  const bars = Array.from({ length: n }, (_, i) => {
    const v = Math.abs(Math.sin(i * 0.37 + seed) * 0.6 + Math.sin(i * 0.11 + seed * 2) * 0.4);
    return 0.18 + v * 0.82;
  });
  return (
    <Svg width={width} height={height}>
      {bars.map((v, i) => {
        const bh = v * height;
        const played = i / n < progress;
        return <Rect key={i} x={i * 5} y={(height - bh) / 2} width={3} height={bh} rx={1.5} fill={muted ? colors.lineStrong : color} opacity={muted ? 0.6 : played ? 1 : 0.35} />;
      })}
    </Svg>
  );
}
