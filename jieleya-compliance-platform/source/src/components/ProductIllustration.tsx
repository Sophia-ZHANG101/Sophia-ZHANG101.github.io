import type { IllustrationVariant } from '../types';

interface Props {
  variant: IllustrationVariant;
  className?: string;
}

const palette: Record<
  IllustrationVariant,
  { bg: string; light: string; mid: string; dark: string; accent: string; extra: string }
> = {
  'towel-cream': { bg: '#e8e2d4', light: '#f8f1e2', mid: '#dac6a5', dark: '#b6a181', accent: '#b49771', extra: '#f4ead9' },
  'towel-blue': { bg: '#dbe7ec', light: '#eef5f6', mid: '#bfd5da', dark: '#93b0b8', accent: '#8daeb8', extra: '#f7fbfb' },
  'towel-sage': { bg: '#e5e9d8', light: '#f0f2e5', mid: '#c9d2b5', dark: '#a1ad88', accent: '#8f9d75', extra: '#f7f8ef' },
  'towel-gift': { bg: '#eae0d2', light: '#f5e8d6', mid: '#d8c1a8', dark: '#b9926e', accent: '#c87360', extra: '#fff2e5' },
  'towel-kids': { bg: '#e5edf0', light: '#f8f5e9', mid: '#e3d9af', dark: '#b0aa7e', accent: '#f0bea8', extra: '#ffffff' },
  'towel-letter': { bg: '#eae8df', light: '#f8f6ef', mid: '#d7d0bc', dark: '#9e9a88', accent: '#a3a08f', extra: '#fefdf8' },
  wipes: { bg: '#efe6e8', light: '#fffdfb', mid: '#e6dbdf', dark: '#b9a7ad', accent: '#c98996', extra: '#ffffff' },
  'towel-white': { bg: '#dfe9e6', light: '#ffffff', mid: '#dfe9e7', dark: '#aec0bc', accent: '#94b3ab', extra: '#ffffff' },
};

function TowelStack({ p, gift = false }: { p: (typeof palette)[IllustrationVariant]; gift?: boolean }) {
  return (
    <>
      <ellipse cx="62" cy="73" rx="37" ry="7" fill="rgba(40,45,36,.10)" />
      {gift && (
        <>
          <rect x="13" y="33" width="92" height="40" rx="5" fill={p.mid} opacity=".9" />
          <rect x="13" y="33" width="92" height="12" rx="5" fill={p.light} opacity=".85" />
          <rect x="56" y="33" width="8" height="40" fill={p.accent} opacity=".88" />
          <path d="M58 39C47 24 35 33 56 40C38 39 37 44 56 43C75 44 76 38 60 40C80 32 68 23 58 39Z" fill={p.accent} opacity=".8" />
        </>
      )}
      <rect x="23" y="51" width="73" height="20" rx="8" fill={p.mid} />
      <rect x="26" y="48" width="67" height="13" rx="6" fill={p.light} />
      <path d="M31 57H88M31 61H88" stroke={p.accent} strokeWidth="1.3" opacity=".55" />
      <rect x="30" y="38" width="58" height="18" rx="7" fill={p.mid} />
      <rect x="33" y="34" width="51" height="12" rx="6" fill={p.light} />
      <path d="M39 40H79" stroke={p.accent} strokeWidth="1.2" opacity=".5" />
      <rect x="36" y="24" width="46" height="15" rx="6" fill={p.mid} />
      <rect x="39" y="21" width="39" height="10" rx="5" fill={p.extra} />
      <path d="M46 27H73" stroke={p.dark} strokeWidth="1.2" opacity=".35" />
      <rect x="72" y="49" width="16" height="10" rx="2.5" fill={p.extra} stroke={p.accent} strokeOpacity=".25" />
      <path d="M75 53H84M75 56H81" stroke={p.dark} strokeWidth="1.3" strokeLinecap="round" opacity=".55" />
      <rect x="28" y="62" width="5" height="5" rx="1.5" fill={p.accent} opacity=".5" />
    </>
  );
}

function KidsTowel({ p }: { p: (typeof palette)[IllustrationVariant] }) {
  return (
    <>
      <ellipse cx="62" cy="74" rx="31" ry="6.5" fill="rgba(40,45,36,.10)" />
      <path d="M36 36C39 22 48 17 61 17C74 17 83 23 86 36L88 65C88 71 82 74 76 71L61 63L46 71C40 74 34 71 34 65Z" fill={p.light} />
      <path d="M40 20C43 11 51 8 61 8C71 8 79 13 82 22C72 29 50 29 40 20Z" fill={p.mid} />
      <ellipse cx="51" cy="36" rx="3.3" ry="3.8" fill={p.dark} opacity=".68" />
      <ellipse cx="72" cy="36" rx="3.3" ry="3.8" fill={p.dark} opacity=".68" />
      <path d="M55 43C58 47 65 47 68 43" fill="none" stroke={p.dark} strokeWidth="1.5" strokeLinecap="round" opacity=".55" />
      <circle cx="43" cy="43" r="3.5" fill={p.accent} opacity=".65" />
      <circle cx="80" cy="43" r="3.5" fill={p.accent} opacity=".65" />
      <path d="M48 57C55 52 68 52 76 57L76 66L61 60L47 66Z" fill={p.extra} opacity=".62" />
      <path d="M43 64C49 69 56 68 61 63C67 68 74 68 80 63" fill="none" stroke={p.accent} strokeWidth="2" strokeLinecap="round" opacity=".55" />
    </>
  );
}

function WipesPack({ p }: { p: (typeof palette)[IllustrationVariant] }) {
  return (
    <>
      <ellipse cx="62" cy="73" rx="36" ry="7" fill="rgba(40,45,36,.10)" />
      <rect x="20" y="37" width="84" height="35" rx="13" fill={p.mid} />
      <rect x="23" y="32" width="78" height="32" rx="13" fill={p.light} />
      <rect x="37" y="25" width="50" height="15" rx="7.5" fill={p.extra} stroke={p.accent} strokeOpacity=".4" />
      <rect x="46" y="28" width="32" height="8" rx="4" fill={p.bg} />
      <path d="M31 45H92" stroke={p.accent} strokeWidth="1.2" opacity=".5" />
      <path d="M38 53H69M38 57H61" stroke={p.dark} strokeWidth="1.5" strokeLinecap="round" opacity=".47" />
      <circle cx="87" cy="55" r="4" fill={p.accent} opacity=".6" />
    </>
  );
}

export function ProductIllustration({ variant, className }: Props) {
  const p = palette[variant];
  return (
    <div className={`product-art ${className ?? ''}`} style={{ background: p.bg }} aria-hidden="true">
      <svg viewBox="0 0 120 88" role="presentation">
        <circle cx="95" cy="15" r="17" fill={p.extra} opacity=".3" />
        <circle cx="13" cy="33" r="13" fill={p.extra} opacity=".25" />
        {variant === 'towel-kids' ? (
          <KidsTowel p={p} />
        ) : variant === 'wipes' ? (
          <WipesPack p={p} />
        ) : (
          <TowelStack p={p} gift={variant === 'towel-gift'} />
        )}
        {variant === 'towel-letter' && (
          <g opacity=".78">
            <rect x="72" y="22" width="22" height="18" rx="4" fill={p.extra} stroke={p.accent} strokeOpacity=".4" />
            <path d="M77 27H89M77 31H86M77 35H83" stroke={p.dark} strokeWidth="1" strokeLinecap="round" opacity=".55" />
          </g>
        )}
      </svg>
    </div>
  );
}
