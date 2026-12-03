import { fireEvent, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { lazyPage } from './lazy-page';
import { render } from './test/render';

const Hello = ({ name }: { name: string }) => <p>Hello {name}</p>;

test('shows a skeleton until the chunk arrives, then the page with its props', async () => {
  let arrive: (component: typeof Hello) => void = () => {};
  const Page = lazyPage<{ name: string }>(() => new Promise((resolve) => (arrive = resolve)));
  render(<Page name="Ada" />);
  expect(screen.getByRole('status', { name: 'Loading the page' })).toHaveAttribute('aria-busy');
  arrive(Hello);
  expect(await screen.findByText('Hello Ada')).toBeInTheDocument();
});

test('a chunk that fails once is tried again without showing an error', async () => {
  const load = vi
    .fn<() => Promise<typeof Hello>>()
    .mockRejectedValueOnce(new Error('chunk'))
    .mockResolvedValue(Hello);
  const Page = lazyPage<{ name: string }>(load);
  render(<Page name="Ada" />);
  expect(await screen.findByText('Hello Ada', {}, { timeout: 3000 })).toBeInTheDocument();
  expect(load).toHaveBeenCalledTimes(2);
});

test('a chunk that keeps failing is reported with a button that tries again', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  let broken = true;
  const load = vi.fn(() => (broken ? Promise.reject(new Error('chunk')) : Promise.resolve(Hello)));
  const Page = lazyPage<{ name: string }>(load);
  render(<Page name="Ada" />);
  expect(await screen.findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent(
    'could not be loaded',
  );
  broken = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Hello Ada')).toBeInTheDocument();
});

test('preload makes the page render at once', async () => {
  const Page = lazyPage<{ name: string }>(() => Promise.resolve(Hello));
  await Page.preload();
  render(<Page name="Ada" />);
  expect(screen.getByText('Hello Ada')).toBeInTheDocument();
});
