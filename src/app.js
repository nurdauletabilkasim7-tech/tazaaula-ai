const form = document.querySelector("#bin-form");
const output = document.querySelector("#prediction");
const errorBox = document.querySelector("#error");
const queue = document.querySelector("#priority-list");
let model;
let containers = [];

function showError(message) {
  errorBox.textContent = message || "";
  errorBox.hidden = !message;
}

function renderPrediction(result) {
  output.hidden = false;
  output.className = `prediction ${result.info.color}`;
  document.querySelector("#prediction-title").textContent = result.info.title;
  document.querySelector("#prediction-place").textContent = result.place || "";
  document.querySelector("#prediction-copy").textContent = result.info.text;
  document.querySelector("#confidence").textContent = result.uncertain ? "Болжамды қызметкер тексеруі керек" : `Модель сенімділігі: ${Math.round(result.confidence * 100)}%`;
  document.querySelector("#projected-fill").textContent = `${result.projected6h}%`;
  document.querySelector("#full-time").textContent = result.hoursToFull === null ? "Баяу толуда" : `${result.hoursToFull} сағ`;
}

function renderQueue(containers) {
  const ordered = TazaAula.prioritize(containers, model);
  queue.innerHTML = "";
  ordered.forEach((item, index) => {
    const card = document.createElement("li");
    card.className = `queue-item ${item.prediction.info.color}${item.userEntry ? " user-entry" : ""}`;
    const top = document.createElement("div");
    top.className = "queue-top";
    const title = document.createElement("strong");
    title.textContent = item.area;
    const tag = document.createElement("span");
    tag.className = "queue-tag";
    tag.textContent = item.prediction.info.title;
    top.append(title, tag);
    const detail = document.createElement("p");
    detail.textContent = `${item.id} · ${item.fill}% толған · соңғы жинау ${item.hoursSince} сағат бұрын`;
    const bar = document.createElement("div");
    bar.className = "fill-track";
    const fill = document.createElement("span");
    fill.style.width = `${item.fill}%`;
    bar.append(fill);
    const order = document.createElement("span");
    order.className = "route-order";
    order.textContent = String(index + 1).padStart(2, "0");
    card.append(order, top, detail, bar);
    queue.append(card);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const district = document.querySelector("#district").value.trim();
  const detail = document.querySelector("#location-detail").value.trim();
  if (!district || !detail) {
    output.hidden = true;
    showError("Аудан мен контейнердің орнын толтырыңыз.");
    return;
  }
  const result = TazaAula.classify({
    fill: document.querySelector("#fill").value,
    rate: document.querySelector("#rate").value,
    hoursSince: document.querySelector("#hours-since").value
  }, model);
  if (!result.ok) {
    output.hidden = true;
    showError(result.error);
    return;
  }
  showError("");
  const area = `${district} · ${detail}`;
  renderPrediction({ ...result, place: area });
  containers = containers.filter((item) => item.id !== "ӨЗІМ ЕНГІЗДІМ");
  containers.push({ id: "ӨЗІМ ЕНГІЗДІМ", area, fill: Number(document.querySelector("#fill").value), rate: Number(document.querySelector("#rate").value), hoursSince: Number(document.querySelector("#hours-since").value), userEntry: true });
  renderQueue(containers);
});

document.querySelector("#reset-form").addEventListener("click", () => {
  form.reset();
  document.querySelector("#fill").value = 78;
  document.querySelector("#rate").value = 3.2;
  document.querySelector("#hours-since").value = 18;
  document.querySelector("#district").value = "Титов шағын ауданы";
  document.querySelector("#location-detail").value = "аялдама маңы";
  output.hidden = true;
  showError("");
  containers = containers.filter((item) => !item.userEntry);
  renderQueue(containers);
});

fetch("./data/training.json").then((response) => {
  if (!response.ok) throw new Error("Дерек файлы жүктелмеді.");
  return response.json();
}).then((samples) => {
  model = TazaAula.train(samples);
  document.querySelector("#model-status").textContent = `${samples.length} жасанды мысал жүктелді`;
  fetch("./data/containers.json").then((response) => response.json()).then((items) => { containers = items; renderQueue(containers); });
  renderPrediction(TazaAula.classify({ fill: 78, rate: 3.2, hoursSince: 18 }, model));
}).catch(() => {
  document.querySelector("#model-status").textContent = "Дерек жүктелмеді; бетті жаңартыңыз";
});
