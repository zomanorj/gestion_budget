import { useState } from 'react';
import { Alert, Badge, Button, Card, Table } from 'react-bootstrap';
import { IoAddOutline, IoCreateOutline, IoTrashOutline } from 'react-icons/io5';
import CategoryForm from '../components/forms/CategoryForm';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import PageHeader from '../components/PageHeader';
import PaginationBar from '../components/PaginationBar';
import { usePaginatedResource } from '../hooks/usePaginatedResource';
import { api } from '../services/api';

function CategoriesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const { items, loading, error, pagination, params, setParams, refresh } = usePaginatedResource('/categories/', {
    page: 1,
    page_size: 8,
    ordering: 'name',
  });

  const handleSave = async (payload) => {
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      if (editingItem) {
        await api.put(`/categories/${editingItem.id}/`, payload);
      } else {
        await api.post('/categories/', payload);
      }
      setFeedback({ type: 'success', message: 'Catégorie enregistrée avec succès.' });
      setShowForm(false);
      setEditingItem(null);
      refresh();
    } catch (requestError) {
      const message = requestError?.response?.data?.non_field_errors?.[0] || "Impossible d'enregistrer la catégorie.";
      setFeedback({ type: 'danger', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await api.delete(`/categories/${deletingItem.id}/`);
      setFeedback({ type: 'success', message: 'Catégorie supprimée.' });
      setDeletingItem(null);
      refresh();
    } catch (requestError) {
      setFeedback({ type: 'danger', message: 'Suppression impossible. Vérifiez les données associées.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Catégories"
        subtitle="Organisez vos revenus et dépenses avec des catégories dédiées."
        actions={
          <Button onClick={() => setShowForm(true)}>
            <IoAddOutline className="me-2" />
            Nouvelle catégorie
          </Button>
        }
      />

      {feedback.message ? <Alert variant={feedback.type}>{feedback.message}</Alert> : null}

      <Card className="panel-card">
        <Card.Body>
          {loading ? (
            <LoadingBlock label="Chargement des catégories..." />
          ) : error ? (
            <EmptyState title="Chargement impossible" description={error} />
          ) : items.length ? (
            <>
              <Table responsive hover className="align-middle">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Couleur</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((category) => (
                    <tr key={category.id}>
                      <td className="fw-semibold">{category.name}</td>
                      <td>
                        <Badge bg={category.category_type === 'income' ? 'success' : 'secondary'}>
                          {category.category_type === 'income' ? 'Revenu' : 'Dépense'}
                        </Badge>
                      </td>
                      <td>{category.description || '-'}</td>
                      <td>
                        <span className="color-dot" style={{ backgroundColor: category.color }} />
                        {category.color}
                      </td>
                      <td className="text-end">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => {
                            setEditingItem(category);
                            setShowForm(true);
                          }}
                        >
                          <IoCreateOutline />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => setDeletingItem(category)}>
                          <IoTrashOutline />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted small">{pagination.count} catégorie(s)</span>
                <PaginationBar
                  page={params.page}
                  pageSize={params.page_size}
                  total={pagination.count}
                  onPageChange={(page) => setParams({ ...params, page })}
                />
              </div>
            </>
          ) : (
            <EmptyState title="Aucune catégorie" description="Ajoutez vos premières catégories pour structurer vos analyses." />
          )}
        </Card.Body>
      </Card>

      <CategoryForm
        show={showForm}
        onHide={() => {
          setShowForm(false);
          setEditingItem(null);
        }}
        onSubmit={handleSave}
        initialValues={editingItem}
        busy={submitting}
      />

      <ConfirmModal
        show={Boolean(deletingItem)}
        title="Supprimer la catégorie"
        body={`Confirmez-vous la suppression de "${deletingItem?.name || ''}" ?`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingItem(null)}
        busy={submitting}
      />
    </>
  );
}

export default CategoriesPage;
