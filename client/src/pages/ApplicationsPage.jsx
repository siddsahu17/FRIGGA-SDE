// The applications page: the list, its filters, and the add, edit and delete pop-ups.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router';
import {
  createApplication,
  deleteApplication,
  updateApplication,
} from '../api/applications.api.js';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ApplicationTable from '../components/ApplicationTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import Spinner from '../components/Spinner.jsx';
import { useApplications } from '../hooks/useApplications.js';
import '../styles/applications.css';

/** Lists the user's applications and lets them add, edit and delete. */
export default function ApplicationsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // A dashboard card passes its status along, so the list opens already filtered.
  const { items, pagination, error, isLoading, query, setFilters, setPage, reload } =
    useApplications(location.state?.status);

  // null: closed. { application: null }: adding. { application }: editing that one.
  // The dashboard's "add your first application" link opens the form straight away.
  const [form, setForm] = useState(location.state?.openForm ? { application: null } : null);
  const [deleting, setDeleting] = useState(null);

  const openAddForm = () => setForm({ application: null });
  const openEditForm = (application) => setForm({ application });

  function closeForm() {
    setForm(null);
    // Forget the dashboard's request, or refreshing the page would open the form again.
    if (location.state?.openForm) navigate('/applications', { replace: true });
  }

  async function handleSave(body) {
    if (form.application) {
      await updateApplication(form.application.id, body);
      toast.success('Application updated');
    } else {
      await createApplication(body);
      toast.success('Application added');
    }
    // During a slow save the user may press Escape and open another form. Leave that one open.
    setForm((current) => (current === form ? null : current));
    if (location.state?.openForm) navigate('/applications', { replace: true });
    reload();
  }

  async function handleDelete() {
    await deleteApplication(deleting.id);
    toast.success('Application deleted');
    setDeleting((current) => (current === deleting ? null : current));
    reload();
  }

  function renderList() {
    if (error) return <ErrorMessage message={error.message} onRetry={reload} />;

    if (items.length === 0) {
      if (isLoading) return <Spinner />;

      if (query.search || query.status) {
        return <EmptyState title="No matches" message="Try another search or status." />;
      }

      return (
        <EmptyState title="No applications yet" message="Add the first one to start tracking.">
          <button type="button" className="button" onClick={openAddForm}>
            Add your first application
          </button>
        </EmptyState>
      );
    }

    // While a new page loads, the old rows stay visible but faded, so the page does not jump.
    return (
      <div className={isLoading ? 'stack faded' : 'stack'} aria-busy={isLoading}>
        <ApplicationTable applications={items} onEdit={openEditForm} onDelete={setDeleting} />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="page-header">
        <h1>Applications</h1>
        <button type="button" className="button" onClick={openAddForm}>
          Add application
        </button>
      </div>

      <FilterBar filters={query} onChange={setFilters} />
      {renderList()}

      {form && (
        <Modal
          title={form.application ? 'Edit application' : 'Add application'}
          onClose={closeForm}
        >
          <ApplicationForm
            application={form.application}
            onSubmit={handleSave}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete application?"
          message={`${deleting.role} at ${deleting.company} will be deleted for good.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
