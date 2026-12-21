// Sample route for the breakpoints showcase: a compact slice of the real
// component set, rendered inside scaled iframes at 320/768/1280/3840.
// Direction and locale arrive as query params from the frames component.
import { Suspense } from 'react';
import { Sample } from './sample';

export default function SamplePage() {
  return (
    <Suspense fallback={null}>
      <Sample />
    </Suspense>
  );
}
