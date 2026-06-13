import { Col, Row } from 'react-bootstrap';

function PageHeader({ title, subtitle, actions }) {
  return (
    <Row className="align-items-center mb-4 g-3">
      <Col>
        <div className="page-title-block">
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </Col>
      {actions ? <Col xs="auto">{actions}</Col> : null}
    </Row>
  );
}

export default PageHeader;
