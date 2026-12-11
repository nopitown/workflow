import preview from '../../../.storybook/preview';

import { Welcome } from './Welcome';

const meta = preview.meta({
  title: 'Welcome/Welcome',
  component: Welcome,
  args: { name: 'Ada' },
});

export const Default = meta.story({});

export const LongName = meta.story({
  args: { name: 'Ada Lovelace, Countess of Lovelace' },
});
