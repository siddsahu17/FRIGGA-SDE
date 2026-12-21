// Tests the two main pages with a fake API.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/api/applications.api.js';
import ApplicationsPage from '../src/pages/ApplicationsPage.jsx';
import DashboardPage from '../src/pages/DashboardPage.jsx';

vi.mock('../src/api/applications.api.js');
// The chart needs real element sizes, which the simulated browser does not have.
vi.mock('../src/components/StatusChart.jsx', () => ({ default: () => <p>Chart</p> }));

const application = { id: '1', company: 'Frigga', role: 'Intern', status: 'applied' };

const listOf = (items, pagination = {}) => ({
  items,
  pagination: { page: 1, limit: 10, total: items.length, totalPages: 1, ...pagination },
});

function renderPages(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('applications page', () => {
  it('shows an error and loads again when asked', async () => {
    api.listApplications.mockRejectedValueOnce(new Error('Cannot reach the server'));
    api.listApplications.mockResolvedValueOnce(listOf([application]));
    renderPages('/applications');

    expect(await screen.findByText('Cannot reach the server')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Frigga')).toBeInTheDocument();
  });

  it('saves an edited application and reloads the list', async () => {
    api.listApplications.mockResolvedValue(listOf([application]));
    api.updateApplication.mockResolvedValue({});
    renderPages('/applications');

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Frigga' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Edit application' }));
    await userEvent.selectOptions(dialog.getByLabelText('Status'), 'Interview');
    await userEvent.click(dialog.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.updateApplication).toHaveBeenCalledWith(
      '1',
      expect.objectContaining({ company: 'Frigga', status: 'interview' }),
    );
    expect(api.listApplications).toHaveBeenCalledTimes(2);
  });

  it('deletes only after confirmation', async () => {
    api.listApplications.mockResolvedValueOnce(listOf([application]));
    api.listApplications.mockResolvedValueOnce(listOf([], { totalPages: 0 }));
    api.deleteApplication.mockResolvedValue();
    renderPages('/applications');

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Frigga' }));
    expect(api.deleteApplication).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
    expect(api.deleteApplication).toHaveBeenCalledWith('1');
  });

  it('shows a failed save or delete inside the pop-up and keeps it open', async () => {
    api.listApplications.mockResolvedValue(listOf([application]));
    api.updateApplication.mockRejectedValue(new Error('Save failed'));
    api.deleteApplication.mockRejectedValue(new Error('Delete failed'));
    renderPages('/applications');

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Frigga' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    const form = within(screen.getByRole('dialog', { name: 'Edit application' }));
    expect(await form.findByRole('alert')).toHaveTextContent('Save failed');
    await userEvent.click(form.getByRole('button', { name: 'Cancel' }));

    await userEvent.click(screen.getByRole('button', { name: 'Delete Frigga' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const confirm = within(screen.getByRole('dialog', { name: 'Delete application?' }));
    expect(await confirm.findByRole('alert')).toHaveTextContent('Delete failed');
  });

  it('goes to the last page that exists when the current page becomes empty', async () => {
    // Editing the only item on page 2 makes it stop matching the filter.
    let totalPages = 2;
    api.listApplications.mockImplementation(async ({ page }) =>
      listOf(page <= totalPages ? [application] : [], { page, totalPages }),
    );
    api.updateApplication.mockImplementation(async () => {
      totalPages = 1;
    });
    renderPages('/applications');

    await userEvent.selectOptions(await screen.findByLabelText('Status'), 'Applied');
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    await screen.findByText(/Page 2 of 2/);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Frigga' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(api.listApplications).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, status: 'applied' }),
      ),
    );
    expect(await screen.findByText('Frigga')).toBeInTheDocument();
  });
});

describe('dashboard page', () => {
  it('takes a new user straight to the add form', async () => {
    api.getStats.mockResolvedValue({ total: 0, byStatus: {}, upcomingFollowUps: [] });
    api.listApplications.mockResolvedValue(listOf([]));
    renderPages('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Add your first application' }));

    expect(await screen.findByRole('dialog', { name: 'Add application' })).toBeInTheDocument();
  });

  it('opens the list filtered by the status of the clicked card', async () => {
    api.getStats.mockResolvedValue({
      total: 1,
      byStatus: { wishlist: 0, applied: 1, oa: 0, interview: 0, offer: 0, rejected: 0 },
      upcomingFollowUps: [],
    });
    api.listApplications.mockResolvedValue(listOf([application]));
    renderPages('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Applied 1' }));

    expect(await screen.findByLabelText('Status')).toHaveValue('applied');
    expect(api.listApplications).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'applied' }),
    );
  });

  it('shows the counts and upcoming follow-ups', async () => {
    api.getStats.mockResolvedValue({
      total: 7,
      byStatus: { wishlist: 0, applied: 5, oa: 0, interview: 2, offer: 0, rejected: 0 },
      upcomingFollowUps: [{ ...application, followUpDate: '2999-01-01T00:00:00.000Z' }],
    });
    renderPages('/');

    expect(await screen.findByText('7')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('1 Jan 2999')).toBeInTheDocument();
  });
});
