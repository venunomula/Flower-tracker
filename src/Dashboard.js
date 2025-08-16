import React, { useEffect, useMemo, useState, useRef } from "react";
import "./Dash.css";
import { auth, db } from "./firebase";
import {
  collection, addDoc, getDocs, deleteDoc, doc
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const FLOWERS = [
  { key: "moggalu",     label: "మొగ్గలు",        price: 15 },
  { key: "sanna",       label: "సన్న జాజులు",     price: 25 },
  { key: "tulasi",      label: "తులసి",           price: 20 },
  { key: "moggaluAaku", label: "మొగ్గలు ఆకుతో",   price: 20 },
  { key: "extra",       label: "ఎక్స్‌ట్రా (ఐచ్చికం)", price: 10 },
];

export default function Dashboard() {
  const [users, setUsers] = useState([]);            
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedFlowers, setSelectedFlowers] = useState(new Set()); 
  const [records, setRecords] = useState([]);        
  const tableWrapRef = useRef(null);
  const navigate = useNavigate();

  const defaultPrices = useMemo(() => {
    const m = {}; FLOWERS.forEach(f => m[f.key] = f.price); return m;
  }, []);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (!user) {
        navigate("/login");
      }
    });
    return unsubscribe;
  }, [navigate]);

  const loadUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const loadRecords = async (userId) => {
    const snap = await getDocs(collection(db, "users", userId, "records"));
    const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    rows.sort((a, b) => (b.ts || "").localeCompare(a.ts || ""));
    setRecords(rows);
  };

  useEffect(() => { loadUsers(); }, []);

  const addUser = async () => {
    const name = prompt("యూజర్ పేరు ఇవ్వండి:");
    if (!name) return;
    await addDoc(collection(db, "users"), { name });
    await loadUsers();
  };

  const chooseUser = async (u) => {
    setSelectedUser(u);
    setSelectedFlowers(new Set());
    await loadRecords(u.id);
  };

  const toggleFlower = (key) => {
    setSelectedFlowers(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const total = [...selectedFlowers].reduce(
    (sum, key) => sum + (defaultPrices[key] || 0), 0
  );

  const saveRecord = async () => {
    if (!selectedUser) return alert("మొదట యూజర్ ను ఎంచుకోండి");
    if (selectedFlowers.size === 0) return alert("కనీసం ఒక పువ్వు ఎంచుకోండి");

    const wasScrolledToBottom = tableWrapRef.current ? 
      Math.abs(tableWrapRef.current.scrollHeight - tableWrapRef.current.scrollTop - tableWrapRef.current.clientHeight) < 1 : 
      false;

    const now = new Date();
    const row = {
      userName: selectedUser.name,
      date: now.toLocaleString(),
      ts: now.toISOString(),
      moggalu:     selectedFlowers.has("moggalu")     ? defaultPrices.moggalu     : null,
      sanna:       selectedFlowers.has("sanna")       ? defaultPrices.sanna       : null,
      tulasi:      selectedFlowers.has("tulasi")      ? defaultPrices.tulasi      : null,
      moggaluAaku: selectedFlowers.has("moggaluAaku") ? defaultPrices.moggaluAaku : null,
      extra:       selectedFlowers.has("extra")       ? defaultPrices.extra       : null,
      total
    };

    await addDoc(collection(db, "users", selectedUser.id, "records"), row);
    await loadRecords(selectedUser.id);
    setSelectedFlowers(new Set());
    
    requestAnimationFrame(() => {
      if (tableWrapRef.current && wasScrolledToBottom) {
        tableWrapRef.current.scrollTop = tableWrapRef.current.scrollHeight;
      }
    });
  };

  const deleteRow = async (rowId) => {
    if (!selectedUser) return;
    await deleteDoc(doc(db, "users", selectedUser.id, "records", rowId));
    await loadRecords(selectedUser.id);
  };

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please check console for details.");
    }
  };

  const grandTotal = records.reduce((sum, r) => sum + (r.total || 0), 0);

  return (
    <div className="page">
      <h1>Welcome to FlowerTracker</h1>

      <div className="controls">
        <button className="primary" onClick={addUser}>+ యూజర్ జోడించు</button>
        <button className="danger" onClick={logout}>Logout</button>
      </div>

      <div className="userList">
        {users.map(u => (
          <button
            key={u.id}
            onClick={() => chooseUser(u)}
            className={selectedUser?.id === u.id ? "selected" : ""}
          >
            {u.name}
          </button>
        ))}
      </div>

      {selectedUser && (
        <>
          <h2>{selectedUser.name}</h2>
          <div className="flowers">
            {FLOWERS.map(f => (
              <button
                key={f.key}
                onClick={() => toggleFlower(f.key)}
                className={selectedFlowers.has(f.key) ? "selected" : ""}
                title="క్లిక్ చేసి ఎంచుకోండి/తొలగించండి"
              >
                {f.label} — ₹{f.price}
              </button>
            ))}
          </div>

          <div className="controls">
            <strong>మొత్తం: ₹{total}</strong>
            <button className="primary" onClick={saveRecord}>
              రికార్డు సేవ్ చేయి
            </button>
          </div>

          <div className="tableWrap" ref={tableWrapRef}>
            <table>
              <thead>
                <tr>
                  <th>యూజర్ పేరు</th>
                  <th>తేదీ</th>
                  <th>మొగ్గలు</th>
                  <th>సన్న జాజులు</th>
                  <th>తులసి</th>
                  <th>మొగ్గలు ఆకుతో</th>
                  <th>ఎక్స్‌ట్రా</th>
                  <th>మొత్తం</th>
                  <th>డిలీట్</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td>{r.userName}</td>
                    <td>{r.date}</td>
                    <td>{r.moggalu     != null ? `₹${r.moggalu}`     : "-"}</td>
                    <td>{r.sanna       != null ? `₹${r.sanna}`       : "-"}</td>
                    <td>{r.tulasi      != null ? `₹${r.tulasi}`      : "-"}</td>
                    <td>{r.moggaluAaku != null ? `₹${r.moggaluAaku}` : "-"}</td>
                    <td>{r.extra       != null ? `₹${r.extra}`       : "-"}</td>
                    <td>₹{r.total}</td>
                    <td>
                      <button onClick={() => deleteRow(r.id)}>❌</button>
                    </td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr><td colSpan="9">రికార్డులు లేవు</td></tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="7" style={{ textAlign: "right", fontWeight: "bold" }}>
                    మొత్తం సుమారు:
                  </td>
                  <td style={{ fontWeight: "bold" }}>
                    ₹{grandTotal}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}