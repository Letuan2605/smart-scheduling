import { useEffect, useMemo } from "react";
import { Plus } from "lucide-react";
import Button from "../../../components/Button";
import { PageCard, Pagination, SearchInput, StatusTabs, Toolbar, Alert } from "../../../components/PageKit";
import { inputClass } from "../../../components/FilterBar";
import EmployeeModalsContainer from "./components/EmployeeModalsContainer";
import EmployeeTable from "./components/EmployeeTable";
import { ROLES, CONTRACTS } from "./employeeShared";
import { STATUSES, PAGE_SIZES } from "./employeeData";
import { useEmployeeList } from "./hooks/useEmployeeList";
import { usePagination } from "../../../hooks/usePagination";

/**
 * Quản lý nhân viên (US03 / US04 / US05)
 */
export default function EmployeeListPage() {
  const {
    employees,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    contractFilter,
    setContractFilter,
    statusFilter,
    setStatusFilter,
    rows,
    countOf,
    canClear,
    resetFilters,
    modal,
    selected,
    form,
    error,
    created,
    notice,
    openModal,
    closeModal,
    handleChange,
    isEmailTaken,
    handleAdd,
    handleUpdate,
    handleCreateAccount,
    confirmDelete,
    menuItems,
  } = useEmployeeList();

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    pagedItems: pageRows,
    resetPage,
  } = usePagination(rows, 7);

  // Về trang 1 khi đổi bộ lọc
  useEffect(() => {
    resetPage();
  }, [search, roleFilter, contractFilter, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (label, value, set, allLabel, options, width) => (
    <div className={width}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => {
          set(e.target.value);
          resetPage();
        }}
        className={inputClass}
      >
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  const statusTabs = useMemo(() => [["", "Tất cả"], ...STATUSES.map((s) => [s, s])], []);
  const statusCounts = useMemo(() => Object.fromEntries([["", countOf("")], ...STATUSES.map((s) => [s, countOf(s)])]), [countOf]);

  return (
    <>
      <PageCard
        title="Quản lý nhân viên"
        subtitle="Danh sách nhân viên và thông tin phục vụ việc xếp lịch."
        actions={<Button icon={<Plus size={16} />} onClick={() => openModal("add")}>Thêm nhân viên</Button>}
      >
        {notice && (
          <Alert tone="success" className="mb-4">
            {notice}
          </Alert>
        )}

        {/* TAB TRẠNG THÁI + BỘ LỌC (Toolbar chuẩn) */}
        <Toolbar
          left={
            <StatusTabs
              tabs={statusTabs}
              value={statusFilter}
              onChange={(s) => {
                setStatusFilter(s);
                resetPage();
              }}
              counts={statusCounts}
            />
          }
          right={
            <>
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  resetPage();
                }}
                placeholder="Tìm tên hoặc mã nhân viên..."
                size="md"
              />
              {select("Vai trò", roleFilter, setRoleFilter, "Tất cả vai trò", ROLES, "w-40")}
              {select("Loại hợp đồng", contractFilter, setContractFilter, "Tất cả hợp đồng", CONTRACTS, "w-44")}
              {canClear && (
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => {
                    resetFilters();
                    resetPage();
                  }}
                >
                  Xóa bộ lọc
                </Button>
              )}
            </>
          }
        />

        {/* BẢNG */}
        {rows.length === 0 ? (
          <p className="py-10 text-center text-[15px] text-slate-500">Không có nhân viên phù hợp với bộ lọc hiện tại.</p>
        ) : (
          <EmployeeTable
            pageRows={pageRows}
            onRowClick={(emp) => openModal("edit", emp)}
            menuItems={menuItems}
          />
        )}

        {/* PHÂN TRANG */}
        {rows.length > 0 && (
          <Pagination
            page={page}
            pageSize={pageSize}
            pageCount={pageCount}
            total={rows.length}
            unit="nhân viên"
            onPage={setPage}
            onPageSize={setPageSize}
            sizes={PAGE_SIZES}
          />
        )}
      </PageCard>

      <EmployeeModalsContainer
        modal={modal}
        employees={employees}
        selected={selected}
        form={form}
        error={error}
        created={created}
        isEmailTaken={isEmailTaken}
        closeModal={closeModal}
        handleChange={handleChange}
        handleAdd={handleAdd}
        handleUpdate={handleUpdate}
        handleCreateAccount={handleCreateAccount}
        confirmDelete={confirmDelete}
      />
    </>
  );
}
