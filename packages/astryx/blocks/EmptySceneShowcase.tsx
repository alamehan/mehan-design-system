'use client';

import {MehanEmptyState} from '@mehan/astryx';

export default function EmptySceneShowcase() {
  return (
    <MehanEmptyState
      scene="workbench"
      title="No active initiatives yet"
      description="Create your first roadmap initiative or load a starter sample to preview capacity metrics."
      primaryAction={{
        label: 'Create initiative',
        onAction: () => {},
      }}
      secondaryAction={{
        label: 'Load sample',
        onAction: () => {},
        items: [
          {id: 'q4', label: 'Load Q4 SaaS roadmap'},
          {id: 'platform', label: 'Load platform migration'},
        ],
      }}
    />
  );
}
