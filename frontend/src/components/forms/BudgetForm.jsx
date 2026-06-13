import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';

function monthToApiValue(value) {
  return `${value}-01`;
}

function apiToMonthValue(value) {
  return value.slice(0, 7);
}

function BudgetForm({ show, onHide, onSubmit, categories, initialValues, busy }) {
  const [form, setForm] = useState({
    category: '',
    amount: '',
    month: new Date().toISOString().slice(0, 7),
  });
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(
      initialValues
        ? {
            category: initialValues.category,
            amount: initialValues.amount,
            month: apiToMonthValue(initialValues.month),
          }
        : {
            category: '',
            amount: '',
            month: new Date().toISOString().slice(0, 7),
          },
    );
    setError('');
  }, [initialValues, show]);

  const handleChange = ({ target }) => {
    setForm({ ...form, [target.name]: target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.category || !form.amount || !form.month) {
      setError('Merci de compléter la catégorie, le montant et le mois.');
      return;
    }
    await onSubmit({
      category: Number(form.category),
      amount: Number(form.amount),
      month: monthToApiValue(form.month),
    });
  };

  return (
    <Modal centered show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{initialValues ? 'Modifier le budget' : 'Nouveau budget'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group>
                <Form.Label>Catégorie</Form.Label>
                <Form.Select name="category" value={form.category} onChange={handleChange}>
                  <option value="">Sélectionner</option>
                  {categories
                    .filter((category) => category.category_type === 'expense')
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Mois</Form.Label>
                <Form.Control name="month" type="month" value={form.month} onChange={handleChange} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Montant</Form.Label>
                <Form.Control name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={handleChange} />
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

export default BudgetForm;
