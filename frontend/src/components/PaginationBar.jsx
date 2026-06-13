import { Pagination } from 'react-bootstrap';

function PaginationBar({ page, pageSize, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (totalPages <= 1) {
    return null;
  }

  const items = [];
  for (let index = 1; index <= totalPages; index += 1) {
    items.push(
      <Pagination.Item key={index} active={index === page} onClick={() => onPageChange(index)}>
        {index}
      </Pagination.Item>,
    );
  }

  return (
    <Pagination className="mb-0">
      <Pagination.Prev disabled={page === 1} onClick={() => onPageChange(page - 1)} />
      {items}
      <Pagination.Next disabled={page === totalPages} onClick={() => onPageChange(page + 1)} />
    </Pagination>
  );
}

export default PaginationBar;
