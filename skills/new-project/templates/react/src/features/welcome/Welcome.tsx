'use client';

import { Button } from '@ui-sdk/react/button';
import { useState } from 'react';

export function Welcome({ name }: { name: string }) {
  const [count, setCount] = useState(0);

  return (
    <section aria-labelledby="welcome-title" className="mx-auto flex max-w-xl flex-col gap-4 p-8">
      <h1 id="welcome-title" className="text-3xl font-semibold">
        Hello, {name}
      </h1>
      <Button
        onClick={() => setCount((value) => value + 1)}
        className="w-fit rounded-md bg-black px-4 py-2 text-white"
      >
        Count
      </Button>
      <p role="status">Clicked {count} times</p>
    </section>
  );
}
