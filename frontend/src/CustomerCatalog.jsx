import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Camera, Flower2, Menu, Package, Search, Shirt, ShoppingBag, X, Plus, Minus, Trash2 } from "lucide-react";
import "./CustomerCatalog.css";
import CustomerPayments from './CustomerPayments.jsx';

const API = "http://localhost:3000";
const rupiah = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const imageUrl = (image) => image ? (image.startsWith("http") ? image : `${API}${image.startsWith("/") ? "" : "/"}${image}`) : "";

export default function CustomerCatalog({ currentUser, onLogout, onLoginClick }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartError, setCartError] = useState("");
  const [cartStart, setCartStart] = useState(startDate);
  const [cartEnd, setCartEnd] = useState(endDate);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');

  const loadOrders = async () => {
    if (!currentUser) return;
    try { const response = await fetch(`${API}/cart/orders?userId=${currentUser.id}`); if (!response.ok) throw new Error('Riwayat pesanan gagal dimuat'); setCustomerOrders(await response.json()); }
    catch (error) { setPaymentMessage(error.message); }
  };
  useEffect(() => { if (paymentOpen) loadOrders(); }, [paymentOpen, currentUser?.id]);
  const sendPayment = async (orderId) => {
    setPaymentBusy(true); setPaymentMessage('');
    try { const response = await fetch(`${API}/cart/orders/${orderId}/payment`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, method: paymentMethod }) }); const data = await response.json(); if (!response.ok) throw new Error(data.message || 'Pembayaran gagal dikirim'); setCustomerOrders((orders) => orders.map((order) => order.id === orderId ? data : order)); setPaymentMessage('Pembayaran berhasil dikirim dan menunggu konfirmasi admin.'); }
    catch (error) { setPaymentMessage(error.message); }
    finally { setPaymentBusy(false); }
  };

  const loadCart = async () => {
    if (!currentUser) return setCart([]);
    try { const response = await fetch(`${API}/cart?userId=${currentUser.id}`); if (!response.ok) throw new Error("Keranjang gagal dimuat"); setCart(await response.json()); }
    catch (err) { setCartError(err.message); }
  };
  useEffect(() => { loadCart(); }, [currentUser?.id]);
  const mutateCart = async (url, method, body) => {
    setCartError("");
    try { const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }); const data = await response.json(); if (!response.ok) throw new Error(data.message || "Keranjang gagal diperbarui"); await loadCart(); return true; }
    catch (err) { setCartError(err.message); return false; }
  };
  const addToCart = async (product) => {
    if (!currentUser) { onLoginClick?.(); return; }
    if (await mutateCart(`${API}/cart`, "POST", { userId: currentUser.id, productId: product.id, quantity: 1 })) { setSelected(null); setCartOpen(true); }
  };
  const checkout = async () => {
    setCartError(""); setCheckoutBusy(true);
    try {
      const response = await fetch(`${API}/cart/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: currentUser.id, startDate: cartStart, endDate: cartEnd }) });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Pesanan gagal dibuat");
      await loadCart();
      setCartError(`Pesanan berhasil dibuat (${data.orders.length} barang). Total ${rupiah(data.total)}. Menunggu konfirmasi admin.`);
    } catch (err) { setCartError(err.message); }
    finally { setCheckoutBusy(false); }
  };

  useEffect(() => {
    Promise.all([fetch(`${API}/products`), fetch(`${API}/categories`)])
      .then(async ([p, c]) => {
        if (!p.ok || !c.ok) throw new Error("Data katalog tidak dapat dimuat.");
        const [productData, categoryData] = await Promise.all([p.json(), c.json()]);
        setProducts(Array.isArray(productData) ? productData : []);
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      })
      .catch((err) => setError(err.message || "Server belum dapat dihubungi."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => products.filter((p) =>
    (category === "Semua" || p.category?.name === category) &&
    `${p.name} ${p.description || ""} ${p.category?.name || ""}`.toLowerCase().includes(query.toLowerCase())
  ), [products, category, query]);

  const chooseCategory = (name) => {
    setCategory(name);
    document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" });
  };

  return <div className="storefront">
    <header className="store-header">
      <button className="store-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka menu"><Menu /></button>
      <a className="store-logo" href="#home">RentSpace<span>✿</span></a>
      <nav className={menuOpen ? "store-nav open" : "store-nav"}>
        <a href="#home" onClick={() => setMenuOpen(false)}>Beranda</a><a href="#kategori" onClick={() => setMenuOpen(false)}>Kategori</a><a href="#produk" onClick={() => setMenuOpen(false)}>Katalog</a><a href="#cara-sewa" onClick={() => setMenuOpen(false)}>Cara Sewa</a>
      </nav>
      <div className="store-account">{currentUser ? <><button className="cart-trigger" onClick={() => setPaymentOpen(true)}>Pesanan & Pembayaran</button><button className="cart-trigger" onClick={() => setCartOpen(true)}><ShoppingBag size={17}/> Keranjang <b>{cart.length}</b></button><span>Hai, {currentUser.name}</span><button className="store-login" onClick={onLogout}>Keluar</button></> : <button className="store-login" onClick={onLoginClick}>Masuk / Daftar</button>}</div>
    </header>

    <main>
      <section className="store-hero" id="home">
        <div className="hero-copy"><span className="hero-kicker">MOMEN SPESIAL DIMULAI DI SINI</span><h1>Sewa perlengkapan,<br/><em>ciptakan cerita indah.</em></h1><p>Dekorasi piknik, busana, dan kamera pilihan untuk hari yang tak terlupakan.</p><a className="hero-cta" href="#produk">Jelajahi Katalog <span>→</span></a></div>
        <div className="hero-art"><img src="/assets/hero.png" alt="Inspirasi dekorasi piknik RentSpace" onError={(e) => { e.currentTarget.style.display = "none"; }} /><div className="hero-fallback"><Flower2 size={50}/><span>RentSpace Picnic</span></div><div className="hero-badge">Make every<br/>moment special ✿</div></div>
      </section>

      <section className="availability" aria-labelledby="availability-title"><div className="availability-heading"><span>✿</span><div><h2 id="availability-title">Cek Ketersediaan</h2><p>Tentukan tanggal dan temukan barang yang cocok.</p></div></div><div className="availability-fields"><label><span>Tanggal mulai</span><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label><label><span>Tanggal selesai</span><input type="date" min={startDate || undefined} value={endDate} onChange={(e) => setEndDate(e.target.value)} /></label><label><span>Kategori pilihan</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option>Semua</option>{categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></label><button onClick={() => document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" })}>Lihat Barang <span>→</span></button></div>{startDate && endDate && <p className="date-note">Menampilkan katalog untuk {new Date(`${startDate}T00:00:00`).toLocaleDateString("id-ID")} – {new Date(`${endDate}T00:00:00`).toLocaleDateString("id-ID")}. Konfirmasi stok dilakukan saat pemesanan.</p>}</section>

      <section className="category-section" id="kategori"><div className="section-title"><div><span className="eyebrow">PILIH SESUAI MOMENMU</span><h2>Kategori favorit</h2></div><span className="title-flower">✿</span></div><div className="category-cards"><button onClick={() => chooseCategory("Dekorasi")}><span className="category-illustration decor"><Flower2 size={48}/></span><strong>Dekorasi Piknik</strong><small>Tenda, karpet, meja, bantal</small></button><button onClick={() => chooseCategory("Busana")}><span className="category-illustration outfit"><Shirt size={48}/></span><strong>Busana</strong><small>Dress, outfit couple</small></button><button onClick={() => chooseCategory("Kamera")}><span className="category-illustration camera"><Camera size={48}/></span><strong>Kamera</strong><small>Untuk dokumentasi</small></button></div></section>

      <section className="product-section" id="produk"><div className="section-title product-title"><div><span className="eyebrow">PILIHAN UNTUKMU</span><h2>{category === "Semua" ? "Popular Picnic Item" : category}</h2></div><div className="catalog-search"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari barang..." /></div></div><div className="category-pills"><button className={category === "Semua" ? "chosen" : ""} onClick={() => setCategory("Semua")}>Semua</button>{categories.map((c) => <button className={category === c.name ? "chosen" : ""} key={c.id} onClick={() => setCategory(c.name)}>{c.name}</button>)}</div>{loading ? <div className="catalog-message">Memuat barang dari katalog…</div> : error ? <div className="catalog-message error-message">{error}<button onClick={() => window.location.reload()}>Coba lagi</button></div> : filtered.length === 0 ? <div className="catalog-message">Barang belum tersedia untuk pilihan ini.</div> : <div className="product-grid">{filtered.map((p) => <article className="product-card" key={p.id}><button className="product-photo" onClick={() => setSelected(p)} aria-label={`Detail ${p.name}`}>{p.image ? <img src={imageUrl(p.image)} alt={p.name}/> : <span className="photo-placeholder"><Package size={48}/></span>}<span className="photo-heart">♡</span></button><div className="product-info"><small>{p.category?.name || "RentSpace pick"}</small><h3>{p.name}</h3><p className="product-price">{rupiah(p.price)} <span>/ hari</span></p><div className="product-bottom"><span>Stok {p.stock ?? 0}</span><button onClick={() => setSelected(p)}>Detail & Sewa</button></div></div></article>)}</div>}</section>

      <section className="how-section" id="cara-sewa"><span className="eyebrow">MUDAH DAN PRAKTIS</span><h2>Cara Sewa</h2><div className="how-grid"><div><span>01</span><ShoppingBag/><strong>Pilih barang</strong><small>Temukan perlengkapan favoritmu</small></div><div><span>02</span><CalendarDays/><strong>Tentukan tanggal</strong><small>Pilih waktu penggunaan</small></div><div><span>03</span><Package/><strong>Booking & bayar</strong><small>Konfirmasi pesananmu</small></div><div><span>04</span><Flower2/><strong>Nikmati momen</strong><small>Buat hari jadi istimewa</small></div></div></section>
    </main>
    <footer className="store-footer"><a className="store-logo" href="#home">RentSpace<span>✿</span></a><p>Temani momen indahmu dengan pilihan terbaik.</p><small>© 2026 RentSpace · Made with 💗</small></footer>
    {selected && <div className="product-modal-backdrop" onClick={() => setSelected(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={`Detail ${selected.name}`} onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Tutup"><X/></button>{selected.image ? <img src={imageUrl(selected.image)} alt={selected.name}/> : <div className="modal-placeholder"><Package size={50}/></div>}<small>{selected.category?.name}</small><h2>{selected.name}</h2><p>{selected.description || "Perlengkapan pilihan RentSpace untuk momen spesialmu."}</p><strong>{rupiah(selected.price)} <small>/ hari</small></strong><p>Stok katalog: {selected.stock ?? 0}</p><button className="modal-book" onClick={() => addToCart(selected)}>{currentUser ? "Tambah ke Keranjang" : "Masuk untuk memesan"}</button></section></div>}
    {cartOpen && <div className="cart-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-panel" onClick={(e) => e.stopPropagation()}><div className="cart-head"><div><small>RENTSPACE</small><h2>Keranjangmu</h2></div><button onClick={() => setCartOpen(false)} aria-label="Tutup keranjang"><X/></button></div>{cartError && <p className="cart-error">{cartError}</p>}{cart.length ? <><div className="cart-lines">{cart.map((line) => <article className="cart-line" key={line.id}>{line.product.image ? <img src={imageUrl(line.product.image)} alt=""/> : <div className="cart-thumb"><Package/></div>}<div className="cart-line-info"><small>{line.product.category?.name}</small><strong>{line.product.name}</strong><b>{rupiah(line.product.price)} <small>/ hari</small></b><div className="cart-qty"><button onClick={() => line.quantity > 1 ? mutateCart(`${API}/cart/${line.id}`, "PUT", { userId: currentUser.id, quantity: line.quantity - 1 }) : mutateCart(`${API}/cart/${line.id}?userId=${currentUser.id}`, "DELETE")}><Minus size={14}/></button><span>{line.quantity}</span><button onClick={() => mutateCart(`${API}/cart/${line.id}`, "PUT", { userId: currentUser.id, quantity: line.quantity + 1 })}><Plus size={14}/></button><button className="cart-remove" onClick={() => mutateCart(`${API}/cart/${line.id}?userId=${currentUser.id}`, "DELETE")}><Trash2 size={15}/></button></div></div></article>)}</div><div className="cart-date-fields"><label>Tanggal mulai<input type="date" value={cartStart} onChange={(e) => setCartStart(e.target.value)}/></label><label>Tanggal selesai<input type="date" min={cartStart || undefined} value={cartEnd} onChange={(e) => setCartEnd(e.target.value)}/></label></div><div className="cart-total"><span>Subtotal / hari</span><strong>{rupiah(cart.reduce((total, line) => total + Number(line.product.price) * line.quantity, 0))}</strong><small>Total dihitung berdasarkan durasi sewa saat checkout.</small></div><button className="cart-checkout" disabled={checkoutBusy} onClick={checkout}>{checkoutBusy ? "Menyimpan pesanan…" : "Buat Pesanan"}</button></> : <div className="cart-empty"><ShoppingBag size={38}/><h3>Keranjang masih kosong</h3><p>Pilih barang favorit untuk ditambahkan.</p><button onClick={() => setCartOpen(false)}>Jelajahi katalog</button></div>}</aside></div>}
    {paymentOpen && <CustomerPayments user={currentUser} onClose={() => setPaymentOpen(false)} />}
  </div>;
}
