import { useState } from "react";
import { Flower2, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import "./AuthPage.css";

const API_URL = "http://localhost:3000/auth";

function AuthPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (password.length < 8) return setError("Password minimal 8 karakter.");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Terjadi kesalahan.");
      }
      if (isRegister) {
        setSuccess("Registrasi berhasil! Silakan login.");
        setIsRegister(false);
        setName("");
        setPassword("");
      } else {
        onLogin(data);
      }
    } catch (err) {
      setError(err.message || "Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo"><Flower2 size={32} /></div>
          <h1>RentSpace <span>✿</span></h1>
          <p>Make Every Moment Special</p>
        </div>
        <div className="auth-heading">
          <h2>{isRegister ? "Buat Akun Baru" : "Selamat Datang!"}</h2>
          <p>{isRegister ? "Daftar sekarang dan temukan kebutuhan momen spesialmu." : "Masuk ke akun RentSpace untuk melanjutkan."}</p>
        </div>
        <form onSubmit={handleSubmit}>
          {isRegister && <div className="auth-input-group"><label>Nama Lengkap</label><div className="auth-input"><User size={19} /><input type="text" placeholder="Masukkan nama lengkap" value={name} onChange={(e) => setName(e.target.value)} required /></div></div>}
          <div className="auth-input-group"><label>Email</label><div className="auth-input"><Mail size={19} /><input type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div></div>
          <div className="auth-input-group"><label>Password</label><div className="auth-input"><Lock size={19} /><input type={showPassword ? "text" : "password"} placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /><button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)} aria-label="Tampilkan password">{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></div>
          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}
          <button type="submit" className="auth-submit" disabled={loading}>{loading ? "Memproses..." : isRegister ? "Daftar Sekarang" : "Masuk ke RentSpace"}</button>
        </form>
        <div className="auth-switch">{isRegister ? "Sudah punya akun?" : "Belum punya akun?"}<button type="button" onClick={() => { setIsRegister(!isRegister); setError(""); setSuccess(""); }}>{isRegister ? "Login di sini" : "Daftar sekarang"}</button></div>
        <div className="auth-footer">© 2026 RentSpace. Made with 💗</div>
      </div>
    </div>
  );
}

export default AuthPage;
