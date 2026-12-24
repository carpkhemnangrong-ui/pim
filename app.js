const equipmentData = [
  { id: 1, name: "โน้ตบุ๊ก Dell Latitude", code: "IT-NB-01", stock: 3, icon: "bi-laptop" },
  { id: 2, name: "โปรเจกเตอร์ Epson", code: "IT-PJ-04", stock: 2, icon: "bi-projector" },
  { id: 3, name: "สาย HDMI 2.0 (3m)", code: "IT-CB-12", stock: 8, icon: "bi-hdmi" },
  { id: 4, name: "เมาส์ไร้สาย Logitech", code: "IT-MS-09", stock: 5, icon: "bi-mouse2" },
  { id: 5, name: "กล้องเว็บแคม Full HD", code: "IT-CM-02", stock: 4, icon: "bi-webcam" },
  { id: 6, name: "External SSD 1TB", code: "IT-SD-06", stock: 2, icon: "bi-hdd" }
];

const borrowedItems = [];
const borrowModal = new bootstrap.Modal(document.getElementById("borrowModal"));

function renderEquipment() {
  const grid = document.getElementById("equipmentGrid");
  const availableCount = document.getElementById("availableCount");

  const totalAvailable = equipmentData.reduce((sum, item) => sum + item.stock, 0);
  availableCount.textContent = `พร้อมใช้งานทั้งหมด ${totalAvailable} ชิ้น`;

  grid.innerHTML = equipmentData
    .map((item) => {
      const isOut = item.stock <= 0;
      return `
        <div class="col">
          <div class="card equipment-card h-100 shadow-sm">
            <div class="card-body d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <i class="bi ${item.icon} fs-2 text-primary"></i>
                <span class="badge ${isOut ? "bg-secondary" : "bg-success"}">
                  ${isOut ? "หมด" : `คงเหลือ ${item.stock}`}
                </span>
              </div>
              <h5 class="card-title mb-1">${item.name}</h5>
              <p class="card-text text-muted small mb-3">รหัส: ${item.code}</p>
              <button
                class="btn btn-primary mt-auto w-100"
                ${isOut ? "disabled" : ""}
                onclick="borrowEquipment(${item.id})"
              >
                ${isOut ? "ถูกยืมครบแล้ว" : "ยืมอุปกรณ์"}
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderBorrowed() {
  const list = document.getElementById("borrowedList");
  if (borrowedItems.length === 0) {
    list.innerHTML = `<li class="list-group-item text-muted text-center py-4">ยังไม่มีรายการที่ยืม</li>`;
    return;
  }

  list.innerHTML = borrowedItems
    .map(
      (entry, index) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <div>
            <div class="fw-semibold">${entry.name}</div>
            <small class="text-muted">${entry.code} • ${entry.time}</small>
          </div>
          <button class="btn btn-sm btn-outline-secondary" onclick="returnEquipment(${index})">
            คืน
          </button>
        </li>
      `
    )
    .join("");
}

function borrowEquipment(id) {
  const item = equipmentData.find((eq) => eq.id === id);
  if (!item || item.stock <= 0) return;

  item.stock -= 1;
  borrowedItems.unshift({
    id: item.id,
    name: item.name,
    code: item.code,
    time: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
  });

  renderEquipment();
  renderBorrowed();

  document.getElementById("borrowModalMessage").textContent =
    `ทำรายการยืมสำเร็จ — ${item.name} (${item.code})`;
  borrowModal.show();
}

function returnEquipment(index) {
  const entry = borrowedItems[index];
  if (!entry) return;

  const item = equipmentData.find((eq) => eq.id === entry.id);
  if (item) item.stock += 1;

  borrowedItems.splice(index, 1);
  renderEquipment();
  renderBorrowed();
}

// Bottom Navigation Switching
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const targetId = btn.dataset.target;
    document.querySelectorAll("main > section").forEach((sec) => {
      sec.classList.toggle("d-none", sec.id !== targetId);
    });
  });
});

// Online / Offline Badge
function updateNetworkBadge() {
  const badge = document.getElementById("networkStatus");
  if (navigator.onLine) {
    badge.textContent = "Online";
    badge.className = "badge rounded-pill bg-success";
  } else {
    badge.textContent = "Offline";
    badge.className = "badge rounded-pill bg-warning text-dark";
  }
}

window.addEventListener("online", updateNetworkBadge);
window.addEventListener("offline", updateNetworkBadge);

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const swStatus = document.getElementById("swStatus");
    try {
      const reg = await navigator.serviceWorker.register("./sw.js");
      swStatus.className = "alert alert-success mb-0";
      swStatus.textContent = `Service Worker พร้อมใช้งาน (scope: ${reg.scope})`;
    } catch (err) {
      swStatus.className = "alert alert-danger mb-0";
      swStatus.textContent = `ลงทะเบียน Service Worker ไม่สำเร็จ: ${err.message}`;
    }
  });
}

updateNetworkBadge();
renderEquipment();
renderBorrowed();
