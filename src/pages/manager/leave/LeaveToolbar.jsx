import Button from "../../../components/Button";
import FilterSelect from "../../../components/FilterSelect";
import { SearchInput, StatusTabs, Toolbar } from "../../../components/PageKit";
import { DEFAULT_FILTERS, ROLE_OPTIONS, TABS, TYPE_OPTIONS } from "./leaveShared";

// Hàng tab trạng thái (kèm số đơn) + ô tìm kiếm + bộ lọc chuẩn UI_RULES
export default function LeaveToolbar({ filters, onChange, counts }) {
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
            placeholder="Tìm tên nhân viên, mã đơn, lý do..."
            size="md"
          />
          <FilterSelect label="Vị trí" value={filters.role} onChange={set("role")} options={ROLE_OPTIONS} />
          <FilterSelect label="Loại nghỉ" value={filters.type} onChange={set("type")} options={TYPE_OPTIONS} />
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
