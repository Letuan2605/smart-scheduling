import { useState } from "react";
import { Edit2, Trash2, Plus, Check, X } from "lucide-react";
import { Button } from "../../../../components/FormKit";
import { inputClass } from "../../../../components/PageKit";

const th = "px-4 py-3.5 text-left text-[13px] font-semibold text-slate-600 bg-slate-50 border-b border-slate-200";

/**
 * Tab quản lý Danh mục vai trò (Role_Tag) theo US05
 */
export default function RoleTagsTab({
  roleTags = [],
  onAdd,
  onUpdate,
  onDelete,
  error,
}) {
  const [newRole, setNewRole] = useState("");
  const [editingRole, setEditingRole] = useState(null);
  const [editValue, setEditValue] = useState("");

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newRole.trim()) return;
    onAdd(newRole.trim());
    setNewRole("");
  };

  const startEdit = (role) => {
    setEditingRole(role);
    setEditValue(role);
  };

  const cancelEdit = () => {
    setEditingRole(null);
    setEditValue("");
  };

  const saveEdit = (oldRole) => {
    if (!editValue.trim() || editValue.trim() === oldRole) {
      cancelEdit();
      return;
    }
    onUpdate(oldRole, editValue.trim());
    cancelEdit();
  };

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-[14px] text-rose-800 font-medium">
          {error}
        </div>
      )}

      {/* Form thêm vai trò mới */}
      <form onSubmit={handleAddSubmit} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          placeholder="Nhập tên vai trò mới (ví dụ: Pha chế)..."
          className={`${inputClass} max-w-sm`}
        />
        <Button type="submit" size="md" icon={<Plus size={16} />}>
          Thêm Role_Tag
        </Button>
      </form>

      {/* Bảng danh sách vai trò */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[500px] text-[14px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className={`${th} w-16`}>STT</th>
              <th className={th}>Tên vai trò (Role_Tag)</th>
              <th className={`${th} text-right w-36`}>Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[14px] text-slate-800">
            {roleTags.map((role, idx) => {
              const isEditing = editingRole === role;
              return (
                <tr key={role} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-4 py-3.5 text-slate-500 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className={`${inputClass} max-w-xs h-8 text-[13px]`}
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(role)}
                          className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                          title="Lưu"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100"
                          title="Hủy"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-[13px] font-medium text-slate-700">
                        {role}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {!isEditing && (
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(role)}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          title="Đổi tên"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(role)}
                          className="rounded p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                          title="Xóa"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
