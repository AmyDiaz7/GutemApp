"use client";

import { useState } from "react";

export function useCatalogPagination(itemCount: number) {
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);

  // Conserva una página disponible aunque no haya resultados y limita la página si los filtros reducen la lista.
  const pageCount = Math.max(1, Math.ceil(itemCount / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    pageCount,
    currentPage,
    pageSize,
    setPageSize,
    setPage,
    startIndex: (currentPage - 1) * pageSize,
    endIndex: currentPage * pageSize,
    firstItem: itemCount ? (currentPage - 1) * pageSize + 1 : 0,
    lastItem: Math.min(currentPage * pageSize, itemCount),
  };
}
