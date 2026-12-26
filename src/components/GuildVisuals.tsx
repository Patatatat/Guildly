import { Compass, Crown, Flame, Shield, Star, Swords } from 'lucide-react';
import type { BannerPreset, IconPreset } from '../types/workspace';

export const ICON_PRESET_OPTIONS: Array<{ value: IconPreset; label: string }> = [
  { value: 'shield', label: 'Shield' },
  { value: 'star', label: 'Star' },
  { value: 'compass', label: 'Compass' },
  { value: 'flame', label: 'Flame' },
  { value: 'swords', label: 'Swords' },
  { value: 'crown', label: 'Crown' },
];

export const BANNER_PRESET_OPTIONS: Array<{ value: BannerPreset; label: string }> = [
  { value: 'nebula', label: 'Clubhouse Sunset (Illustrated)' },
  { value: 'emerald', label: 'Sage Meadow' },
  { value: 'amber', label: 'Warm Hearth' },
  { value: 'ocean', label: 'Coastal Breeze' },
  { value: 'crimson', label: 'Terracotta Rose' },
  { value: 'slate', label: 'Natural Linen' },
];

export function ClubhouseCrest({ size = 34 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M32 4 54 12v17c0 15.2-9.5 25.9-22 31C19.5 54.9 10 44.2 10 29V12L32 4Z"
        fill="#e9b27c"
        stroke="#4f3524"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M13 31c5-4 12-5 19-2 7-3 14-2 19 2-1.8 11.4-9 19.7-19 24.4C22 50.7 14.8 42.4 13 31Z"
        fill="#5f8d75"
      />
      <path
        d="M21 30 32 19l11 11v13H21V30Z"
        fill="#faf7f2"
        stroke="#4f3524"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M19 30.5 32 18l13 12.5"
        stroke="#c95d36"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="28.5"
        y="33"
        width="7"
        height="10"
        rx="1.5"
        fill="#c95d36"
        stroke="#4f3524"
        strokeWidth="1.6"
      />
      <path
        d="M32 18v-5l6 2.2-6 2.2"
        fill="#c95d36"
        stroke="#4f3524"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GuildIcon({
  preset,
  banner = 'nebula',
  size = 'md',
}: {
  preset?: IconPreset;
  banner?: BannerPreset;
  size?: 'md' | 'lg';
}) {
  const iconSize = size === 'lg' ? 28 : 18;
  const IconComp =
    preset === 'star'
      ? Star
      : preset === 'compass'
        ? Compass
        : preset === 'flame'
          ? Flame
          : preset === 'swords'
            ? Swords
            : preset === 'crown'
              ? Crown
              : Shield;

  return (
    <span
      className={`guild-icon-box ${size === 'lg' ? 'lg' : ''} icon-${banner}`}
      aria-hidden="true"
    >
      <IconComp size={iconSize} />
    </span>
  );
}

export function getHeroBannerStyle(banner?: BannerPreset) {
  if (!banner || banner === 'nebula') {
    return {
      backgroundImage: `linear-gradient(180deg, rgba(250, 240, 226, 0.86) 0%, rgba(250, 240, 226, 0.62) 100%), url("${import.meta.env.BASE_URL}assets/clubhouse-banner.svg")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center bottom',
    };
  }
  return undefined;
}
