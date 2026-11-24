// Registry of full-bleed sets (stage "hook", at the opening or anywhere in the episode).
// A set is drawn for ONE story: add src/v4/sets/<name>.tsx and register it here. Shared pieces live in kit.tsx.
import React from 'react';
import { SetProps } from './kit';
import { Izakaya } from './sets/izakaya';
import { Station } from './sets/station';

const SETS: Record<string, React.FC<SetProps>> = { station: Station, izakaya: Izakaya };

export const Hook: React.FC<SetProps> = (p) => {
  const Set = SETS[p.scene.props.set];
  if (!Set) throw new Error(`Chưa có set “${p.scene.props.set}” trong src/v4/hooks.tsx`);
  return <Set {...p} />;
};
