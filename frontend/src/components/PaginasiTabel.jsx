import { useState } from "react";
import { TablePagination } from "@mui/material";

export function usePaginasi(items = [], defaultRowsPerPage = 10) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);

  const maxPage = Math.max(0, Math.ceil(items.length / rowsPerPage) - 1);
  const safePage = Math.min(page, maxPage);
  const startIndex = safePage * rowsPerPage;
  const pagedItems = items.slice(startIndex, startIndex + rowsPerPage);

  return {
    page: safePage,
    rowsPerPage,
    startIndex,
    pagedItems,
    setPage,
    setRowsPerPage,
  };
}

export default function PaginasiTabel({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25, 50],
}) {
  return (
    <TablePagination
      component="div"
      count={count}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={(_, nextPage) => onPageChange(nextPage)}
      onRowsPerPageChange={(event) => {
        onRowsPerPageChange(parseInt(event.target.value, 10));
      }}
      rowsPerPageOptions={rowsPerPageOptions}
      labelRowsPerPage="Baris:"
      labelDisplayedRows={({ from, to, count: total }) =>
        `${from}–${to} dari ${total}`
      }
    />
  );
}
