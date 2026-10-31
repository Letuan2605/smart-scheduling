// MOCK-ONLY: xóa khi có backend.
const STORAGE_PREFIX = "smart-scheduling.mock-profile";

function storageKey(user) {
  const identity = user?.email || user?.id || "staff";
  return `${STORAGE_PREFIX}.${encodeURIComponent(String(identity))}`;
}

function readProfile(user) {
  try {
    const saved = localStorage.getItem(storageKey(user));
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function getMockMyProfile(user = {}) {
  const saved = readProfile(user);
  return {
    id: user.id,
    full_name: user.full_name || user.name || "Nhân viên",
    email: user.email || "",
    phone: user.phone || "0901234567",
    address: user.address || "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
    contract_type: user.contract_type || "Toàn thời gian",
    role_tag: user.role_tag || "Phục vụ",
    avatar_url: user.avatar_url || "",
    ...saved,
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Không thể đọc ảnh đã chọn."));
    reader.readAsDataURL(file);
  });
}

export async function updateMockMyProfile(user, updates) {
  const current = getMockMyProfile(user);
  const avatarUrl = updates.avatar
    ? await fileToDataUrl(updates.avatar)
    : current.avatar_url;
  const saved = {
    ...current,
    phone: updates.phone,
    address: updates.address,
    avatar_url: avatarUrl,
  };
  localStorage.setItem(storageKey(user), JSON.stringify(saved));
  return saved;
}

