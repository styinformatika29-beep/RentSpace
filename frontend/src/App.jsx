
import { useState } from "react";
import DataBarang from "../DataBarang.jsx";
import AuthPage from "./AuthPage.jsx";
import CustomerCatalog from "./CustomerCatalog.jsx";
import AdminPanels from "./AdminPanels.jsx";

import {
  LayoutDashboard, CalendarDays, Package, Flower2, Shirt,
  Camera, Users, Wallet, ChartNoAxesCombined, Settings,
  Bell, Search, TrendingUp, Plus, ChevronRight,
  CircleCheck, ShoppingBag, LogOut, Menu
} from "lucide-react";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Pemesanan", icon: CalendarDays },
  { name: "Data Barang", icon: Package },
  { name: "Dekorasi", icon: Flower2 },
  { name: "Busana", icon: Shirt },
  { name: "Kamera", icon: Camera },
  { name: "Pelanggan", icon: Users },
  { name: "Keuangan", icon: Wallet },
  { name: "Laporan", icon: ChartNoAxesCombined },
  { name: "Pengaturan", icon: Settings },
];

const orders = [
  { id: "RS001", customer: "Alya Putri", item: "Dekorasi Picnic Garden", date: "23 Nov 2026", total: "Rp350.000", status: "Disewa" },
  { id: "RS002", customer: "Nadia Safitri", item: "Kamera Canon EOS", date: "24 Nov 2026", total: "Rp250.000", status: "Menunggu" },
  { id: "RS003", customer: "Dinda Maharani", item: "Dress Garden Party", date: "25 Nov 2026", total: "Rp175.000", status: "Selesai" },
  { id: "RS004", customer: "Rara Amelia", item: "Dekorasi Bohemian", date: "26 Nov 2026", total: "Rp450.000", status: "Disewa" },
];

const monthlyData = [
  { month: "Jan", value: 38 },
  { month: "Feb", value: 55 },
  { month: "Mar", value: 45 },
  { month: "Apr", value: 72 },
  { month: "Mei", value: 60 },
  { month: "Jun", value: 82 },
  { month: "Jul", value: 65 },
  { month: "Agu", value: 90 },
  { month: "Sep", value: 73 },
  { month: "Okt", value: 96 },
  { month: "Nov", value: 85 },
  { month: "Des", value: 100 },
];

function App() {
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  // Mengambil akun yang sebelumnya sudah login
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("rentspace_user");
      const savedToken = localStorage.getItem("rentspace_token");

      return savedUser && savedToken
        ? JSON.parse(savedUser)
        : null;
    } catch {
      localStorage.removeItem("rentspace_user");
      localStorage.removeItem("rentspace_token");
      return null;
    }
  });

  // Menyimpan data login
  const handleLogin = (data) => {
    localStorage.setItem("rentspace_token", data.access_token);
    localStorage.setItem("rentspace_user", JSON.stringify(data.user));
    setCurrentUser(data.user);
  };

  // Keluar dari akun
  const handleLogout = () => {
    localStorage.removeItem("rentspace_token");
    localStorage.removeItem("rentspace_user");
    setCurrentUser(null);
    setActive("Dashboard");
  };

  // Belum login, tampilkan halaman autentikasi
  if (!currentUser) return showLogin
    ? <><button className="auth-back-button" onClick={() => setShowLogin(false)}>← Kembali ke beranda</button><AuthPage onLogin={handleLogin} /></>
    : <CustomerCatalog onLoginClick={() => setShowLogin(true)} />;

  // Halaman katalog pelanggan
