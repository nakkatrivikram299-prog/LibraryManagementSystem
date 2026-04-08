import { useState, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const today = new Date();
const fmt = d => new Date(d).toISOString().split("T")[0];
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const diffDays = (a, b) => Math.floor((new Date(a) - new Date(b)) / 86400000);
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

// ─── Seed Data ─────────────────────────────────────────────────────────────────
const SEED_BOOKS = [
  { id: 1, title: "Introduction to Algorithms", author: "Cormen et al.", isbn: "978-0262033848", category: "Computer Science", copies: 5, available: 3, publisher: "MIT Press", year: 2022 },
  { id: 2, title: "Clean Code", author: "Robert C. Martin", isbn: "978-0132350884", category: "Software Engineering", copies: 3, available: 2, publisher: "Prentice Hall", year: 2008 },
  { id: 3, title: "Design Patterns", author: "Gang of Four", isbn: "978-0201633610", category: "Software Engineering", copies: 4, available: 4, publisher: "Addison-Wesley", year: 1994 },
  { id: 4, title: "The Pragmatic Programmer", author: "Hunt & Thomas", isbn: "978-0135957059", category: "Software Engineering", copies: 2, available: 1, publisher: "Addison-Wesley", year: 2019 },
  { id: 5, title: "Operating System Concepts", author: "Silberschatz", isbn: "978-1118063330", category: "Computer Science", copies: 6, available: 5, publisher: "Wiley", year: 2018 },
  { id: 6, title: "Computer Networks", author: "Tanenbaum", isbn: "978-0132126953", category: "Networking", copies: 4, available: 3, publisher: "Prentice Hall", year: 2011 },
  { id: 7, title: "Database System Concepts", author: "Silberschatz", isbn: "978-0078022159", category: "Database", copies: 5, available: 4, publisher: "McGraw-Hill", year: 2019 },
  { id: 8, title: "Artificial Intelligence", author: "Russell & Norvig", isbn: "978-0136042594", category: "AI/ML", copies: 3, available: 2, publisher: "Prentice Hall", year: 2020 },
  { id: 9, title: "Machine Learning", author: "Tom Mitchell", isbn: "978-0070428072", category: "AI/ML", copies: 2, available: 2, publisher: "McGraw-Hill", year: 1997 },
  { id: 10, title: "Computer Organization", author: "Patterson & Hennessy", isbn: "978-0128122754", category: "Computer Science", copies: 4, available: 3, publisher: "Morgan Kaufmann", year: 2017 },
  { id: 11, title: "Software Engineering", author: "Pressman", isbn: "978-0078022128", category: "Software Engineering", copies: 3, available: 3, publisher: "McGraw-Hill", year: 2014 },
  { id: 12, title: "Data Structures & Algorithms", author: "Goodrich", isbn: "978-0470383261", category: "Computer Science", copies: 5, available: 4, publisher: "Wiley", year: 2014 },
];

const SEED_MEMBERS = [
  { id: "MEM001", name: "Arjun Sharma", email: "arjun@vitap.ac.in", phone: "9876543210", type: "Student", joinDate: "2024-01-15", status: "Active" },
  { id: "MEM002", name: "Priya Patel", email: "priya@vitap.ac.in", phone: "9876543211", type: "Student", joinDate: "2024-01-16", status: "Active" },
  { id: "MEM003", name: "Rahul Kumar", email: "rahul@vitap.ac.in", phone: "9876543212", type: "Faculty", joinDate: "2024-02-01", status: "Active" },
  { id: "MEM004", name: "Sneha Reddy", email: "sneha@vitap.ac.in", phone: "9876543213", type: "Student", joinDate: "2024-02-10", status: "Active" },
  { id: "MEM005", name: "Vikram Singh", email: "vikram@vitap.ac.in", phone: "9876543214", type: "Student", joinDate: "2024-03-01", status: "Suspended" },
  { id: "MEM006", name: "Ananya Das", email: "ananya@vitap.ac.in", phone: "9876543215", type: "Student", joinDate: "2024-03-15", status: "Active" },
  { id: "MEM007", name: "Karthik Nair", email: "karthik@vitap.ac.in", phone: "9876543216", type: "Faculty", joinDate: "2024-04-01", status: "Active" },
  { id: "MEM008", name: "Deepika Roy", email: "deepika@vitap.ac.in", phone: "9876543217", type: "Student", joinDate: "2024-04-15", status: "Active" },
];

const SEED_TRANSACTIONS = [
  { id: "TXN001", memberId: "MEM001", memberName: "Arjun Sharma", bookId: 1, bookTitle: "Introduction to Algorithms", issueDate: fmt(addDays(today, -10)), dueDate: fmt(addDays(today, 4)), status: "Issued", returnDate: null },
  { id: "TXN002", memberId: "MEM002", memberName: "Priya Patel", bookId: 2, bookTitle: "Clean Code", issueDate: fmt(addDays(today, -20)), dueDate: fmt(addDays(today, -6)), status: "Overdue", returnDate: null },
  { id: "TXN003", memberId: "MEM004", memberName: "Sneha Reddy", bookId: 5, bookTitle: "Operating System Concepts", issueDate: fmt(addDays(today, -5)), dueDate: fmt(addDays(today, 9)), status: "Issued", returnDate: null },
  { id: "TXN004", memberId: "MEM006", memberName: "Ananya Das", bookId: 8, bookTitle: "Artificial Intelligence", issueDate: fmt(addDays(today, -30)), dueDate: fmt(addDays(today, -16)), status: "Overdue", returnDate: null },
  { id: "TXN005", memberId: "MEM001", memberName: "Arjun Sharma", bookId: 6, bookTitle: "Computer Networks", issueDate: fmt(addDays(today, -25)), dueDate: fmt(addDays(today, -11)), returnDate: fmt(addDays(today, -8)), status: "Returned" },
];

const SEED_FINES = [
  { id: "FINE001", txnId: "TXN002", memberId: "MEM002", memberName: "Priya Patel", bookTitle: "Clean Code", overdueDays: 6, amount: 30, status: "Pending" },
  { id: "FINE002", txnId: "TXN004", memberId: "MEM006", memberName: "Ananya Das", bookTitle: "Artificial Intelligence", overdueDays: 16, amount: 80, status: "Pending" },
  { id: "FINE003", txnId: "TXN005", memberId: "MEM001", memberName: "Arjun Sharma", bookTitle: "Computer Networks", overdueDays: 3, amount: 15, status: "Cleared" },
];

const SEED_RESERVATIONS = [
  { id: "RES001", memberId: "MEM003", memberName: "Rahul Kumar", bookId: 4, bookTitle: "The Pragmatic Programmer", reserveDate: fmt(addDays(today, -3)), status: "Active" },
  { id: "RES002", memberId: "MEM008", memberName: "Deepika Roy", bookId: 8, bookTitle: "Artificial Intelligence", reserveDate: fmt(addDays(today, -1)), status: "Active" },
];

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const C = {
  sidebar: "#0f172a", sidebarText: "#94a3b8", sidebarActive: "#f59e0b", sidebarHover: "#1e293b",
  bg: "#f0f4f8", card: "#ffffff", primary: "#6366f1", primaryDark: "#4f46e5",
  success: "#10b981", danger: "#ef4444", warning: "#f59e0b", info: "#3b82f6",
  border: "#e2e8f0", text: "#1e293b", muted: "#64748b", light: "#f8fafc",
};

const s = {
  input: { width: "100%", padding: "8px 12px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, outline: "none", background: C.light, color: C.text, boxSizing: "border-box" },
  btn: (bg = C.primary, fg = "#fff") => ({ background: bg, color: fg, border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }),
  badge: (color) => {
    const map = { Active: [C.success, "#dcfce7"], Issued: [C.info, "#dbeafe"], Overdue: [C.danger, "#fee2e2"], Returned: [C.muted, "#f1f5f9"], Pending: [C.warning, "#fef3c7"], Cleared: [C.success, "#dcfce7"], Suspended: [C.danger, "#fee2e2"] };
    const [fg, bg2] = map[color] || [C.muted, "#f1f5f9"];
    return { background: bg2, color: fg, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, display: "inline-block" };
  },
  card: { background: C.card, borderRadius: 14, border: `1px solid ${C.border}`, padding: "20px 24px" },
  th: { padding: "11px 14px", textAlign: "left", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: `1px solid ${C.border}`, background: "#f8fafc" },
  td: { padding: "12px 14px", fontSize: 14, color: C.text, borderBottom: `1px solid ${C.border}` },
};

// ─── Sub-components ────────────────────────────────────────────────────────────
const Toast = ({ msg, type }) => (
  <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, background: type === "success" ? C.success : type === "error" ? C.danger : C.warning, color: "#fff", padding: "12px 20px", borderRadius: 10, fontWeight: 600, fontSize: 14, boxShadow: "0 4px 24px rgba(0,0,0,0.18)" }}>
    {type === "success" ? "✓ " : "✗ "}{msg}
  </div>
);

