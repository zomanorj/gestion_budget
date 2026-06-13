import { Card } from 'react-bootstrap';

function MetricCard({ title, value, accent = 'primary', helper }) {
  return (
    <Card className={`metric-card border-${accent}`}>
      <Card.Body>
        <span className="metric-label">{title}</span>
        <h3>{value}</h3>
        {helper ? <p>{helper}</p> : null}
      </Card.Body>
    </Card>
  );
}

export default MetricCard;
