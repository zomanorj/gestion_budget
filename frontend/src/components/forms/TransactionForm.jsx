import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';

const initialState = {
  title: '',
  amount: '',
  transaction_type: 'expense',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
};

function TransactionForm({ show, onHide, onSubmit, categories, initialValues, busy }) {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialValues) {
      setForm({
        title: initialValues.title,
        amount: initialValues.amount,
        transaction_type: initialValues.transaction_type,
        category: initialValues.category || '',
        date: initialValues.date,
        notes: initialValues.notes || '',
      });
    } else {
      setForm(initialState);
    }
    setError('');
  }, [initialValues, show]);

  const filteredCategories = categories.filter((item) => item.category_type === form.transaction_type);

  const handleChange = ({ target }) => {
    const nextForm = { ...form, [target.name]: target.value };
    if (target.name === 'transaction_type') {
      nextForm.category = '';
    }
    setForm(nextForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.amount || !form.date) {
      setError('Merci de compléter le libellé, le montant et la date.');
      return;
    }
    await onSubmit({
      ...form,
      amount: Number(form.amount),
      category: form.category || null,
    });
  };

  return (
    <Modal centered size="lg" show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{initialValues ? 'Modifier la transaction' : 'Nouvelle transaction'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Libellé</Form.Label>
                <Form.Control name="title" value={form.title} onChange={handleChange} maxLength={150} />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Montant</Form.Label>
                <Form.Control name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={handleChange} />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Type</Form.Label>
                <Form.Select name="transaction_type" value={form.transaction_type} onChange={handleChange}>
                  <option value="expense">Dépense</option>
                  <option value="income">Revenu</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Catégorie</Form.Label>
                <Form.Select name="category" value={form.category} onChange={handleChange}>
                  <option value="">Sans catégorie</option>
                  {filteredCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Date</Form.Label>
                <Form.Control name="date" type="date" value={form.date} onChange={handleChange} />
              </Form.Group>
            </Col>
            <Col xs={12}>
              <Form.Group>
                <Form.Label>Notes</Form.Label>
                <Form.Control as="textarea" rows={4} name="notes" value={form.notes} onChange={handleChange} maxLength={1000} />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={busy}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default TransactionForm;
