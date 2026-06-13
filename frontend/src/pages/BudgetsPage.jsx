import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, ProgressBar, Table } from 'react-bootstrap';
import { IoAddOutline, IoCreateOutline, IoTrashOutline } from 'react-icons/io5';
import BudgetForm from '../components/forms/BudgetForm';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import PageHeader from '../components/PageHeader';
import PaginationBar from '../components/PaginationBar';
import { usePaginatedResource } from '../hooks/usePaginatedResource';
import { api } from '../services/api';
import { formatCurrency, toMonthInputValue } from '../services/formatters';

function BudgetsPage() {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const { items, loading, error, pagination, params, setParams, refresh } = usePaginatedResource('/budgets/', {
    page: 1,
    page_size: 8,
    ordering: '-month',
    month: toMonthInputValue(),
  });

  useEffect(() => {
    api.get('/categories/', { params: { page_size: 100 } }).then((response) => setCategories(response.data.results));
  }, []);

  const handleSave = async (payload) => {
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      if (editingItem) {
        await api.put(`/budgets/${editingItem.id}/`, payload);
      } else {
        await api.post('/budgets/', payload);
      }
      setFeedback({ type: 'success', message: 'Budget enregistré avec succès.' });
      setShowForm(false);
      setEditingItem(null);
      refresh();
    } catch (requestError) {
      const message = requestError?.response?.data?.category?.[0] || requestError?.response?.data?.non_field_errors?.[0] || "Impossible d'enregistrer le budget.";
      setFeedback({ type: 'danger', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await api.delete(`/budgets/${deletingItem.id}/`);
      setFeedback({ type: 'success', message: 'Budget supprimé.' });
      setDeletingItem(null);
      refresh();
    } catch (requestError) {
      setFeedback({ type: 'danger', message: 'La suppression a échoué.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Budgets"
        subtitle="Définissez vos plafonds mensuels par catégorie et surveillez leur consommation."
        actions={
          <Button onClick={() => setShowForm(true)}>
            <IoAddOutline className="me-2" />
            Nouveau budget
          </Button>
        }
      />

      {feedback.message ? <Alert variant={feedback.type}>{feedback.message}</Alert> : null}

      <Card className="panel-card mb-4">
        <Card.Body>
          <Form.Group style={{ maxWidth: 240 }}>
            <Form.Label>Mois</Form.Label>
            <Form.Control
              type="month"
              value={params.month}
              onChange={(event) => setParams({ ...params, page: 1, month: event.target.value })}
            />
          </Form.Group>
        </Card.Body>
      </Card>

      <Card className="panel-card">
        <Card.Body>
          {loading ? (
            <LoadingBlock label="Chargement des budgets..." />
          ) : error ? (
            <EmptyState title="Chargement impossible" description={error} />
          ) : items.length ? (
            <>
              <Table responsive hover className="align-middle">
                <thead>
                  <tr>
                    <th>Catégorie</th>
                    <th>Mois</th>
                    <th className="text-end">Budget</th>
                    <th className="text-end">Dépensé</th>
                    <th>Progression</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((budget) => (
                    <tr key={budget.id}>
                      <td className="fw-semibold">{budget.category_name}</td>
                      <td>{budget.month.slice(0, 7)}</td>
                      <td className="text-end">{formatCurrency(budget.amount)}</td>
                      <td className="text-end">{formatCurrency(budget.spent)}</td>
                      <td style={{ minWidth: 220 }}>
                        <ProgressBar
                          now={Math.min(Number(budget.usage_percentage), 100)}
                          variant={Number(budget.usage_percentage) > 100 ? 'danger' : 'success'}
                          label={`${budget.usage_percentage}%`}
                        />
                      </td>
                      <td className="text-end">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => {
                            setEditingItem(budget);
                            setShowForm(true);
                          }}
                        >
                          <IoCreateOutline />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => setDeletingItem(budget)}>
                          <IoTrashOutline />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted small">{pagination.count} budget(s)</span>
                <PaginationBar
                  page={params.page}
                  pageSize={params.page_size}
                  total={pagination.count}
                  onPageChange={(page) => setParams({ ...params, page })}
                />
              </div>
            </>
          ) : (
            <EmptyState
              title="Aucun budget"
              description="Aucun budget n'est défini pour le mois sélectionné."
            />
          )}
        </Card.Body>
      </Card>

      <BudgetForm
        show={showForm}
        onHide={() => {
          setShowForm(false);
          setEditingItem(null);
        }}
        onSubmit={handleSave}
        categories={categories}
        initialValues={editingItem}
        busy={submitting}
      />

      <ConfirmModal
        show={Boolean(deletingItem)}
        title="Supprimer le budget"
        body={`Confirmez-vous la suppression du budget "${deletingItem?.category_name || ''}" ?`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingItem(null)}
        busy={submitting}
      />
    </>
  );
}

export default BudgetsPage;
