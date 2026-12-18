import React, {type ComponentProps, type ReactNode} from 'react';
import {Card} from '@astryxdesign/core';

/**
 * The surface a demo's interface sits on. It is a real Card at a low
 * resting elevation, so "View components" never names a component the demo fakes;
 * the gallery classes only place it on the canvas.
 */
export function DemoCard({
  className,
  padding,
  children,
}: {
  className: string;
  padding?: ComponentProps<typeof Card>['padding'];
  children: ReactNode;
}) {
  return (
    <Card elevation="low" padding={padding} className={className}>
      {children}
    </Card>
  );
}
