const patients = [];
const dialog = document.querySelector("#patient-dialog");
const form = document.querySelector("#patient-form");
const rows = document.querySelector("#patient-rows");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const search = document.querySelector("#search");
const count = document.querySelector("#patient-count");

document.querySelector("#open-form").addEventListener("click", () => dialog.showModal());
document.querySelector("#cancel-form").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const birthDate = String(data.get("birthDate"));

  if (birthDate > new Date().toISOString().slice(0, 10)) {
    const input = document.querySelector("#birth-date");
    input.setCustomValidity("Tanggal lahir tidak boleh di masa depan.");
    input.reportValidity();
    return;
  }

  patients.unshift({
    name: String(data.get("name")).trim(),
    phone: String(data.get("phone")).trim(),
    birthDate,
    gender: String(data.get("gender"))
  });

  form.reset();
  document.querySelector("#birth-date").setCustomValidity("");
  dialog.close();
  renderPatients();
});

document.querySelector("#birth-date").addEventListener("input", (event) => {
  event.currentTarget.setCustomValidity("");
});

search.addEventListener("input", renderPatients);

function formatDate(value) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function renderPatients() {
  const query = search.value.trim().toLocaleLowerCase("id-ID");
  const visiblePatients = patients.filter((patient) =>
    `${patient.name} ${patient.phone}`
      .toLocaleLowerCase("id-ID")
      .includes(query)
  );

  rows.replaceChildren();
  count.textContent = String(patients.length);
  emptyState.hidden = visiblePatients.length > 0;

  if (patients.length > 0 && visiblePatients.length === 0) {
    emptyTitle.textContent = "Pasien tidak ditemukan";
    emptyCopy.textContent =
      "Coba gunakan kata kunci nama atau nomor telepon yang berbeda.";
  } else {
    emptyTitle.textContent = "Belum ada data pasien";
    emptyCopy.textContent =
      "Tambahkan pasien pertama untuk mulai mengelola data klinik Anda.";
  }

  visiblePatients.forEach((patient) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.dataset.label = "Nama pasien";

    const nameWrap = document.createElement("div");
    nameWrap.className = "patient-name";

    const avatar = document.createElement("span");
    avatar.className = "patient-avatar";
    avatar.textContent = initials(patient.name);

    const nameMeta = document.createElement("span");
    nameMeta.className = "patient-meta";

    const name = document.createElement("span");
    name.textContent = patient.name;

    const recordNumber = document.createElement("small");
    recordNumber.textContent = "Pasien baru";

    nameMeta.append(name, recordNumber);
    nameWrap.append(avatar, nameMeta);
    nameCell.append(nameWrap);

    const phoneCell = document.createElement("td");
    phoneCell.dataset.label = "No. telepon";
    phoneCell.textContent = patient.phone;

    const birthCell = document.createElement("td");
    birthCell.dataset.label = "Tanggal lahir";
    birthCell.textContent = formatDate(patient.birthDate);

    const genderCell = document.createElement("td");
    genderCell.dataset.label = "Jenis kelamin";
    genderCell.textContent = patient.gender;

    const statusCell = document.createElement("td");
    statusCell.dataset.label = "Status";

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = "Terdaftar";
    statusCell.append(status);

    row.append(nameCell, phoneCell, birthCell, genderCell, statusCell);
    rows.append(row);
  });
}
