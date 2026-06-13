import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { IoAddOutline, IoCreateOutline, IoTrashOutline } from 'react-icons/io5';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import PageHeader from '../components/PageHeader';
import PaginationBar from '../components/PaginationBar';
import TransactionForm from '../components/forms/TransactionForm';
import { usePaginatedResource } from '../hooks/usePaginatedResource';
import { api } from '../services/api';
import { formatCurrency, formatDate } from '../services/formatters';

function TransactionsPage() {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const { items, loading, error, pagination, params, setParams, refresh } = usePaginatedResource('/transactions/', {
    page: 1,
    page_size: 10,
    ordering: '-date',
    start_date: '',
    end_date: '',
    category: '',
  });

  useEffect(() => {
    api.get('/categories/', { params: { page_size: 100 } }).then((response) => setCategories(response.data.results));
  }, []);

  const handleSave = async (payload) => {
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      if (editingItem) {
        await api.put(`/transactions/${editingItem.id}/`, payload);
        setFeedback({ type: 'success', message: 'Transaction mise à jour avec succès.' });
      } else {
        await api.post('/transactions/', payload);
        setFeedback({ type: 'success', message: 'Transaction créée avec succès.' });
      }
      setShowForm(false);
      setEditingItem(null);
      refresh();
    } catch (requestError) {
      const message = requestError?.response?.data?.category?.[0] || "Impossible d'enregistrer la transaction.";
      setFeedback({ type: 'danger', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await api.delete(`/transactions/${deletingItem.id}/`);
      setFeedback({ type: 'success', message: 'Transaction supprimée.' });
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
        title="Transactions"
        subtitle="Suivez vos revenus et dépenses avec filtres, tri et pagination."
        actions={
          <Button onClick={() => setShowForm(true)}>
            <IoAddOutline className="me-2" />
            Nouvelle transaction
          </Button>
        }
      />

      {feedback.message ? <Alert variant={feedback.type}>{feedback.message}</Alert> : null}

      <Card className="panel-card mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label>Date de début</Form.Label>
                <Form.Control
                  type="date"
                  value={params.start_date}
                  onChange={(event) => setParams({ ...params, page: 1, start_date: event.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Date de fin</Form.Label>
                <Form.Control
                  type="date"
                  value={params.end_date}
                  onChange={(event) => setParams({ ...params, page: 1, end_date: event.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Catégorie</Form.Label>
                <Form.Select
                  value={params.category}
                  onChange={(event) => setParams({ ...params, page: 1, category: event.target.value })}
                >
                  <option value="">Toutes</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Tri</Form.Label>
                <Form.Select
                  value={params.ordering}
                  onChange={(event) => setParams({ ...params, page: 1, ordering: event.target.value })}
                >
                  <option value="-date">Date décroissante</option>
                  <option value="date">Date croissante</option>
                  <option value="-amount">Montant décroissant</option>
                  <option value="amount">Montant croissant</option>
                  <option value="title">Libellé A-Z</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="panel-card">
        <Card.Body>
          {loading ? (
            <LoadingBlock label="Chargement des transactions..." />
          ) : error ? (
            <EmptyState title="Chargement impossible" description={error} />
          ) : items.length ? (
            <>
              <Table responsive hover className="align-middle">
                <thead>
                  <tr>
                    <th>Libellé</th>
                    <th>Type</th>
                    <th>Catégorie</th>
                    <th>Date</th>
                    <th className="text-end">Montant</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>
                        <div className="fw-semibold">{transaction.title}</div>
                        {transaction.notes ? <small className="text-muted">{transaction.notes}</small> : null}
                      </td>
                      <td>
                        <Badge bg={transaction.transaction_type === 'income' ? 'success' : 'danger'}>
                          {transaction.transaction_type === 'income' ? 'Revenu' : 'Dépense'}
                        </Badge>
                      </td>
                      <td>{transaction.category_name || 'Sans catégorie'}</td>
                      <td>{formatDate(transaction.date)}</td>
                      <td className={`text-end fw-semibold ${transaction.transaction_type === 'income' ? 'text-success' : 'text-danger'}`}>
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td className="text-end">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => {
                            setEditingItem(transaction);
                            setShowForm(true);
                          }}
                        >
                          <IoCreateOutline />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => setDeletingItem(transaction)}>
                          <IoTrashOutline />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted small">{pagination.count} transaction(s)</span>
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
              title="Aucune transaction"
              description="Ajustez les filtres ou ajoutez votre première transaction."
            />
          )}
        </Card.Body>
      </Card>

      <TransactionForm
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
        title="Supprimer la transaction"
        body={`Confirmez-vous la suppression de "${deletingItem?.title || ''}" ?`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingItem(null)}
        busy={submitting}
      />
    </>
  );
}

export default TransactionsPage;
