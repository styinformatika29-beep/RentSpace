
import { useState } from "react";
import {
  Search, Plus, Pencil, Trash2, Package,
  Flower2, Shirt, Camera, X, Boxes, CheckCircle
} from "lucide-react";
import "./src/DataBarang.css";

const barangAwal = [
  { id: 1, nama: "Tenda Piknik Korean", kategori: "Dekorasi", harga: 150000, stok: 8, status: "Tersedia" },
  { id: 2, nama: "Karpet Piknik Premium", kategori: "Dekorasi", harga: 50000, stok: 12, status: "Tersedia" },
  { id: 3, nama: "Meja Lipat Estetik", kategori: "Dekorasi", harga: 75000, stok: 6, status: "Disewa" },
  { id: 4, nama: "Lampu Hias Fairy Light", kategori: "Dekorasi", harga: 25000, stok: 10, status: "Tersedia" },
  { id: 5, nama: "Dress Floral", kategori: "Busana", harga: 100000, stok: 5, status: "Tersedia" },
  { id: 6, nama: "Kebaya Modern", kategori: "Busana", harga: 125000, stok: 4, status: "Tersedia" },
  { id: 7, nama: "Kamera Canon DSLR", kategori: "Kamera", harga: 200000, stok: 3, status: "Disewa" },
  { id: 8, nama: "Tripod Kamera", kategori: "Kamera", harga: 50000, stok: 7, status: "Tersedia" },
];

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

const kategoriIcon = {
  Dekorasi: Flower2,
  Busana: Shirt,
  Kamera: Camera,
};

