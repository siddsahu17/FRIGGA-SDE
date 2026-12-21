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
  const { items, pagination, error, isLoading, query, setFilters, setPage, reload } =
    useApplications();

  // The dashboard's "add your first application" link opens the form straight away.
  const [isFormOpen, setIsFormOpen] = useState(Boolean(location.state?.openForm));
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  function openForm(application) {
    setEditing(application);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    // Forget the dashboard's request, or refreshing the page would open the form again.
    if (location.state?.openForm) navigate('/applications', { replace: true });
  }

  async function handleSave(body) {
    if (editing) {
      await updateApplication(editing.id, body);
    } else {
      await createApplication(body);
    }
    toast.success(editing ? 'Application updated' : 'Application added');
    closeForm();
    reload();
  }

  async function handleDelete() {
    try {
      await deleteApplication(deleting.id);
    } catch (deleteError) {
      toast.error(deleteError.message);
      return;
    }
    toast.success('Application deleted');
    setDeleting(null);
    // Deleting the only item on a page leaves that page empty, so step back one.
    if (items.length === 1 && query.page > 1) {
      setPage(query.page - 1);
    } else {
      reload();
    }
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
          <button type="button" className="button" onClick={() => openForm(null)}>
            Add your first application
          </button>
        </EmptyState>
      );
    }

    // While a new page loads, the old rows stay visible but faded, so the page does not jump.
    return (
      <div className={isLoading ? 'stack faded' : 'stack'} aria-busy={isLoading}>
        <ApplicationTable applications={items} onEdit={openForm} onDelete={setDeleting} />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="page-header">
        <h1>Applications</h1>
        <button type="button" className="button" onClick={() => openForm(null)}>
          Add application
        </button>
      </div>

      <FilterBar filters={query} onChange={setFilters} />
      {renderList()}

      {isFormOpen && (
        <Modal title={editing ? 'Edit application' : 'Add application'} onClose={closeForm}>
          <ApplicationForm
            application={editing ?? undefined}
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
