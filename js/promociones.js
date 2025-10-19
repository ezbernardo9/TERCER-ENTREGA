// Catálogo (alineado con Productos)
const PRODUCTS = [
  { id: "cloud1", name: "Cloud 1", price: 106999 },
  { id: "cloud2", name: "Cloud 2", price: 113999 },
  { id: "cloud3", name: "Cloud 3", price: 120999 },
  { id: "trekking", name: "Cloud Trekking", price: 127999 },
  { id: "federer", name: "Cloud Rogerer Federer", price: 134999 },
  { id: "etiopia", name: "Cloud Etiopia Edition", price: 141999 },
];

const fmt = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const $ = (sel, ctx=document) => ctx.querySelector(sel);

function fillSelect(selectEl) {
  selectEl.innerHTML = PRODUCTS
    .map(p => `<option value="${p.id}">${p.name} — ${fmt.format(p.price)}</option>`)
    .join("");
}
function getPriceById(id) {
  const f = PRODUCTS.find(p => p.id === id);
  return f ? f.price : 0;
}

// ------ Promo A: 50% en el segundo ------
function calcPromo50(price, qty) {
  const pairs = Math.floor(qty / 2);
  const discount = pairs * price * 0.5;
  const subtotal = price * qty;
  const total = subtotal - discount;
  return { subtotal, discount, total, pairs };
}

// ------ Promo B: 3x2 ------
function calcPromo3x2(price, qty) {
  const trios = Math.floor(qty / 3);
  const discount = trios * price;
  const subtotal = price * qty;
  const total = subtotal - discount;
  return { subtotal, discount, total, trios };
}

// ------ Promo C: 10% sobre $30.000 ------
function calcPromo10(rows) {
  const THRESHOLD = 30000;
  let subtotal = 0;
  for (const r of rows) subtotal += r.price * r.qty;
  const discount = subtotal > THRESHOLD ? subtotal * 0.10 : 0;
  const total = subtotal - discount;
  return { subtotal, discount, total, threshold: THRESHOLD };
}

// Helpers UI
function renderMoneyTriple({subtotal, discount, total}) {
  return `
    <div class="totals">
      <p><strong>Subtotal:</strong> ${fmt.format(subtotal)}</p>
      <p><strong>Descuento:</strong> ${fmt.format(discount)}</p>
      <p><strong>Total:</strong> ${fmt.format(total)}</p>
    </div>
  `;
}

function setupPromo50() {
  const sel = $("#p50-product");
  const qty = $("#p50-qty");
  const out = $("#p50-result");
  fillSelect(sel);

  function run() {
    const price = getPriceById(sel.value);
    const q = Math.max(1, parseInt(qty.value || "1", 10));
    const r = calcPromo50(price, q);
    out.innerHTML = `
      ${renderMoneyTriple(r)}
      <small class="muted">Se aplicó 50% a ${r.pairs} unidad/es (una por cada par).</small>
    `;
  }
  $("[data-action='calc-50']").addEventListener("click", run);
  $("#form-50-2").addEventListener("reset", () => { setTimeout(()=> out.innerHTML="", 0); });
}

function setupPromo3x2() {
  const sel = $("#p3x2-product");
  const qty = $("#p3x2-qty");
  const out = $("#p3x2-result");
  fillSelect(sel);

  function run() {
    const price = getPriceById(sel.value);
    const q = Math.max(1, parseInt(qty.value || "1", 10));
    const r = calcPromo3x2(price, q);
    out.innerHTML = `
      ${renderMoneyTriple(r)}
      <small class="muted">Bonificadas ${r.trios} unidad/es (una por cada 3).</small>
    `;
  }
  $("[data-action='calc-3x2']").addEventListener("click", run);
  $("#form-3x2").addEventListener("reset", () => { setTimeout(()=> out.innerHTML="", 0); });
}

function setupPromo10() {
  const rowsEl = $("#cart-rows");
  const out = $("#p10-result");

function newRow() {
  const idx = rowsEl.children.length + 1;
  const wrapper = document.createElement("div");
  wrapper.className = "row grid";
  wrapper.innerHTML = `
    <label>
      <span>Producto ${idx}</span>
      <select class="cart-product"></select>
    </label>
    <label>
      <span>Cantidad</span>
      <input type="number" class="cart-qty" min="1" step="1" value="1">
    </label>
    <button type="button"
            class="btn btn-sm btn-light btn-icon remove"
            aria-label="Quitar ítem">
      <svg class="icon" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round"
           aria-hidden="true">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
        <path d="M10 11v6"></path>
        <path d="M14 11v6"></path>
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
      </svg>
      <span class="visually-hidden">Quitar</span>
    </button>
  `;
  rowsEl.appendChild(wrapper);
  // llenar opciones y eventos
  fillSelect(wrapper.querySelector("select.cart-product"));
  wrapper.querySelector(".remove").addEventListener("click", () => wrapper.remove());
}


  // botón agregar ítem
  $("[data-action='add-row']").addEventListener("click", () => newRow());

  function run() {
    const rows = [...rowsEl.querySelectorAll(".row")].map(row => {
      const id = $(".cart-product", row).value;
      const qty = Math.max(1, parseInt($(".cart-qty", row).value || "1", 10));
      const price = getPriceById(id);
      return { id, qty, price };
    });
    if (rows.length === 0) {
      out.innerHTML = `<small class="muted">Agregá al menos un ítem para calcular.</small>`;
      return;
    }
    const r = calcPromo10(rows);
    const missing = Math.max(0, r.threshold - r.subtotal);
    out.innerHTML = `
      ${renderMoneyTriple(r)}
      <small class="muted">${
        r.discount > 0
          ? "¡Aplicamos el 10% por superar el umbral!"
          : "Te faltan " + fmt.format(missing) + " para obtener el 10% OFF."
      }</small>
    `;
  }

  $("[data-action='calc-10']").addEventListener("click", run);
  $("#form-10").addEventListener("reset", () => { setTimeout(()=> out.innerHTML="", 0); });

  newRow();
}

document.addEventListener("DOMContentLoaded", () => {
  setupPromo50();
  setupPromo3x2();
  setupPromo10();
});