const Modal = ({ title, onClose, children, width = 480 }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
    <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: width, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: `1px solid ${C.border}` }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.text }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.muted, lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: "20px 24px" }}>{children}</div>
    </div>
  </div>
);

const Field = ({ label, children, required }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.muted, marginBottom: 6 }}>{label}{required && " *"}</label>
    {children}
  </div>
);

const StatCard = ({ label, value, color = C.primary, sub, icon }) => (
  <div style={{ ...s.card, display: "flex", alignItems: "center", gap: 16 }}>
    <div style={{ width: 52, height: 52, borderRadius: 12, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 26, fontWeight: 800, color: C.text }}>{value}</div>
      <div style={{ fontSize: 13, color: C.muted, fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color, fontWeight: 600, marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);

const SidebarItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 20px", background: active ? "rgba(245,158,11,0.12)" : "none", border: "none", cursor: "pointer", color: active ? C.sidebarActive : C.sidebarText, fontSize: 14, fontWeight: active ? 700 : 500, borderLeft: active ? `3px solid ${C.sidebarActive}` : "3px solid transparent", textAlign: "left", transition: "all 0.15s" }}>
    <span style={{ fontSize: 17 }}>{icon}</span>{label}
  </button>
);

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "librarian", password: "lib123", role: "librarian" });
  const [loginErr, setLoginErr] = useState("");
  const [page, setPage] = useState("dashboard");
  const [books, setBooks] = useState(SEED_BOOKS);
  const [members, setMembers] = useState(SEED_MEMBERS);
  const [transactions, setTransactions] = useState(SEED_TRANSACTIONS);
  const [fines, setFines] = useState(SEED_FINES);
  const [reservations, setReservations] = useState(SEED_RESERVATIONS);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const USERS = {
    librarian: { username: "librarian", password: "lib123", role: "Librarian", name: "Dr. Saroja Kumar Rout" },
    admin: { username: "admin", password: "admin123", role: "Administrator", name: "Library Admin" },
    member: { username: "member", password: "mem123", role: "Member", name: "Arjun Sharma" },
  };

  const doLogin = () => {
    const u = USERS[loginForm.role];
    if (loginForm.username === u.username && loginForm.password === u.password) {
      setUser(u);
      setLoginErr("");
      // Set the first accessible page as default
      const defaults = { Librarian: "dashboard", Administrator: "dashboard", Member: "dashboard" };
      setPage(defaults[u.role] || "dashboard");
    } else setLoginErr("❌ Invalid credentials. Use the demo info below.");
  };

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  if (!user) return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, ${C.sidebar} 0%, #1e3a5f 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: "40px 44px", width: "100%", maxWidth: 440, boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>📚</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.text }}>VIT-AP Library</h1>
          <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 14 }}>Management System — SCOPE</p>
        </div>
        <Field label="Role">
          <select value={loginForm.role} onChange={e => setLoginForm(f => ({ ...f, role: e.target.value, username: USERS[e.target.value].username, password: USERS[e.target.value].password }))} style={{ ...s.input }}>
            <option value="librarian">Librarian</option>
            <option value="admin">Administrator</option>
            <option value="member">Member</option>
          </select>
        </Field>
        <Field label="Username">
          <input style={s.input} value={loginForm.username} onChange={e => setLoginForm(f => ({ ...f, username: e.target.value }))} />
        </Field>
        <Field label="Password">
          <input type="password" style={s.input} value={loginForm.password} onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && doLogin()} />
        </Field>
        {loginErr && <p style={{ color: C.danger, fontSize: 13, margin: "0 0 12px", fontWeight: 600 }}>{loginErr}</p>}
        <button onClick={doLogin} style={{ ...s.btn(), width: "100%", justifyContent: "center", padding: "12px", fontSize: 15 }}>Sign In →</button>
        <div style={{ marginTop: 20, background: "#f8fafc", borderRadius: 10, padding: "14px 16px" }}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 10 }}>DEMO CREDENTIALS</p>
          {[
            { role: "Librarian", un: "librarian", pw: "lib123", access: "Books · Fines · Reservations · Members · Dashboard", color: C.warning },
            { role: "Administrator", un: "admin", pw: "admin123", access: "Reports · Members · Dashboard", color: C.danger },
            { role: "Member", un: "member", pw: "mem123", access: "Circulation · Dashboard", color: C.info },
          ].map(u => (
            <div key={u.role} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <span style={{ background: u.color, color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 20, textTransform: "uppercase" }}>{u.role}</span>
                <span style={{ fontSize: 12, color: C.text, fontFamily: "monospace" }}>{u.un} / {u.pw}</span>
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>{u.access}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── ROLE-BASED ACCESS MAP ──────────────────────────────────────────────────
  // dashboard: all | books: Librarian | members: Librarian+Admin
  // circulation: Member | fines: Librarian | reservations: Librarian | reports: Administrator
  const ACCESS = {
    dashboard:    ["Librarian", "Administrator", "Member"],
    books:        ["Librarian"],
    members:      ["Librarian", "Administrator"],
    circulation:  ["Member"],
    fines:        ["Librarian"],
    reservations: ["Librarian"],
    reports:      ["Administrator"],
  };
  const canAccess = (pageId) => ACCESS[pageId]?.includes(user.role) ?? false;

  // ── SIDEBAR NAV ITEMS ──────────────────────────────────────────────────────
  const ALL_NAV = [
    { id: "dashboard",   icon: "🏠", label: "Dashboard" },
    { id: "books",       icon: "📖", label: "Books" },
    { id: "members",     icon: "👥", label: "Members" },
    { id: "circulation", icon: "🔄", label: "Circulation" },
    { id: "fines",       icon: "💰", label: "Fines" },
    { id: "reservations",icon: "🔖", label: "Reservations" },
    { id: "reports",     icon: "📊", label: "Reports" },
  ];
  const nav = ALL_NAV.filter(n => canAccess(n.id));

  const overdue = transactions.filter(t => t.status === "Overdue");
  const issued = transactions.filter(t => t.status === "Issued");
  const pendingFines = fines.filter(f => f.status === "Pending");
  const activeRes = reservations.filter(r => r.status === "Active");

  // ── DASHBOARD ─────────────────────────────────────────────────────────────
  const Dashboard = () => {
    const catData = Object.entries(books.reduce((acc, b) => { acc[b.category] = (acc[b.category] || 0) + b.copies; return acc; }, {})).map(([name, val]) => ({ name: name.split(" ")[0], val }));
    const weekData = [
      { day: "Mon", issued: 4, returned: 2 }, { day: "Tue", issued: 7, returned: 5 },
      { day: "Wed", issued: 3, returned: 6 }, { day: "Thu", issued: 5, returned: 3 },
      { day: "Fri", issued: 8, returned: 4 }, { day: "Sat", issued: 2, returned: 1 }, { day: "Sun", issued: 1, returned: 2 },
    ];
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
          <StatCard label="Total Books" value={books.reduce((a, b) => a + b.copies, 0)} color={C.primary} icon="📚" sub={`${books.length} unique titles`} />
          <StatCard label="Members" value={members.length} color={C.success} icon="👥" sub={`${members.filter(m => m.status === "Active").length} active`} />
          <StatCard label="Issued" value={issued.length} color={C.info} icon="📤" sub="Currently out" />
          <StatCard label="Overdue" value={overdue.length} color={C.danger} icon="⏰" sub="Need attention" />
          <StatCard label="Pending Fines" value={`₹${pendingFines.reduce((a, f) => a + f.amount, 0)}`} color={C.warning} icon="💰" sub={`${pendingFines.length} unpaid`} />
          <StatCard label="Reservations" value={activeRes.length} color="#8b5cf6" icon="🔖" sub="In queue" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <div style={s.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: C.text }}>📈 Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weekData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" /><XAxis dataKey="day" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="issued" fill={C.primary} radius={[4,4,0,0]} name="Issued" /><Bar dataKey="returned" fill={C.success} radius={[4,4,0,0]} name="Returned" /></BarChart>
            </ResponsiveContainer>
          </div>
          <div style={s.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: C.text }}>📚 Books by Category</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={catData} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" /><XAxis type="number" tick={{ fontSize: 12 }} /><YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} /><Tooltip /><Bar dataKey="val" fill={C.primary} radius={[0,4,4,0]} name="Copies" /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={s.card}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: C.text }}>🕐 Recent Transactions</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{["ID","Member","Book","Issue Date","Due Date","Status"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{transactions.slice(0, 5).map(t => (
              <tr key={t.id} style={{ background: t.status === "Overdue" ? "#fff5f5" : "#fff" }}>
                <td style={s.td}><code style={{ fontSize: 12 }}>{t.id}</code></td>
                <td style={s.td}>{t.memberName}</td>
                <td style={s.td}>{t.bookTitle}</td>
                <td style={s.td}>{t.issueDate}</td>
                <td style={s.td}>{t.dueDate}</td>
                <td style={s.td}><span style={s.badge(t.status)}>{t.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    );
  };

  // ── BOOKS PAGE ─────────────────────────────────────────────────────────────
  const BooksPage = () => {
    const [form, setForm] = useState({ title: "", author: "", isbn: "", category: "Computer Science", copies: 1, available: 1, publisher: "", year: new Date().getFullYear() });
    const filtered = books.filter(b => b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()) || b.isbn.includes(search) || b.category.toLowerCase().includes(search.toLowerCase()));
    const openAdd = () => { setForm({ title: "", author: "", isbn: "", category: "Computer Science", copies: 1, available: 1, publisher: "", year: new Date().getFullYear() }); setModal("addBook"); };
    const openEdit = (b) => { setForm({ ...b }); setModal("editBook"); };
    const save = () => {
      if (!form.title || !form.author || !form.isbn) return showToast("Fill required fields", "error");
      if (modal === "addBook") {
        setBooks(bs => [...bs, { ...form, id: Math.max(...bs.map(x => x.id)) + 1, copies: +form.copies, available: +form.available }]);
        showToast("Book added successfully!");
      } else {
        setBooks(bs => bs.map(b => b.id === form.id ? { ...form, copies: +form.copies, available: +form.available } : b));
        showToast("Book updated successfully!");
      }
      setModal(null);
    };
    const del = (id) => {
      const active = transactions.find(t => t.bookId === id && (t.status === "Issued" || t.status === "Overdue"));
      if (active) return showToast("Cannot delete — book is currently issued", "error");
      setBooks(bs => bs.filter(b => b.id !== id)); showToast("Book deleted");
    };
    const CATS = ["Computer Science", "Software Engineering", "Networking", "Database", "AI/ML", "Mathematics", "Physics", "Other"];
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.text }}>📖 Book Catalog</h2>
          <button onClick={openAdd} style={s.btn()}>+ Add Book</button>
        </div>
        <div style={s.card}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>{["Title","Author","ISBN","Category","Copies","Available","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{filtered.length === 0 ? <tr><td colSpan={7} style={{ ...s.td, textAlign: "center", color: C.muted, padding: 40 }}>No books found</td></tr> : filtered.map(b => (
                <tr key={b.id} style={{ "&:hover": { background: C.light } }}>
                  <td style={s.td}><div style={{ fontWeight: 600 }}>{b.title}</div><div style={{ fontSize: 12, color: C.muted }}>{b.publisher}, {b.year}</div></td>
                  <td style={s.td}>{b.author}</td>
                  <td style={s.td}><code style={{ fontSize: 12 }}>{b.isbn}</code></td>
                  <td style={s.td}><span style={{ background: "#e0e7ff", color: "#4338ca", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{b.category}</span></td>
                  <td style={s.td}>{b.copies}</td>
                  <td style={s.td}><span style={{ color: b.available > 0 ? C.success : C.danger, fontWeight: 700 }}>{b.available}</span></td>
                  <td style={s.td}>
                    <button onClick={() => openEdit(b)} style={{ ...s.btn("#f1f5f9", C.text), padding: "5px 12px", fontSize: 12, marginRight: 6 }}>✏️ Edit</button>
                    <button onClick={() => del(b.id)} style={{ ...s.btn("#fee2e2", C.danger), padding: "5px 12px", fontSize: 12 }}>🗑️</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
        {(modal === "addBook" || modal === "editBook") && (
          <Modal title={modal === "addBook" ? "Add New Book" : "Edit Book"} onClose={() => setModal(null)}>
            <Field label="Title" required><input style={s.input} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Book title" /></Field>
            <Field label="Author" required><input style={s.input} value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} placeholder="Author name" /></Field>
            <Field label="ISBN" required><input style={s.input} value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))} placeholder="978-..." /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Category"><select style={s.input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>{CATS.map(c => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Publisher"><input style={s.input} value={form.publisher} onChange={e => setForm(f => ({ ...f, publisher: e.target.value }))} /></Field>
              <Field label="Total Copies"><input type="number" min={1} style={s.input} value={form.copies} onChange={e => setForm(f => ({ ...f, copies: +e.target.value }))} /></Field>
              <Field label="Available"><input type="number" min={0} style={s.input} value={form.available} onChange={e => setForm(f => ({ ...f, available: +e.target.value }))} /></Field>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={() => setModal(null)} style={s.btn("#f1f5f9", C.text)}>Cancel</button>
              <button onClick={save} style={s.btn()}>Save Book</button>
            </div>
          </Modal>
        )}
      </div>
    );
  };

  // ── MEMBERS PAGE ───────────────────────────────────────────────────────────
  const MembersPage = () => {
    const blank = { name: "", email: "", phone: "", type: "Student", status: "Active" };
    const [form, setForm] = useState(blank);
    const filtered = members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.id.includes(search) || m.email.toLowerCase().includes(search.toLowerCase()));
    const openAdd = () => { setForm(blank); setModal("addMember"); };
    const openEdit = (m) => { setForm({ ...m }); setModal("editMember"); };
    const save = () => {
      if (!form.name || !form.email) return showToast("Fill required fields", "error");
      if (modal === "addMember") {
        const nextId = "MEM" + String(Math.max(...members.map(m => +m.id.slice(3))) + 1).padStart(3, "0");
        setMembers(ms => [...ms, { ...form, id: nextId, joinDate: fmt(today) }]);
        showToast("Member registered!");
      } else {
        setMembers(ms => ms.map(m => m.id === form.id ? form : m));
        showToast("Member updated!");
      }
      setModal(null);
    };
    const del = (id) => {
      const active = transactions.find(t => t.memberId === id && (t.status === "Issued" || t.status === "Overdue"));
      if (active) return showToast("Cannot delete — member has active loans", "error");
      setMembers(ms => ms.filter(m => m.id !== id)); showToast("Member removed");
    };
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.text }}>👥 Members</h2>
          <button onClick={openAdd} style={s.btn()}>+ Register Member</button>
        </div>
        <div style={s.card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{["ID","Name","Email","Phone","Type","Joined","Status","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{filtered.map(m => (
              <tr key={m.id}>
                <td style={s.td}><code style={{ fontSize: 12 }}>{m.id}</code></td>
                <td style={s.td}><div style={{ fontWeight: 600 }}>{m.name}</div></td>
                <td style={s.td}><span style={{ color: C.info, fontSize: 13 }}>{m.email}</span></td>
                <td style={s.td}>{m.phone}</td>
                <td style={s.td}><span style={{ background: m.type === "Faculty" ? "#fef3c7" : "#e0e7ff", color: m.type === "Faculty" ? "#92400e" : "#4338ca", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{m.type}</span></td>
                <td style={s.td}>{m.joinDate}</td>
                <td style={s.td}><span style={s.badge(m.status)}>{m.status}</span></td>
                <td style={s.td}>
                  <button onClick={() => openEdit(m)} style={{ ...s.btn("#f1f5f9", C.text), padding: "5px 12px", fontSize: 12, marginRight: 6 }}>✏️</button>
                  <button onClick={() => del(m.id)} style={{ ...s.btn("#fee2e2", C.danger), padding: "5px 12px", fontSize: 12 }}>🗑️</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {(modal === "addMember" || modal === "editMember") && (
          <Modal title={modal === "addMember" ? "Register Member" : "Edit Member"} onClose={() => setModal(null)}>
            <Field label="Full Name" required><input style={s.input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Email" required><input style={s.input} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Phone"><input style={s.input} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Field>
              <Field label="Type"><select style={s.input} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}><option>Student</option><option>Faculty</option><option>Staff</option></select></Field>
              <Field label="Status"><select style={s.input} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option>Active</option><option>Suspended</option></select></Field>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={() => setModal(null)} style={s.btn("#f1f5f9", C.text)}>Cancel</button>
              <button onClick={save} style={s.btn()}>Save</button>
            </div>
          </Modal>
        )}
      </div>
    );
  };

  // ── CIRCULATION PAGE ───────────────────────────────────────────────────────
  const CirculationPage = () => {
    const [tab, setTab] = useState("issue");
    const [issueForm, setIssueForm] = useState({ memberId: "", bookId: "", days: 14 });
    const [retForm, setRetForm] = useState({ txnId: "" });
    const [renewForm, setRenewForm] = useState({ txnId: "", days: 14 });

    const handleIssue = () => {
      const member = members.find(m => m.id === issueForm.memberId);
      const book = books.find(b => b.id === +issueForm.bookId);
      if (!member || !book) return showToast("Select valid member and book", "error");
      if (member.status === "Suspended") return showToast("Member is suspended", "error");
      if (book.available < 1) return showToast("No copies available", "error");
      const activeLoans = transactions.filter(t => t.memberId === issueForm.memberId && (t.status === "Issued" || t.status === "Overdue"));
      if (activeLoans.length >= 5) return showToast("Member has reached 5-book limit", "error");
      const memberFine = fines.find(f => f.memberId === issueForm.memberId && f.status === "Pending");
      if (memberFine) return showToast("Member has unpaid fines — clear first", "error");
      const txnId = "TXN" + uid();
      setTransactions(ts => [...ts, { id: txnId, memberId: member.id, memberName: member.name, bookId: book.id, bookTitle: book.title, issueDate: fmt(today), dueDate: fmt(addDays(today, issueForm.days)), status: "Issued", returnDate: null }]);
      setBooks(bs => bs.map(b => b.id === book.id ? { ...b, available: b.available - 1 } : b));
      showToast(`Book issued! Due: ${fmt(addDays(today, issueForm.days))}`);
      setIssueForm({ memberId: "", bookId: "", days: 14 });
    };

    const handleReturn = () => {
      const txn = transactions.find(t => t.id === retForm.txnId && (t.status === "Issued" || t.status === "Overdue"));
      if (!txn) return showToast("Transaction not found or already returned", "error");
      const overDays = Math.max(0, diffDays(today, new Date(txn.dueDate)));
      const fineAmt = overDays * 5;
      setTransactions(ts => ts.map(t => t.id === txn.id ? { ...t, status: "Returned", returnDate: fmt(today) } : t));
      setBooks(bs => bs.map(b => b.id === txn.bookId ? { ...b, available: b.available + 1 } : b));
      if (overDays > 0) {
        setFines(fs => [...fs, { id: "FINE" + uid(), txnId: txn.id, memberId: txn.memberId, memberName: txn.memberName, bookTitle: txn.bookTitle, overdueDays: overDays, amount: fineAmt, status: "Pending" }]);
        showToast(`Returned! Fine applied: ₹${fineAmt} (${overDays} days overdue)`, "warning");
      } else showToast("Book returned successfully!");
      setRetForm({ txnId: "" });
    };

    const handleRenew = () => {
      const txn = transactions.find(t => t.id === renewForm.txnId && (t.status === "Issued" || t.status === "Overdue"));
      if (!txn) return showToast("Transaction not found", "error");
      const res = reservations.find(r => r.bookId === txn.bookId && r.status === "Active");
      if (res) return showToast("Cannot renew — book has a reservation", "error");
      const newDue = fmt(addDays(new Date(txn.dueDate), renewForm.days));
      setTransactions(ts => ts.map(t => t.id === renewForm.txnId ? { ...t, dueDate: newDue, status: "Issued" } : t));
      showToast(`Renewed! New due date: ${newDue}`);
      setRenewForm({ txnId: "", days: 14 });
    };

    const activeLoans = transactions.filter(t => t.status === "Issued" || t.status === "Overdue");
    const avBooks = books.filter(b => b.available > 0);
    const tabStyle = (id) => ({ padding: "10px 20px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, background: tab === id ? C.primary : "transparent", color: tab === id ? "#fff" : C.muted, borderRadius: 8 });
    return (
      <div>
        <h2 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 800, color: C.text }}>🔄 Circulation</h2>
        <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#f1f5f9", borderRadius: 10, padding: 4, width: "fit-content" }}>
          {[["issue","📤 Issue Book"],["return","📥 Return Book"],["renew","🔃 Renew Book"]].map(([id,lbl]) =>
            <button key={id} onClick={() => setTab(id)} style={tabStyle(id)}>{lbl}</button>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 20 }}>
          <div style={s.card}>
            {tab === "issue" && <>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Issue a Book</h3>
              <Field label="Select Member" required>
                <select style={s.input} value={issueForm.memberId} onChange={e => setIssueForm(f => ({ ...f, memberId: e.target.value }))}>
                  <option value="">-- Choose Member --</option>
                  {members.filter(m => m.status === "Active").map(m => <option key={m.id} value={m.id}>{m.name} ({m.id})</option>)}
                </select>
              </Field>
              <Field label="Select Book" required>
                <select style={s.input} value={issueForm.bookId} onChange={e => setIssueForm(f => ({ ...f, bookId: e.target.value }))}>
                  <option value="">-- Choose Book --</option>
                  {avBooks.map(b => <option key={b.id} value={b.id}>{b.title} ({b.available} avail.)</option>)}
                </select>
              </Field>
              <Field label="Loan Period (days)">
                <select style={s.input} value={issueForm.days} onChange={e => setIssueForm(f => ({ ...f, days: +e.target.value }))}>
                  <option value={7}>7 days</option><option value={14}>14 days</option><option value={21}>21 days</option><option value={30}>30 days</option>
                </select>
              </Field>
              {issueForm.memberId && issueForm.bookId && (
                <div style={{ background: "#f0fdf4", borderRadius: 8, padding: "12px 14px", fontSize: 13, marginBottom: 12 }}>
                  <p style={{ margin: "0 0 4px" }}><strong>Due date:</strong> {fmt(addDays(today, issueForm.days))}</p>
                  <p style={{ margin: 0, color: C.muted }}>Fine rate: ₹5/day overdue</p>
                </div>
              )}
              <button onClick={handleIssue} style={{ ...s.btn(C.primary), width: "100%", justifyContent: "center" }}>📤 Issue Book</button>
            </>}
            {tab === "return" && <>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Return a Book</h3>
              <Field label="Transaction ID" required>
                <select style={s.input} value={retForm.txnId} onChange={e => setRetForm({ txnId: e.target.value })}>
                  <option value="">-- Select Transaction --</option>
                  {activeLoans.map(t => <option key={t.id} value={t.id}>{t.id} — {t.memberName} — {t.bookTitle}</option>)}
                </select>
              </Field>
              {retForm.txnId && (() => {
                const t = transactions.find(x => x.id === retForm.txnId);
                const od = Math.max(0, diffDays(today, new Date(t.dueDate)));
                return <div style={{ background: od > 0 ? "#fff5f5" : "#f0fdf4", borderRadius: 8, padding: "12px 14px", fontSize: 13, marginBottom: 12 }}>
                  <p style={{ margin: "0 0 4px" }}><strong>Due:</strong> {t.dueDate}</p>
                  <p style={{ margin: "0 0 4px" }}><strong>Overdue:</strong> {od} days</p>
                  <p style={{ margin: 0, fontWeight: 700, color: od > 0 ? C.danger : C.success }}>{od > 0 ? `Fine: ₹${od * 5}` : "No fine"}</p>
                </div>;
              })()}
              <button onClick={handleReturn} style={{ ...s.btn(C.success), width: "100%", justifyContent: "center" }}>📥 Return Book</button>
            </>}
            {tab === "renew" && <>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>Renew a Book</h3>
              <Field label="Transaction ID" required>
                <select style={s.input} value={renewForm.txnId} onChange={e => setRenewForm(f => ({ ...f, txnId: e.target.value }))}>
                  <option value="">-- Select Transaction --</option>
                  {activeLoans.map(t => <option key={t.id} value={t.id}>{t.id} — {t.memberName} — {t.bookTitle}</option>)}
                </select>
              </Field>
              <Field label="Extend by">
                <select style={s.input} value={renewForm.days} onChange={e => setRenewForm(f => ({ ...f, days: +e.target.value }))}>
                  <option value={7}>7 days</option><option value={14}>14 days</option><option value={21}>21 days</option>
                </select>
              </Field>
              {renewForm.txnId && (() => {
                const t = transactions.find(x => x.id === renewForm.txnId);
                return <div style={{ background: "#eff6ff", borderRadius: 8, padding: "12px 14px", fontSize: 13, marginBottom: 12 }}>
                  <p style={{ margin: "0 0 4px" }}><strong>Current due:</strong> {t.dueDate}</p>
                  <p style={{ margin: 0, fontWeight: 700, color: C.info }}><strong>New due:</strong> {fmt(addDays(new Date(t.dueDate), renewForm.days))}</p>
                </div>;
              })()}
              <button onClick={handleRenew} style={{ ...s.btn("#8b5cf6"), width: "100%", justifyContent: "center" }}>🔃 Renew</button>
            </>}
          </div>
          <div style={s.card}>
            <h3 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700 }}>Active Loans ({activeLoans.length})</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>{["TXN ID","Member","Book","Issue Date","Due Date","Status"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{activeLoans.map(t => (
                <tr key={t.id} style={{ background: t.status === "Overdue" ? "#fff5f5" : "" }}>
                  <td style={s.td}><code style={{ fontSize: 11 }}>{t.id}</code></td>
                  <td style={s.td}>{t.memberName}</td>
                  <td style={s.td}>{t.bookTitle}</td>
                  <td style={s.td}>{t.issueDate}</td>
                  <td style={s.td}>{t.dueDate}</td>
                  <td style={s.td}><span style={s.badge(t.status)}>{t.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ── FINES PAGE ─────────────────────────────────────────────────────────────
  const FinesPage = () => {
    const pay = (id) => {
      setFines(fs => fs.map(f => f.id === id ? { ...f, status: "Cleared" } : f));
      showToast("Fine payment recorded!");
    };
    const filtered = fines.filter(f => f.memberName.toLowerCase().includes(search.toLowerCase()) || f.memberId.includes(search));
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.text }}>💰 Fine Management</h2>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ ...s.card, padding: "8px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.danger }}>₹{fines.filter(f => f.status === "Pending").reduce((a, f) => a + f.amount, 0)}</div>
              <div style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>TOTAL PENDING</div>
            </div>
            <div style={{ ...s.card, padding: "8px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.success }}>₹{fines.filter(f => f.status === "Cleared").reduce((a, f) => a + f.amount, 0)}</div>
              <div style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>TOTAL COLLECTED</div>
            </div>
          </div>
        </div>
        <div style={s.card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{["Fine ID","Member","Book","Overdue Days","Amount","Status","Action"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{filtered.map(f => (
              <tr key={f.id} style={{ background: f.status === "Pending" ? "#fff9f0" : "" }}>
                <td style={s.td}><code style={{ fontSize: 11 }}>{f.id}</code></td>
                <td style={s.td}><div style={{ fontWeight: 600 }}>{f.memberName}</div><div style={{ fontSize: 11, color: C.muted }}>{f.memberId}</div></td>
                <td style={s.td}>{f.bookTitle}</td>
                <td style={s.td}><span style={{ fontWeight: 700, color: f.overdueDays > 0 ? C.danger : C.success }}>{f.overdueDays} days</span></td>
                <td style={s.td}><span style={{ fontWeight: 800, fontSize: 16, color: f.status === "Pending" ? C.danger : C.success }}>₹{f.amount}</span></td>
                <td style={s.td}><span style={s.badge(f.status)}>{f.status}</span></td>
                <td style={s.td}>{f.status === "Pending" ? <button onClick={() => pay(f.id)} style={{ ...s.btn(C.success), padding: "5px 14px", fontSize: 12 }}>✓ Mark Paid</button> : <span style={{ color: C.muted, fontSize: 12 }}>Cleared</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    );
  };

  // ── RESERVATIONS PAGE ──────────────────────────────────────────────────────
  const ReservationsPage = () => {
    const [resForm, setResForm] = useState({ memberId: "", bookId: "" });
    const cancel = (id) => { setReservations(rs => rs.map(r => r.id === id ? { ...r, status: "Cancelled" } : r)); showToast("Reservation cancelled"); };
    const addRes = () => {
      const member = members.find(m => m.id === resForm.memberId);
      const book = books.find(b => b.id === +resForm.bookId);
      if (!member || !book) return showToast("Select valid member and book", "error");
      const dup = reservations.find(r => r.memberId === resForm.memberId && r.bookId === +resForm.bookId && r.status === "Active");
      if (dup) return showToast("Member already has this reservation", "error");
      setReservations(rs => [...rs, { id: "RES" + uid(), memberId: member.id, memberName: member.name, bookId: book.id, bookTitle: book.title, reserveDate: fmt(today), status: "Active" }]);
      showToast("Reservation added!"); setModal(null);
    };
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.text }}>🔖 Reservations</h2>
          <button onClick={() => { setResForm({ memberId: "", bookId: "" }); setModal("addRes"); }} style={s.btn()}>+ New Reservation</button>
        </div>
        <div style={s.card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{["Res ID","Member","Book","Reserve Date","Status","Action"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{reservations.map(r => (
              <tr key={r.id} style={{ background: r.status === "Active" ? "#f0fdf4" : "" }}>
                <td style={s.td}><code style={{ fontSize: 11 }}>{r.id}</code></td>
                <td style={s.td}>{r.memberName}</td>
                <td style={s.td}>{r.bookTitle}</td>
                <td style={s.td}>{r.reserveDate}</td>
                <td style={s.td}><span style={s.badge(r.status === "Active" ? "Issued" : "Returned")}>{r.status}</span></td>
                <td style={s.td}>{r.status === "Active" ? <button onClick={() => cancel(r.id)} style={{ ...s.btn("#fee2e2", C.danger), padding: "5px 14px", fontSize: 12 }}>✕ Cancel</button> : "—"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {modal === "addRes" && (
          <Modal title="New Reservation" onClose={() => setModal(null)}>
            <Field label="Member"><select style={s.input} value={resForm.memberId} onChange={e => setResForm(f => ({ ...f, memberId: e.target.value }))}><option value="">-- Select --</option>{members.filter(m => m.status === "Active").map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></Field>
            <Field label="Book (unavailable books)"><select style={s.input} value={resForm.bookId} onChange={e => setResForm(f => ({ ...f, bookId: e.target.value }))}><option value="">-- Select --</option>{books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.available} avail.)</option>)}</select></Field>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 12 }}>
              <button onClick={() => setModal(null)} style={s.btn("#f1f5f9", C.text)}>Cancel</button>
              <button onClick={addRes} style={s.btn()}>Reserve</button>
            </div>
          </Modal>
        )}
      </div>
    );
  };

  // ── REPORTS PAGE ───────────────────────────────────────────────────────────
  const ReportsPage = () => {
    const catData = Object.entries(books.reduce((acc, b) => { acc[b.category] = (acc[b.category] || 0) + b.copies; return acc; }, {})).map(([name, copies]) => ({ name, copies }));
    const PCOLORS = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#3b82f6","#f97316"];
    const statusData = [
      { name: "Issued", value: issued.length },
      { name: "Overdue", value: overdue.length },
      { name: "Returned", value: transactions.filter(t => t.status === "Returned").length },
    ];
    return (
      <div>
        <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800, color: C.text }}>📊 Reports & Analytics</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
          {[["Total Books",books.reduce((a,b)=>a+b.copies,0)+"",C.primary,"📚"],["Members",members.length+"",C.success,"👥"],["Transactions",transactions.length+"",C.info,"🔄"],["Pending Fines","₹"+pendingFines.reduce((a,f)=>a+f.amount,0),C.danger,"💰"],["Available Books",books.reduce((a,b)=>a+b.available,0)+"",C.success,"✅"],["Reservations",activeRes.length+"","#8b5cf6","🔖"]].map(([l,v,c,i]) => <StatCard key={l} label={l} value={v} color={c} icon={i} />)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div style={s.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Books by Category</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart><Pie data={catData} cx="50%" cy="50%" outerRadius={90} dataKey="copies" label={({ name, percent }) => `${name.split(" ")[0]} ${Math.round(percent*100)}%`}>{catData.map((_, i) => <Cell key={i} fill={PCOLORS[i % PCOLORS.length]} />)}</Pie><Tooltip /></PieChart>
            </ResponsiveContainer>
          </div>
          <div style={s.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Transaction Status</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}><Cell fill={C.info} /><Cell fill={C.danger} /><Cell fill={C.muted} /></Pie><Tooltip /></PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={s.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Overdue Summary</h3>
            <span style={{ background: "#fee2e2", color: C.danger, padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{overdue.length} overdue</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{["Member","Book","Due Date","Days Overdue","Estimated Fine"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{overdue.map(t => {
              const od = Math.max(0, diffDays(today, new Date(t.dueDate)));
              return <tr key={t.id} style={{ background: "#fff5f5" }}>
                <td style={s.td}>{t.memberName}</td>
                <td style={s.td}>{t.bookTitle}</td>
                <td style={s.td}>{t.dueDate}</td>
                <td style={s.td}><span style={{ color: C.danger, fontWeight: 700 }}>{od} days</span></td>
                <td style={s.td}><span style={{ fontWeight: 800, color: C.danger }}>₹{od * 5}</span></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </div>
    );
  };

  const PAGES = { dashboard: <Dashboard />, books: <BooksPage />, members: <MembersPage />, circulation: <CirculationPage />, fines: <FinesPage />, reservations: <ReservationsPage />, reports: <ReportsPage /> };

  // ── MAIN LAYOUT ────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", background: C.bg, overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: C.sidebar, display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
        <div style={{ padding: "20px 20px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 22 }}>📚</span>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 14, lineHeight: 1.2 }}> Library Management</div>
              <div style={{ color: C.sidebarActive, fontSize: 11, fontWeight: 600 }}> LMS</div>
            </div>
          </div>
        </div>
        <div style={{ padding: "8px 0 12px", borderTop: "1px solid #1e293b", borderBottom: "1px solid #1e293b", marginBottom: 8 }}>
          <div style={{ padding: "6px 20px" }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{user.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span style={{ background: user.role === "Administrator" ? "#ef4444" : user.role === "Librarian" ? C.sidebarActive : "#3b82f6", color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.06em" }}>{user.role}</span>
            </div>
          </div>
        </div>
        {nav.map(item => <SidebarItem key={item.id} {...item} active={page === item.id} onClick={() => { setPage(item.id); setSearch(""); setModal(null); }} />)}
        <div style={{ margin: "8px 14px", borderTop: "1px solid #1e293b", paddingTop: 10 }}>
          <p style={{ color: "#475569", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6, padding: "0 6px" }}>Access Level</p>
          {[
            { id: "books", icon: "📖", label: "Books", roles: ["Librarian"] },
            { id: "members", icon: "👥", label: "Members", roles: ["Librarian", "Administrator"] },
            { id: "circulation", icon: "🔄", label: "Circulation", roles: ["Member"] },
            { id: "fines", icon: "💰", label: "Fines", roles: ["Librarian"] },
            { id: "reservations", icon: "🔖", label: "Reservations", roles: ["Librarian"] },
            { id: "reports", icon: "📊", label: "Reports", roles: ["Administrator"] },
          ].map(item => {
            const allowed = item.roles.includes(user.role);
            return (
              <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "3px 6px", borderRadius: 5 }}>
                <span style={{ fontSize: 11, color: allowed ? "#94a3b8" : "#334155" }}>{item.icon} {item.label}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: allowed ? C.sidebarActive : "#334155" }}>{allowed ? "✓" : "✗"}</span>
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={() => setUser(null)} style={{ margin: 16, background: "none", border: "1px solid #334155", borderRadius: 8, color: C.sidebarText, padding: "9px 12px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>↩ Sign Out</button>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ background: "#fff", borderBottom: `1px solid ${C.border}`, padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text, textTransform: "capitalize" }}>{page}</h2>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {["books","members","fines"].includes(page) && (
              <input style={{ ...s.input, width: 240 }} placeholder="🔍  Search..." value={search} onChange={e => setSearch(e.target.value)} />
            )}
            <div style={{ background: "#fef3c7", color: "#92400e", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>
              {overdue.length} Overdue
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {canAccess(page) ? PAGES[page] : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60%", gap: 16 }}>
              <div style={{ fontSize: 56 }}>🔒</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.text }}>Access Denied</h2>
              <p style={{ color: C.muted, fontSize: 15, textAlign: "center", maxWidth: 360 }}>
                Your role <strong style={{ color: C.primary }}>({user.role})</strong> does not have permission to view this page.
              </p>
              <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, padding: "12px 20px", fontSize: 13, color: "#92400e", maxWidth: 400, textAlign: "center" }}>
                <strong>Your accessible pages:</strong><br />{nav.map(n => n.label).join(" · ")}
              </div>
              <button onClick={() => setPage("dashboard")} style={s.btn()}>← Back to Dashboard</button>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} />}
    </div>
  );
}
