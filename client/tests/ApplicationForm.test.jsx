// Tests the add/edit form: validation and what it sends.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import ApplicationForm from '../src/components/ApplicationForm.jsx';

const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

it('shows errors and does not submit when the input is invalid', async () => {
  const onSubmit = vi.fn();
  render(<ApplicationForm onSubmit={onSubmit} onCancel={vi.fn()} />);

  await userEvent.type(screen.getByLabelText('Job link (optional)'), 'not a link');
  await save();

  expect(screen.getByText('Company is required')).toBeInTheDocument();
  expect(screen.getByText('Role is required')).toBeInTheDocument();
  expect(screen.getByText('Job link must start with http:// or https://')).toBeInTheDocument();
  expect(screen.getByLabelText('Company')).toBeInvalid();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('submits trimmed values, with null for empty fields', async () => {
  const onSubmit = vi.fn();
  render(<ApplicationForm onSubmit={onSubmit} onCancel={vi.fn()} />);

  await userEvent.type(screen.getByLabelText('Company'), '  Frigga  ');
  await userEvent.type(screen.getByLabelText('Role'), 'Intern');
  await save();

  expect(onSubmit).toHaveBeenCalledWith({
    company: 'Frigga',
    role: 'Intern',
    status: 'applied',
    location: null,
    jobLink: null,
    appliedDate: null,
    followUpDate: null,
    notes: null,
  });
});

it('fills in the current values when editing', () => {
  const application = {
    company: 'Frigga',
    role: 'Intern',
    status: 'interview',
    followUpDate: '2026-03-01T00:00:00.000Z',
  };
  render(<ApplicationForm application={application} onSubmit={vi.fn()} onCancel={vi.fn()} />);

  expect(screen.getByLabelText('Company')).toHaveValue('Frigga');
  expect(screen.getByLabelText('Status')).toHaveValue('interview');
  expect(screen.getByLabelText('Follow up on (optional)')).toHaveValue('2026-03-01');
});

it("shows the API's message next to the matching field", async () => {
  const apiError = Object.assign(new Error('Validation failed'), {
    details: [{ field: 'company', message: 'Company is not allowed' }],
  });
  render(<ApplicationForm onSubmit={vi.fn().mockRejectedValue(apiError)} onCancel={vi.fn()} />);

  await userEvent.type(screen.getByLabelText('Company'), 'Frigga');
  await userEvent.type(screen.getByLabelText('Role'), 'Intern');
  await save();

  expect(await screen.findByText('Company is not allowed')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
});
