import { useEffect, useState } from 'react';
import { Card, Col, Form, Row, Table } from 'react-bootstrap';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import EmptyState from '../components/EmptyState';
import LoadingBlock from '../components/LoadingBlock';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import { api } from '../services/api';
import { formatCurrency, toMonthInputValue } from '../services/formatters';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function StatisticsPage() {
  const [month, setMonth] = useState(toMonthInputValue());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/statistics/', { params: { month } })
      .then((response) => setData(response.data))
      .catch(() => setError("Impossible de charger les statistiques pour l'instant."))
      .finally(() => setLoading(false));
  }, [month]);

  if (loading) {
    return <LoadingBlock label="Chargement des statistiques..." />;
  }

  if (error) {
    return <EmptyState title="Chargement impossible" description={error} />;
  }

  const pieData = {
    labels: data.expenses_by_category.map((item) => item.category__name || item.category_name),
    datasets: [
      {
        data: data.expenses_by_category.map((item) => Number(item.total)),
        backgroundColor: data.expenses_by_category.map((item) => item.category__color || item.category_color),
        borderWidth: 0,
      },
    ],
  };

  const barData = {
    labels: data.monthly_breakdown.map((item) => item.month),
    datasets: [
      {
        label: 'Revenus',
        data: data.monthly_breakdown.map((item) => Number(item.income)),
        backgroundColor: '#198754',
      },
      {
        label: 'Dépenses',
        data: data.monthly_breakdown.map((item) => Number(item.expense)),
        backgroundColor: '#dc3545',
      },
    ],
  };

  return (
    <>
      <PageHeader
        title="Statistiques"
        subtitle="Analysez vos performances mensuelles et la trajectoire de l'année."
        actions={
          <Form.Control
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            style={{ minWidth: 200 }}
          />
        }
      />

      <Row className="g-4 mb-4">
        <Col md={4}>
          <MetricCard title="Revenus" value={formatCurrency(data.summary.income)} accent="success" />
        </Col>
        <Col md={4}>
          <MetricCard title="Dépenses" value={formatCurrency(data.summary.expenses)} accent="danger" />
        </Col>
        <Col md={4}>
          <MetricCard title="Résultat net" value={formatCurrency(data.summary.net)} accent="primary" />
        </Col>
      </Row>

      <Row className="g-4">
        <Col lg={5}>
          <Card className="panel-card h-100">
            <Card.Body>
              <Card.Title>Dépenses par catégorie</Card.Title>
              {data.expenses_by_category.length ? (
                <div className="chart-wrap">
                  <Doughnut data={pieData} />
                </div>
              ) : (
                <EmptyState
                  title="Pas de dépenses sur cette période"
                  description="Aucune transaction de dépense n'a été détectée pour le mois choisi."
                />
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={7}>
          <Card className="panel-card h-100">
            <Card.Body>
              <Card.Title>Vue annuelle</Card.Title>
              <div className="chart-wrap chart-wrap-bar">
                <Bar data={barData} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="panel-card mt-4">
        <Card.Body>
          <Card.Title>Suivi des budgets</Card.Title>
          {data.budget_progress.length ? (
            <Table responsive hover className="align-middle mt-3">
              <thead>
                <tr>
                  <th>Catégorie</th>
                  <th className="text-end">Budget</th>
                  <th className="text-end">Dépensé</th>
                  <th className="text-end">Reste</th>
                  <th className="text-end">Taux</th>
                </tr>
              </thead>
              <tbody>
                {data.budget_progress.map((item) => (
                  <tr key={item.id}>
                    <td>{item.category_name}</td>
                    <td className="text-end">{formatCurrency(item.amount)}</td>
                    <td className="text-end">{formatCurrency(item.spent)}</td>
                    <td className="text-end">{formatCurrency(item.remaining)}</td>
                    <td className="text-end">{item.usage_percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              title="Aucun budget configuré"
              description="Définissez des budgets mensuels pour suivre la consommation par catégorie."
            />
          )}
        </Card.Body>
      </Card>
    </>
  );
}

export default StatisticsPage;
