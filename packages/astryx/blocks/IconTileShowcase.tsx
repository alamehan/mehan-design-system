'use client';

import {Layers, ShieldCheck, Sparkles} from 'lucide-react';
import {IconTile} from '@mehan/astryx';

export default function IconTileShowcase() {
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
      <IconTile size="sm" tone="accent" motion="hover" label="Workspace emblem">
        <Layers size={16} />
      </IconTile>
      <IconTile size="md" tone="surface" motion="hover" label="Design craft">
        <Sparkles size={19} />
      </IconTile>
      <IconTile size="lg" tone="success" motion="still" label="Verified release">
        <ShieldCheck size={24} />
      </IconTile>
    </div>
  );
}
