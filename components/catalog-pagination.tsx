"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getPageNumbers } from "@/lib/product-utils";
import { numberFormatter } from "@/lib/formatters";

type CatalogPaginationProps = {
  currentPage: number;
  firstItem: number;
  lastItem: number;
  pageCount: number;
  pageSize: number;
  resultCount: number;
  resultLabel?: string;
  setPage: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
};

// Comparte el selector de filas y la paginación entre los catálogos.
export function CatalogPagination({
  currentPage,
  firstItem,
  lastItem,
  pageCount,
  pageSize,
  resultCount,
  resultLabel,
  setPage,
  setPageSize,
}: CatalogPaginationProps) {
  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span>
          Mostrando{" "}
          <strong className="font-medium text-foreground">
            {numberFormatter.format(firstItem)}–
            {numberFormatter.format(lastItem)}
          </strong>{" "}
          de{" "}
          <strong className="font-medium text-foreground">
            {numberFormatter.format(resultCount)}
          </strong>
          {resultLabel ? ` ${resultLabel}` : ""}
        </span>
        <label className="flex items-center gap-2">
          Filas:
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              const nextPageSize = Number(value);

              // Ignora valores no válidos y vuelve al inicio porque cambia el número de filas por página.
              if (!Number.isInteger(nextPageSize) || nextPageSize < 1) return;

              setPageSize(nextPageSize);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 w-[76px] rounded-lg border-border bg-background shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              align="start"
              className="w-[var(--radix-select-trigger-width)] min-w-0"
            >
              {[8, 12, 20, 50].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>
      <div className="flex justify-end">
        <span className="sr-only" aria-live="polite">
          Página {currentPage} de {pageCount}
        </span>
        <Pagination
          aria-label="Paginación del catálogo"
          className="mx-0 w-full justify-end"
        >
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="border-border bg-background text-foreground transition-colors hover:bg-muted disabled:bg-muted/40 disabled:text-muted-foreground disabled:opacity-70"
                aria-label="Página anterior"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            </PaginationItem>
            {getPageNumbers(currentPage, pageCount).map((pageNumber, index) =>
              pageNumber === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={pageNumber}>
                  <Button
                    type="button"
                    variant={
                      currentPage === pageNumber ? "secondary" : "outline"
                    }
                    size="icon-sm"
                    aria-label={`Ir a la página ${pageNumber}`}
                    aria-current={
                      currentPage === pageNumber ? "page" : undefined
                    }
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                </PaginationItem>
              ),
            )}
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="border-border bg-background text-foreground transition-colors hover:bg-muted disabled:bg-muted/40 disabled:text-muted-foreground disabled:opacity-70"
                aria-label="Página siguiente"
                disabled={currentPage >= pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
