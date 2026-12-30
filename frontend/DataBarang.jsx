
import { useState, useEffect } from "react";
import {
  Search, Plus, Pencil, Trash2, Package,
  Flower2, Shirt, Camera, X, Boxes, CheckCircle
} from "lucide-react";
import "./src/DataBarang.css";

const API_URL = "http://localhost:3000/products";
const UPLOAD_URL = "http://localhost:3000/products/upload";

const kategoriId = {
  Dekorasi: 1,
  Busana: 2,
  Kamera: 3,
};

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka || 0);

const kategoriIcon = {
  Dekorasi: Flower2,
  Busana: Shirt,
  Kamera: Camera,
};

function DataBarang({ kategoriAwal = "Semua" }) {
  const [barang, setBarang] = useState([]);
  const [kategori, setKategori] = useState(kategoriAwal);
  const [cari, setCari] = useState("");
  const [formBuka, setFormBuka] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fotoFile, setFotoFile] = useState(null);
  const [previewFoto, setPreviewFoto] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  const formKosong = {
    nama: "",
    kategori: "Dekorasi",
    harga: "",
    stok: "",
    status: "Tersedia",
  };

  const [form, setForm] = useState(formKosong);

  // Mengubah data API menjadi format tabel
  const formatDataBarang = (data) =>
    data.map((item) => ({
      id: item.id,
      nama: item.name,
      kategori: item.category?.name || "Dekorasi",
      harga: Number(item.price),
      stok: Number(item.stock),
      status: item.status || "Tersedia",
      image: item.image || "",
    }));

  // Mengambil data produk dari database
  const ambilBarang = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Gagal mengambil data produk");
      }

      const data = await response.json();
      setBarang(formatDataBarang(data));
    } catch (error) {
      console.error("Gagal mengambil produk:", error);
      alert("Data barang gagal dimuat. Periksa koneksi backend!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilBarang();
  }, []);

  const hasilFilter = barang.filter((item) => {
    const cocokKategori =
      kategori === "Semua" || item.kategori === kategori;

    const cocokCari = item.nama
      .toLowerCase()
      .includes(cari.toLowerCase());

    return cocokKategori && cocokCari;
  });

  // Membuka form tambah barang
  const bukaTambah = () => {
    setEditId(null);
    setForm(formKosong);
    setFotoFile(null);
    setPreviewFoto("");
    setFormBuka(true);
  };

  // Membuka form edit barang
  const bukaEdit = (item) => {
    setEditId(item.id);

    setForm({
      nama: item.nama,
      kategori: item.kategori,
      harga: item.harga,
      stok: item.stok,
      status: item.status,
    });

    setFotoFile(null);
    setPreviewFoto(item.image || "");
    setFormBuka(true);
  };

  // Memilih foto produk
  const pilihFoto = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const tipeDiizinkan = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!tipeDiizinkan.includes(file.type)) {
      alert("Gunakan foto JPG, PNG, atau WEBP!");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran foto maksimal 5 MB!");
      e.target.value = "";
      return;
    }

    setFotoFile(file);
    setPreviewFoto(URL.createObjectURL(file));
  };

  // Menambah atau memperbarui produk
  const simpanBarang = async (e) => {
    e.preventDefault();

    if (
      !form.nama.trim() ||
      form.harga === "" ||
      form.stok === ""
    ) {
      alert("Mohon lengkapi semua data barang!");
      return;
    }

    setMenyimpan(true);

    try {
      // Mempertahankan foto lama ketika edit tanpa mengganti foto
      let image = "";

      if (editId !== null) {
        const barangLama = barang.find(
          (item) => item.id === editId
        );

        image = barangLama?.image || "";
      }

      // Upload foto baru jika dipilih
      if (fotoFile) {
        const formData = new FormData();
        formData.append("file", fotoFile);

        const uploadResponse = await fetch(UPLOAD_URL, {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Gagal mengupload foto produk");
        }

        const hasilUpload = await uploadResponse.json();
        image = hasilUpload.image;
      }

      const dataKirim = {
        name: form.nama.trim(),
        description: "",
        price: Number(form.harga),
        stock: Number(form.stok),
        image,
        category: {
          id: kategoriId[form.kategori],
        },
      };

      const response = await fetch(
        editId !== null
          ? `${API_URL}/${editId}`
          : API_URL,
        {
          method: editId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dataKirim),
        }
      );

      if (!response.ok) {
        throw new Error("Gagal menyimpan barang");
      }

      await ambilBarang();

      setFormBuka(false);
      setForm(formKosong);
      setEditId(null);
      setFotoFile(null);
      setPreviewFoto("");

      alert(
        editId !== null
          ? "Data barang berhasil diperbarui!"
          : "Barang berhasil ditambahkan!"
      );
    } catch (error) {
      console.error("Gagal menyimpan barang:", error);
      alert(error.message || "Barang gagal disimpan!");
    } finally {
      setMenyimpan(false);
    }
  };

  // Menghapus produk dari database
  const hapusBarang = async (id) => {
    if (!window.confirm("Yakin ingin menghapus barang ini?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Gagal menghapus barang");
      }

      await ambilBarang();
      alert("Barang berhasil dihapus!");
    } catch (error) {
      console.error("Gagal menghapus barang:", error);
      alert("Barang gagal dihapus!");
    }
  };

  const totalStok = barang.reduce(
    (total, item) => total + item.stok,
    0
  );

  const jumlahDisewa = barang.filter(
    (item) => item.status === "Disewa"
  ).length;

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
          <div>
            <span>Total Jenis Barang</span>
            <h2>{barang.length}</h2>
          </div>
          <Package size={30} />
        </div>

        <div className="db-summary-card blue">
          <div>
            <span>Total Stok Barang</span>
            <h2>{totalStok}</h2>
          </div>
          <Boxes size={30} />
        </div>

        <div className="db-summary-card orange">
          <div>
            <span>Kategori</span>
            <h2>3</h2>
          </div>
          <Flower2 size={30} />
        </div>

        <div className="db-summary-card green">
          <div>
            <span>Barang Disewa</span>
            <h2>{jumlahDisewa}</h2>
          </div>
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
              {loading ? (
                <tr>
                  <td colSpan="6" className="db-empty">
                    Memuat data barang...
                  </td>
                </tr>
              ) : hasilFilter.map((item) => {
                const Icon =
                  kategoriIcon[item.kategori] || Package;

                return (
                  <tr key={item.id}>
                    <td>
                      <div className="db-item-name">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.nama}
                            style={{
                              width: "45px",
                              height: "45px",
                              objectFit: "cover",
                              borderRadius: "10px",
                            }}
                          />
                        ) : (
                          <div
                            className={`db-item-icon ${item.kategori.toLowerCase()}`}
                          >
                            <Icon size={21} />
                          </div>
                        )}

                        <strong>{item.nama}</strong>
                      </div>
                    </td>

                    <td>{item.kategori}</td>

                    <td className="db-price">
                      {formatRupiah(item.harga)}
                    </td>

                    <td>{item.stok} unit</td>

                    <td>
                      <span
                        className={`db-status ${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="db-actions">
                        <button
                          title="Edit"
                          onClick={() => bukaEdit(item)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Hapus"
                          className="delete"
                          onClick={() => hapusBarang(item.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!loading && hasilFilter.length === 0 && (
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
                <h2>
                  {editId !== null
                    ? "Edit Barang"
                    : "Tambah Barang Baru"} 🌷
                </h2>
                <p>Lengkapi informasi barang rental.</p>
              </div>

              <button
                type="button"
                className="db-close"
                onClick={() => setFormBuka(false)}
              >
                <X size={21} />
              </button>
            </div>

            <label>Nama Barang</label>
            <input
              required
              placeholder="Contoh: Tenda Piknik Korean"
              value={form.nama}
              onChange={(e) =>
                setForm({ ...form, nama: e.target.value })
              }
            />

            <label>Kategori Barang</label>
            <select
              value={form.kategori}
              onChange={(e) =>
                setForm({ ...form, kategori: e.target.value })
              }
            >
              <option>Dekorasi</option>
              <option>Busana</option>
              <option>Kamera</option>
            </select>

            <label>Foto Produk</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={pilihFoto}
            />

            {previewFoto && (
              <div style={{ marginTop: "10px" }}>
                <img
                  src={previewFoto}
                  alt="Preview foto produk"
                  style={{
                    width: "130px",
                    height: "110px",
                    objectFit: "cover",
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}

            <div className="db-form-row">
              <div>
                <label>Harga Sewa / Hari (Rp)</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="150000"
                  value={form.harga}
                  onChange={(e) =>
                    setForm({ ...form, harga: e.target.value })
                  }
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
                  onChange={(e) =>
                    setForm({ ...form, stok: e.target.value })
                  }
                />
              </div>
            </div>

            <label>Status Barang</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option>Tersedia</option>
              <option>Disewa</option>
            </select>

            <div className="db-modal-buttons">
              <button
                type="button"
                className="db-cancel"
                onClick={() => setFormBuka(false)}
                disabled={menyimpan}
              >
                Batal
              </button>

              <button
                type="submit"
                className="db-save"
                disabled={menyimpan}
              >
                {menyimpan
                  ? "Menyimpan..."
                  : editId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Barang"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default DataBarang;
