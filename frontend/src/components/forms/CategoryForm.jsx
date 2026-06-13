import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';

const initialState = {
  name: '',
  description: '',
  color: '#0d6efd',
  category_type: 'expense',
};

function CategoryForm({ show, onHide, onSubmit, initialValues, busy }) {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(
      initialValues
        ? {
            name: initialValues.name,
            description: initialValues.description,
            color: initialValues.color,
            category_type: initialValues.category_type,
          }
        : initialState,
    );
    setError('');
  }, [initialValues, show]);

  const handleChange = ({ target }) => {
    setForm({ ...form, [target.name]: target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Le nom de la catégorie est obligatoire.');
      return;
    }
    await onSubmit(form);
  };

  return (
    <Modal centered show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{initialValues ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group>
                <Form.Label>Nom</Form.Label>
                <Form.Control name="name" value={form.name} onChange={handleChange} maxLength={120} />
              </Form.Group>
            </Col>
            <Col xs={12}>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control name="description" value={form.description} onChange={handleChange} maxLength={255} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Couleur</Form.Label>
                <Form.Control name="color" type="color" value={form.color} onChange={handleChange} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Type</Form.Label>
                <Form.Select name="category_type" value={form.category_type} onChange={handleChange}>
                  <option value="expense">Dépense</option>
                  <option value="income">Revenu</option>
                </Form.Select>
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

export default CategoryForm;
