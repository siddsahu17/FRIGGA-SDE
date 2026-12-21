// Tests the small display components: status badge and follow-up date.
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import FollowUpDate from '../src/components/FollowUpDate.jsx';
import StatusBadge from '../src/components/StatusBadge.jsx';

it('shows the readable name of a status', () => {
  render(<StatusBadge status="oa" />);

  expect(screen.getByText('Online assessment')).toHaveClass('badge-oa');
});

it('shows the calendar day the API sent, in any time zone', () => {
  render(<FollowUpDate date="2999-03-01T00:00:00.000Z" />);

  expect(screen.getByText('1 Mar 2999')).toBeInTheDocument();
});

it('marks a past follow-up as overdue, but not one due today', () => {
  const today = new Date().toLocaleDateString('en-CA');
  render(
    <>
      <FollowUpDate date="2020-01-05T00:00:00.000Z" />
      <FollowUpDate date={`${today}T00:00:00.000Z`} />
    </>,
  );

  expect(screen.getAllByText(/overdue/)).toHaveLength(1);
  expect(screen.getByText('5 Jan 2020 (overdue)')).toBeInTheDocument();
});
