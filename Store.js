window.KC = (() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const ping = () => document.dispatchEvent(new Event("kc:cart"));

  return {
    esc: s => String(s ?? "").replace(/[&<>"']/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),

    getCart: () => read("kc_cart", []),
    addToCart(item) {
      const cart = this.getCart();
      const same = cart.find(i => i.name === item.name && i.notes === item.notes);
      if (same) same.qty += item.qty; else cart.push(item);
      write("kc_cart", cart); ping();
    },
    removeFromCart(index) {
      const cart = this.getCart(); cart.splice(index, 1);
      write("kc_cart", cart); ping();
    },
    clearCart() { write("kc_cart", []); ping(); },

    getOrders: () => read("kc_orders", []),
    saveOrders: orders => write("kc_orders", orders),
    placeOrder(order) {
      const orders = this.getOrders();
      order.id = "KC-" + Date.now().toString().slice(-6);
      order.time = new Date().toISOString();
      order.status = "New";
      orders.push(order);
      write("kc_orders", orders);
      this.clearCart();
      return order;
    },

    getFeedback: () => read("kc_feedback", []),
    saveFeedback: list => write("kc_feedback", list),
    addFeedback(entry) {
      const all = this.getFeedback();
      entry.time = new Date().toISOString();
      all.push(entry);
      write("kc_feedback", all);
    }
  };
})();