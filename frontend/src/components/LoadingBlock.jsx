import { Spinner } from 'react-bootstrap';

function LoadingBlock({ label = 'Chargement en cours...' }) {
  return (
    <div className="loading-block">
      <Spinner animation="border" variant="primary" />
      <span>{label}</span>
    </div>
  );
}

export default LoadingBlock;
