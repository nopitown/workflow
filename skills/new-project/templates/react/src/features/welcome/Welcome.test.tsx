import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Welcome } from './Welcome';

describe('Welcome', () => {
  it('greets by name', () => {
    render(<Welcome name="Ada" />);
    expect(screen.getByRole('heading', { name: 'Hello, Ada' })).toBeInTheDocument();
  });

  it('counts clicks', async () => {
    render(<Welcome name="Ada" />);
    await userEvent.click(screen.getByRole('button', { name: 'Count' }));
    expect(screen.getByRole('status')).toHaveTextContent('Clicked 1 times');
  });
});
