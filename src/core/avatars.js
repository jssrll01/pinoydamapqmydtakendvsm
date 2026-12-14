import { Crown, Swords, Flame, Star, Shield, Compass, Anchor, Leaf, Sun, Moon, Mountain, Bird } from 'lucide-react';

export const AVATARS = [
  { id: 'crown', icon: Crown }, { id: 'swords', icon: Swords }, { id: 'flame', icon: Flame },
  { id: 'star', icon: Star }, { id: 'shield', icon: Shield }, { id: 'compass', icon: Compass },
  { id: 'anchor', icon: Anchor }, { id: 'leaf', icon: Leaf }, { id: 'sun', icon: Sun },
  { id: 'moon', icon: Moon }, { id: 'mountain', icon: Mountain }, { id: 'bird', icon: Bird },
];
export const avatarIcon = (id) => (AVATARS.find((a) => a.id === id) || AVATARS[0]).icon;
