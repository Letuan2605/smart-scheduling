import AddEmployeeModal from "../AddEmployeeModal";
import EditEmployeeModal from "./EditEmployeeModal";
import { GrantAccountModal, AccountSuccessModal } from "./AccountModals";
import TerminateEmployeeModal from "./TerminateEmployeeModal";

export default function EmployeeModalsContainer({
  modal,
  employees,
  selected,
  form,
  error,
  created,
  isEmailTaken,
  closeModal,
  handleChange,
  handleAdd,
  handleUpdate,
  handleCreateAccount,
  confirmDelete,
}) {
  return (
    <>
      <AddEmployeeModal
        open={modal === "add"}
        nextId={`NV${String(employees.length + 1).padStart(3, "0")}`}
        isEmailTaken={isEmailTaken}
        onClose={closeModal}
        onCreate={handleAdd}
      />
      <EditEmployeeModal
        open={modal === "edit"}
        selected={selected}
        form={form}
        onChange={handleChange}
        error={error}
        onClose={closeModal}
        onSubmit={handleUpdate}
      />
      <GrantAccountModal
        open={modal === "account"}
        selected={selected}
        form={form}
        onChange={handleChange}
        error={error}
        onClose={closeModal}
        onSubmit={handleCreateAccount}
      />
      <AccountSuccessModal
        open={modal === "success"}
        created={created}
        onClose={closeModal}
      />
      <TerminateEmployeeModal
        open={modal === "delete"}
        selected={selected}
        onClose={closeModal}
        onConfirm={confirmDelete}
      />
    </>
  );
}
