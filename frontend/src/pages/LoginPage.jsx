import { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Tab, Tabs } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { IoLockClosedOutline, IoPersonAddOutline } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { login, signup, isAuthenticated } = useAuth();
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const extractError = (requestError) =>
    requestError?.response?.data?.detail ||
    requestError?.response?.data?.non_field_errors?.[0] ||
    requestError?.response?.data?.confirm_password?.[0] ||
    requestError?.response?.data?.username?.[0] ||
    requestError?.response?.data?.email?.[0] ||
    'Une erreur est survenue. Veuillez réessayer.';

  const handleLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(loginForm);
    } catch (requestError) {
      setError(extractError(requestError));
    } finally {
      setBusy(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signup(signupForm);
    } catch (requestError) {
      setError(extractError(requestError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <Container>
        <Row className="justify-content-center">
          <Col lg={10}>
            <Card className="auth-card shadow-lg border-0">
              <Row className="g-0">
                <Col lg={5} className="auth-side-panel">
                  <div>
                    <span className="eyebrow">Gestion financière personnelle</span>
                    <h1>Pilotez votre budget avec une vue claire sur vos revenus, dépenses et objectifs.</h1>
                    <p>
                      Une application V1 complète pour centraliser vos transactions, suivre vos budgets mensuels et visualiser vos statistiques.
                    </p>
                  </div>
                </Col>
                <Col lg={7}>
                  <Card.Body className="p-4 p-md-5">
                    {error ? <Alert variant="danger">{error}</Alert> : null}
                    <Tabs defaultActiveKey="login" className="mb-4">
                      <Tab eventKey="login" title="Connexion">
                        <Form onSubmit={handleLogin}>
                          <Row className="g-3">
                            <Col xs={12}>
                              <Form.Group>
                                <Form.Label>Nom d'utilisateur</Form.Label>
                                <Form.Control
                                  value={loginForm.username}
                                  onChange={(event) => setLoginForm({ ...loginForm, username: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col xs={12}>
                              <Form.Group>
                                <Form.Label>Mot de passe</Form.Label>
                                <Form.Control
                                  type="password"
                                  value={loginForm.password}
                                  onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col xs={12}>
                              <Button type="submit" variant="primary" className="w-100" disabled={busy}>
                                <IoLockClosedOutline className="me-2" />
                                {busy ? 'Connexion...' : 'Se connecter'}
                              </Button>
                            </Col>
                          </Row>
                        </Form>
                      </Tab>
                      <Tab eventKey="signup" title="Inscription">
                        <Form onSubmit={handleSignup}>
                          <Row className="g-3">
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Prénom</Form.Label>
                                <Form.Control
                                  value={signupForm.first_name}
                                  onChange={(event) => setSignupForm({ ...signupForm, first_name: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Nom</Form.Label>
                                <Form.Control
                                  value={signupForm.last_name}
                                  onChange={(event) => setSignupForm({ ...signupForm, last_name: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Nom d'utilisateur</Form.Label>
                                <Form.Control
                                  required
                                  value={signupForm.username}
                                  onChange={(event) => setSignupForm({ ...signupForm, username: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Email</Form.Label>
                                <Form.Control
                                  type="email"
                                  required
                                  value={signupForm.email}
                                  onChange={(event) => setSignupForm({ ...signupForm, email: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Mot de passe</Form.Label>
                                <Form.Control
                                  type="password"
                                  required
                                  minLength={8}
                                  value={signupForm.password}
                                  onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col md={6}>
                              <Form.Group>
                                <Form.Label>Confirmation</Form.Label>
                                <Form.Control
                                  type="password"
                                  required
                                  minLength={8}
                                  value={signupForm.confirm_password}
                                  onChange={(event) => setSignupForm({ ...signupForm, confirm_password: event.target.value })}
                                />
                              </Form.Group>
                            </Col>
                            <Col xs={12}>
                              <Button type="submit" variant="success" className="w-100" disabled={busy}>
                                <IoPersonAddOutline className="me-2" />
                                {busy ? 'Création...' : 'Créer un compte'}
                              </Button>
                            </Col>
                          </Row>
                        </Form>
                      </Tab>
                    </Tabs>
                  </Card.Body>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default LoginPage;
