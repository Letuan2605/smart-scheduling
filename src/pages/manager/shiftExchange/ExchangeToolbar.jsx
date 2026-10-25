import Button from "../../../components/Button";
import FilterSelect from "../../../components/FilterSelect";
import { SearchInput, StatusTabs, Toolbar } from "../../../components/PageKit";
import { DEFAULT_FILTERS, ROLE_OPTIONS, TABS } from "./exchangeShared";

// Hàng tab trạng thái (kèm số yêu cầu) + ô tìm kiếm + bộ lọc vai trò.
// filters = { status, role, q }; counts = số yêu cầu theo từng tab.
export default function ExchangeToolbar({ filters, onChange, counts }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const canClear = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  return (
    <Toolbar
      left={<StatusTabs tabs={TABS} value={filters.status} onChange={set("status")} counts={counts} />}
      right={
        <>
          <SearchInput
            value={filters.q}
            onChange={set("q")}
            placeholder="Tìm tên nhân viên, mã yêu cầu, lý do..."
            size="md"
          />
          <FilterSelect label="Vai trò" value={filters.role} onChange={set("role")} options={ROLE_OPTIONS} />
          {canClear && (
            <Button type="button" variant="ghost" size="md" onClick={() => onChange(DEFAULT_FILTERS)}>
              Xóa bộ lọc
            </Button>
          )}
        </>
      }
    />
  );
}
