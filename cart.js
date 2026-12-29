(() => {
  const WHATSAPP_NUMBER = "201018540463";
  const STORAGE_KEY = "haty_abo_samra_cart_v1";

  const loadCart = () => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  let cart = loadCart();

  const saveCart = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  };

  const formatPrice = (n) => `${Number(n || 0).toLocaleString("en-US")} ج`;
  const getCount = () => cart.reduce((sum, item) => sum + item.qty, 0);
  const getTotal = () => cart.reduce((sum, item) => sum + item.qty * item.price, 0);

  const addItem = ({ id, name, price }) => {
    if (!name || Number.isNaN(Number(price))) return;
    const itemId = id || name;
    const existing = cart.find((i) => i.id === itemId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: itemId, name, price: Number(price), qty: 1 });
    }
    saveCart();
    render();
  };

  const changeQty = (id, delta) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    }
    saveCart();
    render();
  };

  const clearCart = () => {
    cart = [];
    saveCart();
    render();
  };

  const buildWhatsAppUrl = (customerName, customerPhone, customerAddress, notes) => {
    const lines = ["طلب جديد - مشويات حاتي أبو سمرة", ""];
    cart.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.name} × ${item.qty} = ${formatPrice(item.qty * item.price)}`);
    });
    lines.push("", `الإجمالي: ${formatPrice(getTotal())}`);
    if (customerName) lines.push(`الاسم: ${customerName}`);
    if (customerPhone) lines.push(`الموبايل: ${customerPhone}`);
    if (customerAddress) lines.push(`العنوان: ${customerAddress}`);
    if (notes) lines.push(`ملاحظات: ${notes}`);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const injectStyles = () => {
    if (document.getElementById("haty-cart-styles")) return;
    const style = document.createElement("style");
    style.id = "haty-cart-styles";
    style.textContent = `
      .haty-add-btn {
        margin-top: auto;
        width: 100%;
        padding: 8px 10px;
        border: 1px solid rgba(245, 195, 107, 0.7);
        background: rgba(245, 195, 107, 0.14);
        color: #f5c36b;
        border-radius: 10px;
        font-family: 'Cairo', sans-serif;
        font-size: 0.88rem;
        font-weight: 800;
        cursor: pointer;
      }
      .haty-add-btn:active { transform: scale(0.98); }
      .haty-cart-bar {
        position: fixed;
        left: 12px;
        right: 12px;
        bottom: 12px;
        z-index: 999;
        background: #1f1a17;
        border: 1.5px solid #f5c36b;
        border-radius: 14px;
        padding: 12px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 0 10px 28px rgba(0,0,0,0.55);
        font-family: 'Cairo', sans-serif;
      }
      .haty-cart-summary { font-size: 0.92rem; font-weight: 800; color: #fff; }
      .haty-cart-summary span { color: #f5c36b; }
      .haty-cart-open {
        background: #f5c36b;
        color: #14110f;
        border: none;
        border-radius: 10px;
        padding: 8px 14px;
        font-family: 'Cairo', sans-serif;
        font-weight: 800;
        cursor: pointer;
      }
      .haty-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(0,0,0,0.72);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      .haty-modal-backdrop.open { display: flex; }
      .haty-modal {
        width: 100%;
        max-width: 540px;
        max-height: 88vh;
        overflow-y: auto;
        background: #181412;
        border-top: 2px solid #f5c36b;
        border-radius: 18px 18px 0 0;
        padding: 16px;
        color: #fff;
        font-family: 'Cairo', sans-serif;
      }
      .haty-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      .haty-modal-title { font-size: 1.05rem; font-weight: 800; color: #f5c36b; }
      .haty-close { background: none; border: 1px solid rgba(245,195,107,0.4); color: #f5c36b; border-radius: 8px; padding: 4px 10px; cursor: pointer; }
      .haty-item {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        padding: 10px 0; border-bottom: 1px solid rgba(245,195,107,0.16);
      }
      .haty-qty { display: flex; align-items: center; gap: 6px; }
      .haty-qty button {
        width: 28px; height: 28px; border-radius: 8px;
        border: 1px solid #f5c36b; background: #241e1a; color: #f5c36b; font-weight: 800; cursor: pointer;
      }
      .haty-field { width: 100%; margin-top: 8px; padding: 9px 11px; border-radius: 10px; border: 1px solid rgba(245,195,107,0.35); background: #14110f; color: #fff; font-family: 'Cairo', sans-serif; }
      .haty-actions { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-top: 12px; }
      .haty-wa-btn {
        background: #25D366; color: #111; border: none; border-radius: 10px; padding: 11px;
        font-family: 'Cairo', sans-serif; font-weight: 800; cursor: pointer;
      }
      .haty-clear-btn {
        background: transparent; color: #f5c36b; border: 1px solid rgba(245,195,107,0.5);
        border-radius: 10px; padding: 11px 12px; font-family: 'Cairo', sans-serif; font-weight: 700; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  };

  let barEl, modalEl;

  const ensureUI = () => {
    injectStyles();

    document.querySelectorAll(".card[data-name][data-price]").forEach((card) => {
      const body = card.querySelector(".card-body") || card;
      if (body.querySelector(".haty-add-btn")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "haty-add-btn";
      btn.textContent = "+ أضف للسلة";
      btn.addEventListener("click", () => {
        addItem({
          id: card.dataset.id || card.dataset.name,
          name: card.dataset.name,
          price: card.dataset.price,
        });
      });
      body.appendChild(btn);
    });

    if (!barEl) {
      barEl = document.createElement("div");
      barEl.className = "haty-cart-bar";
      barEl.innerHTML = `
        <div class="haty-cart-summary">السلة: <span data-count>0</span> أصناف — <span data-total>0 ج</span></div>
        <button type="button" class="haty-cart-open">عرض الطلب</button>
      `;
      barEl.querySelector(".haty-cart-open").addEventListener("click", () => modalEl.classList.add("open"));
      document.body.appendChild(barEl);
    }

    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "haty-modal-backdrop";
      modalEl.innerHTML = `
        <div class="haty-modal">
          <div class="haty-modal-head">
            <div class="haty-modal-title">سلة الطلبات</div>
            <button type="button" class="haty-close">إغلاق</button>
          </div>
          <div data-items></div>
          <input class="haty-field" type="text" data-name placeholder="الاسم (اختياري)">
          <input class="haty-field" type="tel" data-phone placeholder="رقم الموبايل (اختياري)">
          <input class="haty-field" type="text" data-address placeholder="العنوان بالتفصيل (اختياري)">
          <input class="haty-field" type="text" data-notes placeholder="ملاحظات (اختياري)">
          <div class="haty-actions">
            <button type="button" class="haty-wa-btn" data-send>إرسال الطلب على واتساب</button>
            <button type="button" class="haty-clear-btn" data-clear>تفريغ</button>
          </div>
        </div>
      `;
      modalEl.addEventListener("click", (e) => {
        if (e.target === modalEl) modalEl.classList.remove("open");
      });
      modalEl.querySelector(".haty-close").addEventListener("click", () => modalEl.classList.remove("open"));
      modalEl.querySelector("[data-clear]").addEventListener("click", clearCart);
      modalEl.querySelector("[data-send]").addEventListener("click", () => {
        if (!cart.length) return;
        const url = buildWhatsAppUrl(
          modalEl.querySelector("[data-name]").value.trim(),
          modalEl.querySelector("[data-phone]").value.trim(),
          modalEl.querySelector("[data-address]").value.trim(),
          modalEl.querySelector("[data-notes]").value.trim()
        );
        window.open(url, "_blank", "noopener,noreferrer");
      });
      document.body.appendChild(modalEl);
    }
  };

  const render = () => {
    ensureUI();
    barEl.querySelector("[data-count]").textContent = getCount();
    barEl.querySelector("[data-total]").textContent = formatPrice(getTotal());

    const itemsBox = modalEl.querySelector("[data-items]");
    if (!cart.length) {
      itemsBox.innerHTML = `<p style="color:#d8c7ab;padding:12px 0;">السلة فاضية دلوقتي.</p>`;
      return;
    }

    itemsBox.innerHTML = cart
      .map(
        (item) => `
        <div class="haty-item">
          <div>
            <div style="font-weight:700;">${item.name}</div>
            <div style="font-size:0.85rem;color:#f5c36b;">${formatPrice(item.qty * item.price)}</div>
          </div>
          <div class="haty-qty">
            <button type="button" data-dec="${item.id}">-</button>
            <span>${item.qty}</span>
            <button type="button" data-inc="${item.id}">+</button>
          </div>
        </div>
      `
      )
      .join("");

    itemsBox.querySelectorAll("[data-dec]").forEach((btn) =>
      btn.addEventListener("click", () => changeQty(btn.dataset.dec, -1))
    );
    itemsBox.querySelectorAll("[data-inc]").forEach((btn) =>
      btn.addEventListener("click", () => changeQty(btn.dataset.inc, 1))
    );
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  document.addEventListener("click", (e) => {
    const item = e.target.closest?.(".menu-item");
    if (!item || e.target.closest("a, button")) return;
    const name = item.querySelector("span")?.textContent?.trim();
    const raw = item.querySelector("strong")?.textContent?.trim() || "";
    const price = Number((raw.match(/\d[\d,]*/) || ["0"])[0].replace(/,/g, "")) || 0;
    if (name) addItem({ id: `${name}__${raw}`, name, price });
  });

  }
})();
