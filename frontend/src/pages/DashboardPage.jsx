import { useEffect, useState } from 'react';
import { Badge, Card, Col, Row, Table } from 'react-bootstrap';
import { Doughnut } from 'react-chartjs-2';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import { api } from '../services/api';
import { formatCurrency, formatDate } from '../services/formatters';

ChartJS.register(ArcElement, Tooltip, Legend);

function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/')
      .then((response) => setData(response.data))
      .catch(() => setError("Impossible de charger le tableau de bord pour l'instant."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingBlock label="Chargement du tableau de bord..." />;
  }

  if (error) {
    return <EmptyState title="Chargement impossible" description={error} />;
  }

  const chartData = {
    labels: data.expenses_by_category.map((item) => item.category__name),
    datasets: [
      {
        data: data.expenses_by_category.map((item) => Number(item.total)),
        backgroundColor: data.expenses_by_category.map((item) => item.category__color),
        borderWidth: 0,
      },
    ],
  };

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue synthétique de votre situation financière et des mouvements récents."
      />
      <Row className="g-4 mb-4">
        <Col md={6} xl={3}>
          <MetricCard title="Solde total" value={formatCurrency(data.summary.balance)} accent="primary" />
        </Col>
        <Col md={6} xl={3}>
          <MetricCard title="Revenus du mois" value={formatCurrency(data.summary.income_month)} accent="success" />
        </Col>
        <Col md={6} xl={3}>
          <MetricCard title="Dépenses du mois" value={formatCurrency(data.summary.expense_month)} accent="danger" />
        </Col>
        <Col md={6} xl={3}>
          <MetricCard title="Épargne du mois" value={formatCurrency(data.summary.savings_month)} accent="info" />
        </Col>
      </Row>
      <Row className="g-4">
        <Col lg={5}>
          <Card className="panel-card h-100">
            <Card.Body>
              <Card.Title>Répartition des dépenses</Card.Title>
              {data.expenses_by_category.length ? (
                <div className="chart-wrap">
                  <Doughnut data={chartData} />
                </div>
              ) : (
                <EmptyState
                  title="Aucune donnée"
                  description="Ajoutez des transactions de dépense ce mois-ci pour voir la répartition par catégorie."
                />
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={7}>
          <Card className="panel-card h-100">
            <Card.Body>
              <Card.Title>Transactions récentes</Card.Title>
              {data.recent_transactions.length ? (
                <Table responsive hover className="align-middle mt-3">
                  <thead>
                    <tr>
                      <th>Libellé</th>
                      <th>Catégorie</th>
                      <th>Date</th>
                      <th className="text-end">Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent_transactions.map((transaction) => (
                      <tr key={transaction.id}>
                        <td>{transaction.title}</td>
                        <td>
                          <Badge bg="light" text="dark">
                            {transaction.category_name || 'Sans catégorie'}
                          </Badge>
                        </td>
                        <td>{formatDate(transaction.date)}</td>
                        <td className={`text-end fw-semibold ${transaction.transaction_type === 'income' ? 'text-success' : 'text-danger'}`}>
                          {transaction.transaction_type === 'income' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <EmptyState
                  title="Aucune transaction récente"
                  description="Commencez par enregistrer vos premières opérations pour alimenter le dashboard."
                />
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}

export default DashboardPage;
