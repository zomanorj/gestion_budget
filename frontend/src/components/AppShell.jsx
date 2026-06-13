import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { IoBarChartOutline, IoGridOutline, IoLogOutOutline, IoPieChartOutline, IoPricetagsOutline, IoSwapHorizontalOutline, IoWalletOutline } from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';

function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <Navbar expand="lg" className="main-navbar shadow-sm">
        <Container fluid="xl">
          <Navbar.Brand as={NavLink} to="/" className="brand-mark">
            <IoWalletOutline />
            <span>BudgetPilot</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav" />
          <Navbar.Collapse id="main-nav">
            <Nav className="me-auto gap-lg-2">
              <Nav.Link as={NavLink} to="/">
                <IoGridOutline /> Tableau de bord
              </Nav.Link>
              <Nav.Link as={NavLink} to="/transactions">
                <IoSwapHorizontalOutline /> Transactions
              </Nav.Link>
              <Nav.Link as={NavLink} to="/categories">
                <IoPricetagsOutline /> Catégories
              </Nav.Link>
              <Nav.Link as={NavLink} to="/budgets">
                <IoPieChartOutline /> Budgets
              </Nav.Link>
              <Nav.Link as={NavLink} to="/statistics">
                <IoBarChartOutline /> Statistiques
              </Nav.Link>
            </Nav>
            <Nav>
              <NavDropdown title={user?.first_name || user?.username || 'Compte'} align="end">
                <NavDropdown.Item onClick={handleLogout}>
                  <IoLogOutOutline className="me-2" />
                  Déconnexion
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <main className="page-wrapper">
        <Container fluid="xl">
          <Outlet />
        </Container>
      </main>
    </div>
  );
}

export default AppShell;
