import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

export type IconName =
  | 'home' | 'music' | 'plus' | 'chat' | 'user' | 'users' | 'search' | 'bell' | 'heart' | 'book'
  | 'back' | 'chevron' | 'close' | 'check' | 'clock' | 'calendar' | 'wallet' | 'chart' | 'star'
  | 'flame' | 'play' | 'pause' | 'loop' | 'tempo' | 'headphones' | 'link' | 'sparkle' | 'megaphone'
  | 'cake' | 'volume' | 'mute' | 'video' | 'mic' | 'grid' | 'sun' | 'send' | 'download' | 'note'
  | 'target' | 'more' | 'skipBack' | 'skipFwd' | 'logout' | 'pin' | 'pen';

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

/** Icônes au trait, dessinées pour Lumière (pas de pack tiers). */
export function Icon({ name, size = 22, color = colors.ink, strokeWidth = 2 }: Props) {
  const p = { stroke: color, strokeWidth, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const f = { fill: color };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <Path {...p} d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />}
      {name === 'music' && (<><Path {...p} d="M9 18V5l11-2v13" /><Circle {...p} cx="6.5" cy="18" r="2.5" /><Circle {...p} cx="17.5" cy="16" r="2.5" /></>)}
      {name === 'pen' && (<><Path {...p} d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /><Path {...p} d="m13.5 6.5 4 4" /></>)}
      {name === 'note' && (<><Path {...p} d="M12 17V4l6 2" /><Circle {...p} cx="9" cy="17" r="3" /></>)}
      {name === 'plus' && <Path {...p} d="M12 5v14M5 12h14" />}
      {name === 'chat' && <Path {...p} d="M4 5h16v11H9l-5 4z" />}
      {name === 'user' && (<><Circle {...p} cx="12" cy="8" r="4" /><Path {...p} d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>)}
      {name === 'users' && (<><Circle {...p} cx="9" cy="8" r="3.5" /><Path {...p} d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5" /><Path {...p} d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.8 3 2.6 3.5 5.2" /></>)}
      {name === 'search' && (<><Circle {...p} cx="11" cy="11" r="7" /><Path {...p} d="m20 20-3.5-3.5" /></>)}
      {name === 'bell' && (<><Path {...p} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><Path {...p} d="M10 21h4" /></>)}
      {name === 'heart' && <Path {...p} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />}
      {name === 'book' && (<><Path {...p} d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z" /><Path {...p} d="M12 6v14.5" /></>)}
      {name === 'back' && <Path {...p} d="m15 5-7 7 7 7" />}
      {name === 'chevron' && <Path {...p} d="m9 5 7 7-7 7" />}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6 6 18" />}
      {name === 'check' && <Path {...p} d="m5 12.5 4.5 4.5L19 7.5" />}
      {name === 'clock' && (<><Circle {...p} cx="12" cy="12" r="9" /><Path {...p} d="M12 7v5l3 2" /></>)}
      {name === 'calendar' && (<><Rect {...p} x="3.5" y="5" width="17" height="15.5" rx="3" /><Path {...p} d="M3.5 10h17M8 3v4M16 3v4" /></>)}
      {name === 'wallet' && (<><Path {...p} d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><Path {...p} d="M4 7l11-3v3M15.5 13.5h1.5" /></>)}
      {name === 'chart' && <Path {...p} d="M4 20V10M10 20V4M16 20v-7M21 20H3" />}
      {name === 'star' && <Path {...p} d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />}
      {name === 'flame' && <Path {...p} d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-4.3 4-6.3 4.5-10.8 3 1.8 4 4.4 3.6 6.8 1-.6 1.8-1.7 2-3 1.8 1.8 2.9 4.3 2.9 7 0 3.6-2.5 6.2-6.5 6.2z" />}
      {name === 'play' && <Path {...f} d="M8 5.2v13.6a1 1 0 0 0 1.5.9l10.6-6.8a1 1 0 0 0 0-1.7L9.5 4.3A1 1 0 0 0 8 5.2z" />}
      {name === 'pause' && (<><Rect {...f} x="6" y="5" width="4" height="14" rx="1.2" /><Rect {...f} x="14" y="5" width="4" height="14" rx="1.2" /></>)}
      {name === 'skipBack' && (<><Path {...p} d="M4 12a8 8 0 1 0 2.4-5.7" /><Path {...p} d="M4 3v4.5h4.5" /></>)}
      {name === 'skipFwd' && (<><Path {...p} d="M20 12a8 8 0 1 1-2.4-5.7" /><Path {...p} d="M20 3v4.5h-4.5" /></>)}
      {name === 'loop' && (<><Path {...p} d="M17 2l3 3-3 3" /><Path {...p} d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3" /><Path {...p} d="M20 13v2a4 4 0 0 1-4 4H4" /></>)}
      {name === 'tempo' && (<><Path {...p} d="M9 3h6l3.5 18h-13z" /><Path {...p} d="M12 15l5-8M7.5 15h9" /></>)}
      {name === 'headphones' && (<><Path {...p} d="M4 17v-5a8 8 0 0 1 16 0v5" /><Rect {...p} x="3" y="14" width="4" height="6" rx="1.5" /><Rect {...p} x="17" y="14" width="4" height="6" rx="1.5" /></>)}
      {name === 'link' && (<><Path {...p} d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><Path {...p} d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></>)}
      {name === 'sparkle' && <Path {...p} d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7zM19 16c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z" />}
      {name === 'megaphone' && (<><Path {...p} d="M3 10v4h4l9 5V5L7 10z" /><Path {...p} d="M19.5 9a4 4 0 0 1 0 6M7 14l1.5 6h3L10 15.5" /></>)}
      {name === 'cake' && (<><Path {...p} d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z" /><Path {...p} d="M4 16c2 1.3 4 1.3 6 0s4-1.3 6 0 3 1 4 0M12 12V8M12 5.5c-.8-.8-.8-1.7 0-2.5.8.8.8 1.7 0 2.5z" /></>)}
      {name === 'volume' && (<><Path {...p} d="M4 9.5v5h4l5 4v-13l-5 4z" /><Path {...p} d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" /></>)}
      {name === 'mute' && (<><Path {...p} d="M4 9.5v5h4l5 4v-13l-5 4z" /><Path {...p} d="m17 9.5 5 5M22 9.5l-5 5" /></>)}
      {name === 'video' && (<><Rect {...p} x="3" y="6" width="13" height="12" rx="3" /><Path {...p} d="m16 10.5 5-3v9l-5-3" /></>)}
      {name === 'mic' && (<><Rect {...p} x="9" y="3" width="6" height="11" rx="3" /><Path {...p} d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>)}
      {name === 'grid' && (<><Rect {...p} x="4" y="4" width="6.5" height="6.5" rx="2" /><Rect {...p} x="13.5" y="4" width="6.5" height="6.5" rx="2" /><Rect {...p} x="4" y="13.5" width="6.5" height="6.5" rx="2" /><Rect {...p} x="13.5" y="13.5" width="6.5" height="6.5" rx="2" /></>)}
      {name === 'sun' && (<><Circle {...p} cx="12" cy="12" r="4" /><Path {...p} d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>)}
      {name === 'send' && <Path {...p} d="M4 12 20 4l-4 16-4-7zM12 13l8-9" />}
      {name === 'download' && <Path {...p} d="M12 3v12M7 10l5 5 5-5M5 20h14" />}
      {name === 'target' && (<><Circle {...p} cx="12" cy="12" r="8.5" /><Circle {...p} cx="12" cy="12" r="4.5" /><Circle cx="12" cy="12" r="1.3" fill={color} /></>)}
      {name === 'logout' && <Path {...p} d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />}
      {name === 'pin' && (<><Path {...p} d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><Circle {...p} cx="12" cy="10" r="2.5" /></>)}
      {name === 'more' && (<><Circle cx="5" cy="12" r="1.8" fill={color} /><Circle cx="12" cy="12" r="1.8" fill={color} /><Circle cx="19" cy="12" r="1.8" fill={color} /></>)}
    </Svg>
  );
}
