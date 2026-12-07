'use client';

import {Text} from '@astryxdesign/core';
import {StudioShell} from '@mehan/astryx';

export default function StudioShellShowcase() {
  return (
    <StudioShell
      height={280}
      topbar={<Text weight="semibold">Vector Scene Studio</Text>}
      startRail={{
        title: 'Layers',
        width: 168,
        content: <Text type="supporting">Artboard · Camera · Keylight</Text>,
      }}
      endInspector={{
        title: 'Inspector',
        width: 184,
        content: <Text type="supporting">Exposure 1.0 · FoV 45°</Text>,
      }}
      statusBar={<Text type="supporting">60 FPS · Snapping active</Text>}
    >
      <div style={{padding: 16}}>
        <Text color="secondary">Zero-outer-scroll interactive stage</Text>
      </div>
    </StudioShell>
  );
}
