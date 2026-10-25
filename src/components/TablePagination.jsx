import { Pagination } from "./PageKit";

// TablePagination: Component cầu nối tái sử dụng Pagination chuẩn từ PageKit (UI_RULES)
export default function TablePagination({
  page,
  pageCount,
  pageSize,
  total,
  unit = "mục",
  pageSizes = [7, 10, 20],
  onPageChange,
  onPageSizeChange,
}) {
  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      pageSize={pageSize}
      total={total}
      unit={unit}
      pageSizes={pageSizes}
      onPage={onPageChange}
      onPageSize={onPageSizeChange}
    />
  );
}
