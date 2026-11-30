import {
  Award,
  BookOpen,
  Cat,
  Flame,
  ShieldCheck,
  Sprout,
  Target,
  Wallet,
} from 'lucide-react';
import type { BadgeDefinition } from '../types/purrpenny';

interface BadgeIconProps {
  iconKey: BadgeDefinition['iconKey'];
  className?: string;
}

export function BadgeIcon({ iconKey, className = 'w-5 h-5' }: BadgeIconProps) {
  switch (iconKey) {
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'award':
      return <Award className={className} aria-hidden="true" />;
    case 'cat':
      return <Cat className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'sprout':
      return <Sprout className={className} aria-hidden="true" />;
  }
}
