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
  { value: 'nebula', label: 'Nebula (Indigo / Emerald)' },
  { value: 'emerald', label: 'Emerald Harbor' },
  { value: 'amber', label: 'Amber Forge' },
  { value: 'ocean', label: 'Ocean Horizon' },
  { value: 'crimson', label: 'Crimson Twilight' },
  { value: 'slate', label: 'Minimal Slate' },
];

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
    <span className={`guild-icon-box ${size === 'lg' ? 'lg' : ''} banner-${banner}`} aria-hidden="true">
      <IconComp size={iconSize} />
    </span>
  );
}
