// Tests the filters above the applications list.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import FilterBar from '../src/components/FilterBar.jsx';

const filters = { search: '', status: '', sort: 'newest' };

it('reports a new status and sort order straight away', async () => {
  const onChange = vi.fn();
  render(<FilterBar filters={filters} onChange={onChange} />);

  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Interview');
  await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'Follow-up date');

  expect(onChange.mock.calls).toEqual([[{ status: 'interview' }], [{ sort: 'followUp' }]]);
});

it('waits for typing to pause, then searches once', async () => {
  const onChange = vi.fn();
  render(<FilterBar filters={filters} onChange={onChange} />);

  await userEvent.type(screen.getByLabelText('Search'), 'frigga');
  expect(onChange).not.toHaveBeenCalled();

  await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
  expect(onChange.mock.calls).toEqual([[{ search: 'frigga' }]]);
});