function DataBarang({ kategoriAwal = "Semua" }) {
  const [barang, setBarang] = useState(barangAwal);
const [kategori, setKategori] = useState(kategoriAwal);
  const [cari, setCari] = useState("");
  const [formBuka, setFormBuka] = useState(false);
  const [editId, setEditId] = useState(null);

  const formKosong = {
    nama: "",
    kategori: "Dekorasi",
    harga: "",
    stok: "",
    status: "Tersedia",
  };

  const [form, setForm] = useState(formKosong);

  const hasilFilter = barang.filter((item) => {
    const cocokKategori =
      kategori === "Semua" || item.kategori === kategori;
    const cocokCari = item.nama.toLowerCase().includes(cari.toLowerCase());
    return cocokKategori && cocokCari;
  });

  const bukaTambah = () => {
    setEditId(null);
    setForm(formKosong);
    setFormBuka(true);
  };

  const bukaEdit = (item) => {
    setEditId(item.id);
    setForm({
      nama: item.nama,
      kategori: item.kategori,
      harga: item.harga,
      stok: item.stok,
      status: item.status,
    });
    setFormBuka(true);
  };

  const simpanBarang = (e) => {
    e.preventDefault();

    if (!form.nama.trim() || form.harga === "" || form.stok === "") {
      alert("Mohon lengkapi semua data barang!");
      return;
    }

    const dataBaru = {
      ...form,
      harga: Number(form.harga),
      stok: Number(form.stok),
    };

    if (editId !== null) {
      setBarang((lama) =>
        lama.map((item) =>
          item.id === editId ? { ...dataBaru, id: editId } : item
        )
      );
    } else {
      setBarang((lama) => [
        ...lama,
        { ...dataBaru, id: Date.now() },
      ]);
    }

    setFormBuka(false);
    setForm(formKosong);
    setEditId(null);
  };

  const hapusBarang = (id) => {
    if (window.confirm("Yakin ingin menghapus barang ini?")) {
      setBarang((lama) => lama.filter((item) => item.id !== id));
    }
  };

  const totalStok = barang.reduce((total, item) => total + item.stok, 0);
  const jumlahDisewa = barang.filter((item) => item.status === "Disewa").length;

  return (
    <div className="data-barang">
      <div className="db-heading">
        <div>
          <span className="db-label">INVENTARIS RENTSPACE</span>
          <h1>Data Barang <span>🌷</span></h1>
          <p>Kelola semua koleksi barang rentalmu dengan mudah.</p>
        </div>
        <button className="db-add-button" onClick={bukaTambah}>
          <Plus size={19} /> Tambah Barang
        </button>
      </div>

      <div className="db-summary">
        <div className="db-summary-card pink">
          <div><span>Total Jenis Barang</span><h2>{barang.length}</h2></div>
          <Package size={30} />
        </div>
        <div className="db-summary-card blue">
          <div><span>Total Stok Barang</span><h2>{totalStok}</h2></div>
          <Boxes size={30} />
        </div>
        <div className="db-summary-card orange">
          <div><span>Kategori</span><h2>3</h2></div>
          <Flower2 size={30} />
        </div>
        <div className="db-summary-card green">
          <div><span>Barang Disewa</span><h2>{jumlahDisewa}</h2></div>
          <CheckCircle size={30} />
        </div>
      </div>

      <div className="db-panel">
        <div className="db-panel-heading">
          <div>
            <h2>Koleksi Barang</h2>
            <p>Daftar lengkap inventaris penyewaan RentSpace.</p>
          </div>
          <div className="db-search">
            <Search size={18} />
            <input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama barang..."
            />
          </div>
        </div>

        <div className="db-tabs">
          {["Semua", "Dekorasi", "Busana", "Kamera"].map((nama) => (
            <button
              key={nama}
              className={kategori === nama ? "active" : ""}
              onClick={() => setKategori(nama)}
            >
              {nama === "Dekorasi" && <Flower2 size={16} />}
              {nama === "Busana" && <Shirt size={16} />}
              {nama === "Kamera" && <Camera size={16} />}
              {nama === "Semua" && <Package size={16} />}
              {nama}
            </button>
          ))}
        </div>

        <div className="db-table-wrapper">
          <table className="db-table">
            <thead>
              <tr>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th>Harga Sewa / Hari</th>
                <th>Stok</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hasilFilter.map((item) => {
                const Icon = kategoriIcon[item.kategori];
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="db-item-name">
                        <div className={`db-item-icon ${item.kategori.toLowerCase()}`}>
                          <Icon size={21} />
                        </div>
                        <strong>{item.nama}</strong>
                      </div>
                    </td>
                    <td>{item.kategori}</td>
                    <td className="db-price">{formatRupiah(item.harga)}</td>
                    <td>{item.stok} unit</td>
                    <td>
                      <span className={`db-status ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="db-actions">
                        <button title="Edit" onClick={() => bukaEdit(item)}>
                          <Pencil size={17} />
                        </button>
                        <button title="Hapus" className="delete" onClick={() => hapusBarang(item.id)}>
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {hasilFilter.length === 0 && (
                <tr>
                  <td colSpan="6" className="db-empty">
                    Barang tidak ditemukan 🌸
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formBuka && (
        <div className="db-modal-overlay">
          <form className="db-modal" onSubmit={simpanBarang}>
            <div className="db-modal-heading">
              <div>
                <h2>{editId !== null ? "Edit Barang" : "Tambah Barang Baru"} 🌷</h2>
                <p>Lengkapi informasi barang rental.</p>
              </div>
              <button type="button" className="db-close" onClick={() => setFormBuka(false)}>
                <X size={21} />
              </button>
            </div>

            <label>Nama Barang</label>
            <input
              required
              placeholder="Contoh: Tenda Piknik Korean"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
            />

            <label>Kategori Barang</label>
            <select
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value })}
            >
              <option>Dekorasi</option>
              <option>Busana</option>
              <option>Kamera</option>
            </select>

            <div className="db-form-row">
              <div>
                <label>Harga Sewa / Hari (Rp)</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="150000"
                  value={form.harga}
                  onChange={(e) => setForm({ ...form, harga: e.target.value })}
                />
              </div>
              <div>
                <label>Jumlah Stok</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="10"
                  value={form.stok}
                  onChange={(e) => setForm({ ...form, stok: e.target.value })}
                />
              </div>
            </div>

            <label>Status Barang</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Tersedia</option>
              <option>Disewa</option>
            </select>

            <div className="db-modal-buttons">
              <button type="button" className="db-cancel" onClick={() => setFormBuka(false)}>
                Batal
              </button>
              <button type="submit" className="db-save">
                {editId !== null ? "Simpan Perubahan" : "Simpan Barang"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default DataBarang;