if (currentUser.role !== "admin") {
  return (
    <CustomerCatalog
      currentUser={currentUser}
      onLogout={handleLogout}
    />
  );
}

  // Tanggal otomatis mengikuti perangkat
  const today = new Date();

  const formattedDate = today
    .toLocaleDateString("id-ID", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();

  const formattedMonth = today.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const stats = [
    { title: "Total Pendapatan", value: "Rp4.500.000", note: "+12% dari bulan lalu", icon: Wallet, color: "pink" },
    { title: "Total Pesanan", value: "48", note: "+8 pesanan baru", icon: ShoppingBag, color: "blue" },
    { title: "Barang Disewa", value: "26", note: "Sedang digunakan", icon: Package, color: "orange" },
    { title: "Barang Tersedia", value: "120", note: "Siap disewakan", icon: CircleCheck, color: "green" },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Flower2 size={27} />
          </div>
          <div>
            <h2>RentSpace <span>✿</span></h2>
            <small>RENTAL MANAGEMENT</small>
          </div>
        </div>

        <div className="profile">
          <div className="profile-avatar">
            {currentUser.name?.charAt(0).toUpperCase() || "A"}
          </div>
          <div>
            <strong>{currentUser.name}</strong>
            <span>Admin RentSpace</span>
          </div>
        </div>

        <p className="menu-label">MENU UTAMA</p>

        <nav className="nav-menu">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => {
                  setActive(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {active === item.name && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={19} /> Keluar
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={23} />
          </button>

          <div className="breadcrumb">
            RentSpace <ChevronRight size={15} />
            <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-button" aria-label="Cari">
              <Search size={20} />
            </button>

            <button className="icon-button notification" aria-label="Notifikasi">
              <Bell size={20} />
              <i />
            </button>

            <div className="admin-mini">
              <div className="mini-avatar">
                {currentUser.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <div>
                <strong>{currentUser.name}</strong>
                <small>Administrator</small>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <span className="date-label">{formattedDate}</span>
              <h1>Selamat datang, {currentUser.name}! <span>💗</span></h1>
              <p>Bisnismu terus berkembang. Yuk, cek aktivitas RentSpace hari ini.</p>
            </div>

            <button className="date-button">
              <CalendarDays size={18} /> {formattedMonth}
            </button>
          </section>

          {active === "Dashboard" ? (
            <>
              <section className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <article className={`stat-card ${stat.color}`} key={stat.title}>
                      <div className="stat-top">
                        <span>{stat.title}</span>
                        <div className="stat-icon">
                          <Icon size={23} />
                        </div>
                      </div>

                      <h2>{stat.value}</h2>

                      <div className="stat-note">
                        <TrendingUp size={15} /> {stat.note}
                      </div>
                    </article>
                  );
                })}
              </section>

              <section className="dashboard-grid">
                <article className="panel revenue-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Pendapatan Bisnis</h3>
                      <p>Grafik pendapatan selama 12 bulan</p>
                    </div>

                    <select defaultValue="2026">
                      <option value="2026">Tahun 2026</option>
                      <option value="2025">Tahun 2025</option>
                    </select>
                  </div>

                  <div className="revenue-total">
                    Rp4.500.000 <span>↗ +12,5%</span>
                  </div>

                  <div className="chart">
                    <div className="chart-y-labels">
                      <span>5 jt</span>
                      <span>4 jt</span>
                      <span>3 jt</span>
                      <span>2 jt</span>
                      <span>1 jt</span>
                      <span>0</span>
                    </div>

                    <div className="chart-area">
                      <div className="chart-grid-lines">
                        <i /><i /><i /><i /><i /><i />
                      </div>

                      <div className="bar-list">
                        {monthlyData.map((data) => (
                          <div className="bar-column" key={data.month}>
                            <div
                              className="bar"
                              style={{ height: `${data.value}%` }}
                              title={`${data.month}: ${data.value}%`}
                            />
                            <span>{data.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>

                <article className="panel category-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Statistik Kategori</h3>
                      <p>Barang berdasarkan kategori</p>
                    </div>
                    <button className="more-button">•••</button>
                  </div>

                  <div className="category-list">
                    <div className="category-row">
                      <div className="category-icon pink-bg">
                        <Flower2 />
                      </div>
                      <div className="category-info">
                        <strong>Dekorasi</strong>
                        <small>54 barang</small>
                        <div className="progress">
                          <i className="progress-pink" style={{ width: "45%" }} />
                        </div>
                      </div>
                      <b>45%</b>
                    </div>

                    <div className="category-row">
                      <div className="category-icon purple-bg">
                        <Shirt />
                      </div>
                      <div className="category-info">
                        <strong>Busana</strong>
                        <small>36 barang</small>
                        <div className="progress">
                          <i className="progress-purple" style={{ width: "30%" }} />
                        </div>
                      </div>
                      <b>30%</b>
                    </div>

                    <div className="category-row">
                      <div className="category-icon blue-bg">
                        <Camera />
                      </div>
                      <div className="category-info">
                        <strong>Kamera</strong>
                        <small>30 barang</small>
                        <div className="progress">
                          <i className="progress-blue" style={{ width: "25%" }} />
                        </div>
                      </div>
                      <b>25%</b>
                    </div>
                  </div>
                </article>

                <article className="panel orders-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Pesanan Terbaru</h3>
                      <p>Aktivitas penyewaan pelanggan</p>
                    </div>

                    <button
                      className="text-link"
                      onClick={() => setActive("Pemesanan")}
                    >
                      Lihat semua <ChevronRight size={15} />
                    </button>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>ID Pesanan</th>
                          <th>Pelanggan</th>
                          <th>Barang</th>
                          <th>Tanggal</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td><strong>{order.id}</strong></td>
                            <td>{order.customer}</td>
                            <td>{order.item}</td>
                            <td>{order.date}</td>
                            <td><strong>{order.total}</strong></td>
                            <td>
                              <span className={`status ${
                                order.status === "Disewa"
                                  ? "status-rent"
                                  : order.status === "Selesai"
                                    ? "status-done"
                                    : "status-wait"
                              }`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>

                <article className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Aksi Cepat</h3>
                      <p>Kelola bisnis lebih mudah</p>
                    </div>
                  </div>

                  <button
                    className="quick-action"
                    onClick={() => setActive("Data Barang")}
                  >
                    <span className="quick-icon pink-bg"><Plus /></span>
                    <span>
                      <strong>Tambah Barang</strong>
                      <small>Masukkan barang baru</small>
                    </span>
                    <ChevronRight />
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => setActive("Pemesanan")}
                  >
                    <span className="quick-icon blue-bg"><CalendarDays /></span>
                    <span>
                      <strong>Kelola Pesanan</strong>
                      <small>Cek penyewaan masuk</small>
                    </span>
                    <ChevronRight />
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => setActive("Laporan")}
                  >
                    <span className="quick-icon green-bg">
                      <ChartNoAxesCombined />
                    </span>
                    <span>
                      <strong>Lihat Laporan</strong>
                      <small>Pantau hasil bisnis</small>
                    </span>
                    <ChevronRight />
                  </button>

                  <div className="quote-box">
                    “Wujudkan momen spesial bersama RentSpace!” <span>✨</span>
                  </div>
                </article>
              </section>
            </>
          ) : active === "Data Barang" ? (
            <DataBarang key={active} kategoriAwal="Semua" />
          ) : active === "Dekorasi" ? (
            <DataBarang key={active} kategoriAwal="Dekorasi" />
          ) : active === "Busana" ? (
            <DataBarang key={active} kategoriAwal="Busana" />
          ) : active === "Kamera" ? (
            <DataBarang key={active} kategoriAwal="Kamera" />
          ) : ["Pemesanan", "Pelanggan", "Keuangan", "Laporan", "Pengaturan"].includes(active) ? (
            <AdminPanels page={active} />
          ) : (
            <section className="panel placeholder-page">
              <div className="placeholder-icon">
                <Package size={35} />
              </div>
              <h2>Menu {active}</h2>
              <p>Halaman {active} akan kita kembangkan berikutnya.</p>
              <button
                className="primary-button"
                onClick={() => setActive("Dashboard")}
              >
                Kembali ke Dashboard
              </button>
            </section>
          )}

          <footer>
            © 2026 RentSpace. Rental Management System. Made with 💗
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
