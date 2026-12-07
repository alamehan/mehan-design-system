'use client';

import React, {useState} from 'react';
import {ChoiceTiles, MaterialGem, VisualTile} from '@mehan/astryx';

export default function ChoiceTilesShowcase() {
  const [layout, setLayout] = useState('split');
  return (
    <ChoiceTiles
      label="Workspace layout"
      value={layout}
      onChange={setLayout}
      columns={2}
      options={[
        {
          value: 'split',
          label: 'Split workbench',
          description: 'Collapsible side rail + live preview',
          visual: <VisualTile preset="split" />,
        },
        {
          value: 'canvas',
          label: 'Canvas studio',
          description: 'Interactive stage + docked inspector',
          visual: <MaterialGem color="#2563eb" finish="gloss" />,
        },
      ]}
    />
  );
}
