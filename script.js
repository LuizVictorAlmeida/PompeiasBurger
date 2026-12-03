// Número configurável pelo dono no fechamento (matriz/atendimento atual: 11 2729-1269)
const POMPEIAS_WHATSAPP = "551127291269";

const bag = new Map();

document.addEventListener("DOMContentLoaded", () => {
  initMenuToggle();
  initCategoryFilter();
  initBagActions();
});

function initMenuToggle() {
  const btn = document.getElementById("menuToggle");
  const nav = document.getElementById("mobileNav");
  if (!btn || !nav) return;
  const setOpen = (o) => {
    btn.setAttribute("aria-expanded", String(o));
    nav.setAttribute("aria-hidden", String(!o));
    nav.classList.toggle("is-open", o);
  };
  btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
}

function initCategoryFilter() {
  const btns = document.querySelectorAll(".cat-btn");
  const cards = document.querySelectorAll(".item-card");
  btns.forEach((b) => {
    b.addEventListener("click", () => {
      const cat = b.dataset.cat;
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle("is-active", active);
        x.setAttribute("aria-selected", String(active));
      });
      cards.forEach((c) => c.classList.toggle("is-hidden", cat !== "todos" && c.dataset.cat !== cat));
    });
  });
}

function initBagActions() {
  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const cur = bag.get(id) || { name, qty: 0 };
      cur.qty += 1;
      bag.set(id, cur);

      btn.classList.add("is-added");
      btn.textContent = `Adicionado (${cur.qty})`;
      setTimeout(() => {
        btn.classList.remove("is-added");
        btn.textContent = `+ Adicionar (${cur.qty})`;
      }, 900);

      renderBag();
    });
  });

  document.getElementById("clearBagBtn")?.addEventListener("click", () => {
    bag.clear();
    document.querySelectorAll(".add-btn").forEach((b) => {
      b.textContent = "+ Adicionar";
    });
    renderBag();
  });

  document.getElementById("sendOrderBtn")?.addEventListener("click", sendWhatsAppOrder);
}

function renderBag() {
  const list = document.getElementById("bagItems");
  const sticky = document.getElementById("stickyBag");
  const stickyCount = document.getElementById("stickyCount");
  if (!list) return;

  let totalQty = 0;
  bag.forEach((item) => (totalQty += item.qty));

  if (totalQty === 0) {
    list.innerHTML = '<p class="bag-empty">Nenhum item selecionado ainda — toque em "+ Adicionar" nos lanches acima.</p>';
    sticky?.classList.remove("is-visible");
    sticky?.setAttribute("aria-hidden", "true");
    return;
  }

  list.innerHTML = "";
  bag.forEach((item, id) => {
    const row = document.createElement("div");
    row.className = "bag-row";
    row.innerHTML = `
      <span><strong>${item.qty}x</strong> ${item.name}</span>
      <span class="qty-ctrl">
        <button type="button" class="qty-btn" data-dec="${id}" aria-label="Remover 1">−</button>
        <button type="button" class="qty-btn" data-inc="${id}" aria-label="Adicionar 1">+</button>
      </span>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll("[data-dec]").forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.dec;
      const cur = bag.get(id);
      if (!cur) return;
      cur.qty -= 1;
      if (cur.qty <= 0) bag.delete(id);
      else bag.set(id, cur);
      syncCardButton(id);
      renderBag();
    });
  });

  list.querySelectorAll("[data-inc]").forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.inc;
      const cur = bag.get(id);
      if (!cur) return;
      cur.qty += 1;
      bag.set(id, cur);
      syncCardButton(id);
      renderBag();
    });
  });

  if (sticky && stickyCount) {
    stickyCount.textContent = totalQty === 1 ? "1 item" : `${totalQty} itens`;
    sticky.classList.add("is-visible");
    sticky.setAttribute("aria-hidden", "false");
  }
}

function syncCardButton(id) {
  const btn = document.querySelector(`.add-btn[data-id="${id}"]`);
  if (!btn) return;
  const cur = bag.get(id);
  btn.textContent = cur ? `+ Adicionar (${cur.qty})` : "+ Adicionar";
}

function sendWhatsAppOrder() {
  const msgEl = document.getElementById("bagMsg");
  msgEl.textContent = "";

  if (bag.size === 0) {
    msgEl.textContent = "Adicione pelo menos 1 lanche ou beirute acima antes de enviar.";
    return;
  }

  const name = document.getElementById("custName").value.trim() || "Cliente";
  const mode = document.getElementById("deliveryMode").value;
  const notes = document.getElementById("orderNotes").value.trim();

  const lines = [
    "Olá Pompeia's Burger (Rua Santa Cruz)! Quero fazer um *pedido pelo site*:",
    "",
    `*Cliente:* ${name}`,
    `*Modalidade:* ${mode}`,
    "",
    "*Itens escolhidos:*"
  ];
  bag.forEach((item) => lines.push(`• ${item.qty}x ${item.name}`));
  if (notes) lines.push("", `*Observações:* ${notes}`);
  lines.push("", "Pode me confirmar o valor total e o tempo de preparo?");

  const url = `https://wa.me/${POMPEIAS_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
