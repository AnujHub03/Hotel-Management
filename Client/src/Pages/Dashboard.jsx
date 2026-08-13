import { useState, useEffect, useCallback } from "react";

// ======================== CONSTANTS ========================
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const SERVER_BASE = IS_LOCAL ? "http://localhost:3001" : "https://clone-hotel-management.onrender.com";
const API_URL = `${SERVER_BASE}/newapi`;

// ======================== HELPERS ========================
function time12(date = new Date()) {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function dateGB(dateObj = new Date()) {
  return dateObj.toLocaleDateString("en-GB");
}
function enc(str) {
  return encodeURIComponent(String(str || ""));
}
function calculateNights(checkInISO, checkOutISO) {
  if (!checkInISO || !checkOutISO) return 1;
  const start = new Date(checkInISO);
  const end = new Date(checkOutISO);
  return Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) || 1;
}
function getList(json) {
  if (Array.isArray(json)) return json;
  return json.items || json.data || json.rooms || json.bookings || json.customers || json.payments || json.attendance || json.staff || [];
}

// ======================== NORMALIZERS ========================
const normalizeRoom = (r) => ({
  floor: String(r.floor || "").toLowerCase(),
  number: String(r.roomNumber || ""),
  status: String(r.status || "available").toLowerCase(),
  price: Number(r.price || 0),
  type: r.type || "",
});
const normalizeBooking = (b) => ({
  bookingId: b.bookingId || "", customerName: b.customerName || "", mobile: b.mobile || "",
  roomNumbers: Array.isArray(b.roomNumbers) ? b.roomNumbers.map(String) : [],
  status: b.status || "", checkInDate: b.checkInDate || "", checkInTime: b.checkInTime || "",
  checkOutDate: b.checkOutDate || "", nights: Number(b.nights || 1),
  roomPricePerNight: Number(b.roomPricePerNight || 0), roomAmount: Number(b.roomAmount || 0),
  additionalAmount: Number(b.additionalAmount || 0), totalAmount: Number(b.totalAmount || 0),
  advance: Number(b.advance || 0), balance: Number(b.balance || 0),
  raw: b.raw || {}, foodOrders: Array.isArray(b.foodOrders) ? b.foodOrders : [],
});
const normalizeCustomer = (c) => ({
  customerId: c.customerId || "", name: c.name || "", mobile: c.mobile || "",
  address: c.address || "", totalBookings: Number(c.totalBookings || 0),
  documents: Array.isArray(c.documents) ? c.documents : [],
});
const normalizePayment = (p) => ({
  paymentId: p.paymentId || "", bookingId: p.bookingId || "", customerName: p.customerName || "",
  amount: Number(p.amount || 0), paymentMode: p.paymentMode || "", date: p.date || "", time: p.time || "",
});
const normalizeAttendance = (a) => ({
  attendanceId: a.attendanceId || "", staffId: a.staffId || "", staffName: a.staffName || "",
  date: a.date || "", time: a.time || "", status: a.status || "Present",
});

// ======================== MAIN COMPONENT ========================
export default function AdminPanel() {
  const [theme, setTheme] = useState("light");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rooms, setRooms] = useState({ first: [], second: [], third: [] });
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [filteredFoodItems, setFilteredFoodItems] = useState([]);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [bookingCounter, setBookingCounter] = useState(1);
  const [foodOrder, setFoodOrder] = useState({});
  const [userFoodCarts, setUserFoodCarts] = useState({});
  const [currentCartBookingId, setCurrentCartBookingId] = useState(null);
  const [inlineFoodQty, setInlineFoodQty] = useState({});
  const [currentAttendanceMonth, setCurrentAttendanceMonth] = useState(new Date());
  const [currentAttendanceView, setCurrentAttendanceView] = useState("calendar");
  const [searchInput, setSearchInput] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [foodSearch, setFoodSearch] = useState("");
  const [cartBookingSearch, setCartBookingSearch] = useState("");
  const [inlineFoodSearch, setInlineFoodSearch] = useState("");
  const [bookingForm, setBookingForm] = useState({
    cust1: "", mobile1: "", address: "", srNumber: "", numPersons: 1,
    checkInDate: "", checkInTime: "", checkOutDate: "", numNights: 1,
    roomAmount: "", additionalAmount: 0, paymentMode: "", advancePayment: "", note: "",
  });
  const [advForm, setAdvForm] = useState({
    customerName: "", mobileNumber: "", numPersons: 1, checkInDate: "",
    checkInTime: "", checkOutDate: "", totalAmount: "", advanceAmount: "", note: "",
  });
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({ staffId: "", name: "", mobile: "", position: "", salary: "", joinDate: "" });
  const [staffModalTitle, setStaffModalTitle] = useState("Add New Staff");
  const [editBookingModalOpen, setEditBookingModalOpen] = useState(false);
  const [editBookingForm, setEditBookingForm] = useState({
    bookingId: "", customerName: "", mobileNumber: "", checkInDate: "", checkOutDate: "",
    nights: 1, roomAmountPerNight: "", additionalAmount: 0, note: "",
  });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    bookingId: "", customerName: "", roomNumber: "", balance: 0, amount: "", paymentMode: "", note: "",
  });
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({ mode: "add", roomNumber: "", floor: "first", type: "", price: 0, status: "available" });
  const [roomModalTitle, setRoomModalTitle] = useState("Add Room");
  const [foodItemModalOpen, setFoodItemModalOpen] = useState(false);
  const [foodItemForm, setFoodItemForm] = useState({ id: "", name: "", price: "", category: "General" });
  const [foodModalTitle, setFoodModalTitle] = useState("Add Food Item");
  const [docModal, setDocModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // ==================== SESSION PROTECTION ====================
//   useEffect(() => {
//     (async () => {
//       const sessionId = localStorage.getItem("sessionId");
//       if (!sessionId) { window.location.href = "Dashboard.jsx"; return; }
//       try {
//         const res = await fetch(`${SERVER_BASE}/api/verify-session`, {
//           method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }),
//         });
//         const data = await res.json();
//         if (!data.valid) { localStorage.removeItem("sessionId"); window.location.href = "Dashboard.jsx"; }
//       } catch { localStorage.removeItem("sessionId"); window.location.href = "Dashboard.jsx"; }
//     })();
//   }, []);

  // ==================== THEME ====================
  useEffect(() => {
    const saved = localStorage.getItem("theme") || "light";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);
  const toggleTheme = () => {
    const t = theme === "light" ? "dark" : "light";
    setTheme(t); document.documentElement.setAttribute("data-theme", t); localStorage.setItem("theme", t);
  };

  // ==================== DATA LOADING ====================
  const loadFoodItems = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/food`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      const items = (data.items || []).map((x) => ({
        id: x.foodId, name: x.name, price: Number(x.price || 0),
        isAvailable: x.isAvailable !== false, category: x.category || "General",
      }));
      setFoodItems(items); setFilteredFoodItems(items);
    } catch { setFoodItems([]); setFilteredFoodItems([]); }
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [rJ, bJ, cJ, pJ, sJ, aJ] = await Promise.all([
        fetch(`${API_URL}/rooms`).then((r) => r.json()), fetch(`${API_URL}/bookings`).then((r) => r.json()),
        fetch(`${API_URL}/customers`).then((r) => r.json()), fetch(`${API_URL}/payments`).then((r) => r.json()),
        fetch(`${API_URL}/staff`).then((r) => r.json()), fetch(`${API_URL}/attendance`).then((r) => r.json()),
      ]);
      const roomList = getList(rJ).map(normalizeRoom);
      const newRooms = { first: roomList.filter((r) => r.floor === "first"), second: roomList.filter((r) => r.floor === "second"), third: roomList.filter((r) => r.floor === "third") };
      const newBookings = getList(bJ).map(normalizeBooking);
      const confirmed = newBookings.filter((b) => b.status === "Confirmed");
      [...newRooms.first, ...newRooms.second, ...newRooms.third].forEach((r) => (r.status = String(r.status || "available").toLowerCase()));
      confirmed.forEach((b) => { (b.roomNumbers || []).forEach((rn) => { const room = [...newRooms.first, ...newRooms.second, ...newRooms.third].find((r) => String(r.number) === String(rn)); if (room) room.status = "occupied"; }); });
      setRooms(newRooms); setBookings(newBookings);
      setCustomers(getList(cJ).map(normalizeCustomer)); setPayments(getList(pJ).map(normalizePayment));
      setStaff(sJ.items || sJ || []); setAttendance(getList(aJ).map(normalizeAttendance));
      const ids = newBookings.map((b) => parseInt(String(b.bookingId).replace("BK", ""), 10)).filter((n) => !isNaN(n));
      setBookingCounter(ids.length ? Math.max(...ids) + 1 : 1);
      const carts = {};
      await Promise.all(newBookings.filter((b) => String(b.status || "").toLowerCase() === "confirmed").map(async (b) => {
        try { const r = await fetch(`${API_URL}/bookings/${encodeURIComponent(b.bookingId)}/cart`); const j = await r.json(); if (r.ok && j.success) carts[b.bookingId] = j.cart || []; } catch {}
      }));
      setUserFoodCarts(carts); setLoading(false);
    } catch (err) { console.error(err); alert("⚠️ Server connection failed."); setLoading(false); }
  }, []);

  useEffect(() => { loadFoodItems(); loadAllData(); }, [loadFoodItems, loadAllData]);

  // ==================== NAVIGATION ====================
  const showSection = (id) => { setActiveSection(id); setMobileMenuOpen(false); };
  const logout = () => { localStorage.removeItem("sessionId"); window.location.href = "Dashboard.jsx"; };

  // ==================== ROOMS ====================
  const selectRoom = (room) => {
    setSelectedRooms((prev) => { const idx = prev.findIndex((r) => r.number === room.number); if (idx !== -1) return prev.filter((_, i) => i !== idx); return [...prev, room]; });
  };
  const isRoomSelected = (rn) => selectedRooms.some((r) => r.number === rn);
  const selectedRoomsText = selectedRooms.length > 0 ? selectedRooms.map((r) => `${r.number} (${r.type})`).join(", ") : "None";

  const openAddRoomModal = () => { setRoomModalTitle("Add Room"); setRoomForm({ mode: "add", roomNumber: "", floor: "first", type: "", price: 0, status: "available" }); setRoomModalOpen(true); };
  const openEditRoomModal = (rn) => {
    const r = [...rooms.first, ...rooms.second, ...rooms.third].find((x) => String(x.number) === String(rn));
    if (!r) return alert("Room not found");
    setRoomModalTitle("Edit Room"); setRoomForm({ mode: "edit", roomNumber: r.number, floor: r.floor || "first", type: r.type || "", price: Number(r.price || 0), status: String(r.status || "available").toLowerCase() }); setRoomModalOpen(true);
  };
  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = roomForm.mode === "add" ? `${API_URL}/rooms` : `${API_URL}/rooms/${encodeURIComponent(roomForm.roomNumber)}`;
      const res = await fetch(url, { method: roomForm.mode === "add" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roomNumber: roomForm.roomNumber, floor: roomForm.floor, type: roomForm.type, price: roomForm.price, status: roomForm.status }) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.error);
      alert(roomForm.mode === "add" ? "✅ Room added!" : "✅ Room updated!"); setRoomModalOpen(false); await loadAllData();
    } catch (err) { alert("❌ " + err.message); }
  };
  const deleteRoom = async (rn, status) => {
    if (String(status).toLowerCase() === "occupied") { alert("⚠️ Room is occupied."); return; }
    if (!confirm(`Delete room ${rn}?`)) return;
    try { const res = await fetch(`${API_URL}/rooms/${encodeURIComponent(rn)}`, { method: "DELETE" }); const d = await res.json(); if (!res.ok || !d.success) throw new Error(d.error); alert("✅ Room deleted!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); }
  };

  // ==================== BOOKINGS ====================
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRooms.length) { alert("Please select at least one room!"); return; }
    if (!bookingForm.checkOutDate) { alert("Please select check-out date"); return; }
    setSubmitting(true);
    const nights = parseInt(bookingForm.numNights || 1);
    const roomPricePerNight = parseInt(bookingForm.roomAmount || 0);
    const roomAmount = roomPricePerNight * nights;
    const additionalAmount = parseInt(bookingForm.additionalAmount || 0);
    const advancePayment = parseInt(bookingForm.advancePayment || 0);
    const totalAmount = roomAmount + additionalAmount;
    const balance = totalAmount - advancePayment;
    const customerId = "CUST" + String(customers.length + 1).padStart(4, "0");
    const bookingId = "BK" + String(bookingCounter).padStart(4, "0");
    try {
      await fetch(`${API_URL}/customers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerId, name: bookingForm.cust1, mobile: bookingForm.mobile1, address: bookingForm.address, totalBookings: 1, documents: [], raw: {} }) });
      const res = await fetch(`${API_URL}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, customerName: bookingForm.cust1, mobile: bookingForm.mobile1, roomNumbers: selectedRooms.map((r) => String(r.number)), checkInDate: bookingForm.checkInDate, checkInTime: bookingForm.checkInTime, checkOutDate: bookingForm.checkOutDate, nights, roomPricePerNight, roomAmount, additionalAmount, totalAmount, paymentMode: bookingForm.paymentMode, advance: advancePayment, balance, status: "Confirmed", raw: { address: bookingForm.address, numPersons: bookingForm.numPersons, srNumber: bookingForm.srNumber } }) });
      const result = await res.json(); if (!res.ok || !result.success) throw new Error(result.error);
      if (advancePayment > 0) { await fetch(`${API_URL}/payments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: "PAY" + Date.now(), bookingId, customerName: bookingForm.cust1, amount: advancePayment, paymentMode: bookingForm.paymentMode, date: new Date().toLocaleDateString("en-GB"), time: time12(), raw: { note: "Advance payment" } }) }); }
      const fileInputs = document.querySelectorAll("input[type='file'][data-doc]");
      const formData = new FormData(); formData.append("customerId", customerId); formData.append("bookingId", bookingId);
      let docCount = 0;
      fileInputs.forEach((input) => { if (input.files && input.files[0]) { const file = input.files[0]; const pi = input.getAttribute("data-person") || "1"; const side = input.getAttribute("data-side") || "front"; formData.append("documents", new File([file], `p${pi}_${side}_${file.name}`, { type: file.type })); docCount++; } });
      if (docCount > 0) await fetch(`${API_URL}/customerDocuments/upload`, { method: "POST", body: formData });
      alert(`✅ Booking created!\n\n📋 ID: ${bookingId}\n👤 ${bookingForm.cust1}\n🏠 ${selectedRooms.map((r) => r.number).join(", ")}\n🌙 ${nights} nights\n💰 ₹${totalAmount}\n✅ Advance: ₹${advancePayment}\n⚠️ Balance: ₹${balance}`);
      setBookingForm({ cust1: "", mobile1: "", address: "", srNumber: "", numPersons: 1, checkInDate: "", checkInTime: "", checkOutDate: "", numNights: 1, roomAmount: "", additionalAmount: 0, paymentMode: "", advancePayment: "", note: "" });
      setSelectedRooms([]); setBookingCounter((p) => p + 1); await loadAllData();
    } catch (err) { alert("❌ Failed: " + err.message); } finally { setSubmitting(false); }
  };

  const handleAdvanceBookingSubmit = async (e) => {
    e.preventDefault();
    const bookingId = "BK" + String(bookingCounter).padStart(4, "0");
    const customerId = "CUST" + String(customers.length + 1).padStart(4, "0");
    try {
      const res = await fetch(`${API_URL}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, customerName: advForm.customerName, mobile: advForm.mobileNumber, roomNumbers: [], status: "Advance Booking", checkInDate: advForm.checkInDate, checkInTime: advForm.checkInTime, checkOutDate: advForm.checkOutDate, nights: calculateNights(advForm.checkInDate, advForm.checkOutDate), roomPricePerNight: 0, roomAmount: 0, additionalAmount: 0, totalAmount: parseInt(advForm.totalAmount || 0), advance: parseInt(advForm.advanceAmount || 0), balance: parseInt(advForm.totalAmount || 0) - parseInt(advForm.advanceAmount || 0), raw: { numPersons: advForm.numPersons, note: advForm.note } }) });
      const result = await res.json(); if (!res.ok || !result.success) throw new Error(result.error);
      await fetch(`${API_URL}/customers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerId, name: advForm.customerName, mobile: advForm.mobileNumber, address: "", totalBookings: 1, documents: [], raw: {} }) });
      if (parseInt(advForm.advanceAmount || 0) > 0) { await fetch(`${API_URL}/payments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: "PAY" + Date.now(), bookingId, customerName: advForm.customerName, amount: advForm.advanceAmount, paymentMode: "cash", date: new Date().toLocaleDateString("en-GB"), time: time12(), raw: { note: "Advance booking payment" } }) }); }
      alert(`✅ Advance Booking created!\n📋 ID: ${bookingId}`);
      setAdvForm({ customerName: "", mobileNumber: "", numPersons: 1, checkInDate: "", checkInTime: "", checkOutDate: "", totalAmount: "", advanceAmount: "", note: "" });
      setBookingCounter((p) => p + 1); await loadAllData();
    } catch (err) { alert("❌ Failed: " + err.message); }
  };

  const openEditBookingModal = (bid) => {
    const b = bookings.find((x) => String(x.bookingId) === String(bid)); if (!b) return;
    setEditBookingForm({ bookingId: b.bookingId, customerName: b.customerName, mobileNumber: b.mobile, checkInDate: b.checkInDate, checkOutDate: b.checkOutDate, nights: b.nights, roomAmountPerNight: b.roomPricePerNight, additionalAmount: b.additionalAmount, note: b.raw?.Note || b.raw?.note || "" });
    setEditBookingModalOpen(true);
  };
  const handleEditBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      const nights = parseInt(editBookingForm.nights || 1); const rp = parseInt(editBookingForm.roomAmountPerNight || 0);
      const roomAmount = rp * nights; const add = parseInt(editBookingForm.additionalAmount || 0);
      const total = roomAmount + add;
      const paid = payments.filter((p) => String(p.bookingId) === String(editBookingForm.bookingId)).reduce((s, p) => s + Number(p.amount || 0), 0);
      const res = await fetch(`${API_URL}/bookings/${encodeURIComponent(editBookingForm.bookingId)}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerName: editBookingForm.customerName, mobile: editBookingForm.mobileNumber, checkInDate: editBookingForm.checkInDate, checkOutDate: editBookingForm.checkOutDate, nights, roomPricePerNight: rp, roomAmount, additionalAmount: add, totalAmount: total, balance: total - paid, raw: { Note: editBookingForm.note } }) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.error);
      alert("✅ Booking updated!"); setEditBookingModalOpen(false); await loadAllData();
    } catch (err) { alert("❌ " + err.message); }
  };
  const deleteBooking = async (bid) => { if (!confirm(`Delete booking ${bid}?`)) return; try { const r = await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Deleted!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };
  const checkoutBooking = async (bid) => { if (!confirm(`Checkout ${bid}?`)) return; try { const r = await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}/checkout`, { method: "PUT" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Checked out!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };

  // ==================== PAYMENTS ====================
  const openPaymentModal = (bid) => {
    const b = bookings.find((x) => String(x.bookingId) === String(bid)); if (!b) return;
    const paid = payments.filter((p) => String(p.bookingId) === String(bid)).reduce((s, p) => s + Number(p.amount || 0), 0);
    setPaymentForm({ bookingId: b.bookingId, customerName: b.customerName, roomNumber: (b.roomNumbers || []).join(", ") || "TBD", balance: Number(b.totalAmount || 0) - paid, amount: "", paymentMode: "", note: "" });
    setPaymentModalOpen(true);
  };
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/payments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: "PAY" + Date.now(), bookingId: paymentForm.bookingId, customerName: paymentForm.customerName, amount: parseInt(paymentForm.amount), paymentMode: paymentForm.paymentMode, date: new Date().toLocaleDateString("en-GB"), time: time12(), raw: { note: paymentForm.note } }) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.error);
      alert("✅ Payment recorded!"); setPaymentModalOpen(false); await loadAllData();
    } catch (err) { alert("❌ " + err.message); }
  };
  const deletePayment = async (pid) => { if (!confirm(`Delete payment ${pid}?`)) return; try { const r = await fetch(`${API_URL}/payments/${encodeURIComponent(pid)}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Deleted!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };

  // ==================== STAFF ====================
  const openAddStaffModal = () => { setStaffModalTitle("Add New Staff"); setStaffForm({ staffId: "", name: "", mobile: "", position: "", salary: "", joinDate: "" }); setStaffModalOpen(true); };
  const openEditStaffModal = (s) => { setStaffModalTitle("Edit Staff"); setStaffForm({ staffId: s.staffId || s.id, name: s.name, mobile: s.mobile, position: s.position, salary: s.salary, joinDate: s.joinDate }); setStaffModalOpen(true); };
  const handleStaffSubmit = async (e) => {
    e.preventDefault(); const isEdit = !!staffForm.staffId;
    try {
      const url = isEdit ? `${API_URL}/staff/${encodeURIComponent(staffForm.staffId)}` : `${API_URL}/staff`;
      const payload = { name: staffForm.name, mobile: staffForm.mobile, position: staffForm.position, salary: Number(staffForm.salary), joinDate: staffForm.joinDate };
      if (isEdit) payload.staffId = staffForm.staffId;
      const res = await fetch(url, { method: isEdit ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.error);
      alert(isEdit ? "✅ Updated!" : "✅ Added!"); setStaffModalOpen(false); await loadAllData();
    } catch (err) { alert("❌ " + err.message); }
  };
  const deleteStaff = async (sid) => { if (!confirm(`Delete staff ${sid}?`)) return; try { const r = await fetch(`${API_URL}/staff/${encodeURIComponent(sid)}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Deleted!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };
  const markAttendance = async (sid) => { try { const r = await fetch(`${API_URL}/attendance`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ staffId: sid, date: new Date().toLocaleDateString("en-GB"), time: time12(), status: "Present" }) }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Marked!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };

  // ==================== CUSTOMERS ====================
  const deleteCustomer = async (cid) => { if (!confirm(`Delete customer ${cid}?`)) return; try { const r = await fetch(`${API_URL}/customers/${encodeURIComponent(cid)}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Deleted!"); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };
  const viewCustomerDocuments = (cid) => { const c = customers.find((x) => String(x.customerId) === String(cid)); if (!c) return alert("❌ Not found"); const docs = Array.isArray(c.documents) ? c.documents : []; if (!docs.length) return alert("📄 No documents"); setDocModal({ customer: c, docs }); };

  // ==================== FOOD ====================
  useEffect(() => {
    const term = foodSearch.toLowerCase().trim();
    setFilteredFoodItems(!term ? [...foodItems] : foodItems.filter((item) => item.name.toLowerCase().includes(term)));
  }, [foodSearch, foodItems]);
  const updateFoodQty = (id, change) => { setFoodOrder((prev) => { const n = Math.max(0, (prev[id] || 0) + change); return { ...prev, [id]: n }; }); };
  const foodTotal = Object.entries(foodOrder).reduce((t, [id, qty]) => { const item = foodItems.find((i) => String(i.id) === String(id)); return t + (item ? Number(item.price || 0) * qty : 0); }, 0);
  const createFoodOrder = async () => {
    const items = Object.entries(foodOrder).filter(([, q]) => q > 0).map(([id, qty]) => { const item = foodItems.find((i) => String(i.id) === String(id)); return { foodId: id, name: item?.name || "", price: Number(item?.price || 0), quantity: qty, total: Number(item?.price || 0) * qty }; });
    if (!items.length) return alert("No items selected!");
    const total = items.reduce((s, i) => s + i.total, 0);
    const bid = "BK" + String(bookingCounter).padStart(4, "0");
    try {
      await fetch(`${API_URL}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: bid, customerName: "Walk-in Customer", mobile: "-", roomNumbers: [], status: "Walk-in Food", checkInDate: new Date().toISOString().split("T")[0], checkInTime: "", checkOutDate: new Date().toISOString().split("T")[0], nights: 0, roomPricePerNight: 0, roomAmount: 0, additionalAmount: 0, totalAmount: total, advance: 0, balance: total, raw: { walkInFood: true } }) });
      await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}/add-food`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ foodItems: items, foodTotal: total }) });
      alert(`✅ Walk-in food order! Total: ₹${total}`); setFoodOrder({}); setBookingCounter((p) => p + 1); await loadAllData();
    } catch (err) { alert("❌ " + err.message); }
  };
  const openAddFoodItemModal = () => { setFoodModalTitle("Add Food Item"); setFoodItemForm({ id: "", name: "", price: "", category: "General" }); setFoodItemModalOpen(true); };
  const editFoodItemHandler = (fid) => { const item = foodItems.find((i) => i.id === fid); if (!item) return; setFoodModalTitle("Edit Food Item"); setFoodItemForm({ id: item.id, name: item.name, price: item.price, category: item.category || "General" }); setFoodItemModalOpen(true); };
  const handleFoodItemSubmit = async (e) => {
    e.preventDefault(); const isEdit = !!foodItemForm.id;
    try {
      const url = isEdit ? `${API_URL}/food/${encodeURIComponent(foodItemForm.id)}` : `${API_URL}/food`;
      const payload = { name: foodItemForm.name, price: Number(foodItemForm.price), category: foodItemForm.category };
      if (isEdit) payload.foodId = foodItemForm.id;
      const res = await fetch(url, { method: isEdit ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data.error);
      alert(isEdit ? "✅ Updated!" : "✅ Added!"); setFoodItemModalOpen(false); await loadFoodItems();
    } catch (err) { alert("❌ " + err.message); }
  };
  const deleteFoodItem = async (fid) => { if (!confirm("Delete this food item?")) return; try { const r = await fetch(`${API_URL}/food/${encodeURIComponent(fid)}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert("✅ Deleted!"); await loadFoodItems(); } catch (err) { alert("❌ " + err.message); } };

  // ==================== USER FOOD CART ====================
  const saveCartToDB = async (bid, cart) => { try { await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}/cart`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart }) }); } catch {} };
  const changeCartQty = (bid, idx, change) => {
    setUserFoodCarts((prev) => {
      const cart = [...(prev[bid] || [])]; if (!cart[idx]) return prev;
      cart[idx] = { ...cart[idx], quantity: Math.max(0, Number(cart[idx].quantity || 0) + change) };
      if (cart[idx].quantity <= 0) { cart.splice(idx, 1); } else { cart[idx].total = Number(cart[idx].price || 0) * Number(cart[idx].quantity || 0); }
      const nc = { ...prev, [bid]: cart }; saveCartToDB(bid, cart); return nc;
    });
  };
  const clearUserCart = async (bid) => { if (!confirm("Empty this cart?")) return; setUserFoodCarts((prev) => ({ ...prev, [bid]: [] })); await saveCartToDB(bid, []); try { const r = await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}/add-food`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ foodItems: [], foodTotal: 0 }) }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); await loadAllData(); } catch (err) { alert("❌ " + err.message); } };
  const openInlineFood = (bid) => { setCurrentCartBookingId(bid); const ec = Array.isArray(userFoodCarts[bid]) ? userFoodCarts[bid] : []; const qm = {}; ec.forEach((ci) => { const item = foodItems.find((f) => f.name === ci.name && Number(f.price) === Number(ci.price)); if (item) qm[item.id] = Number(ci.quantity || 0); }); setInlineFoodQty(qm); setInlineFoodSearch(""); };
  const updateInlineFoodQty = (fid, change) => { setInlineFoodQty((prev) => ({ ...prev, [fid]: Math.max(0, Number(prev[fid] || 0) + change) })); };
  const closeInlineFood = () => {
    const bid = currentCartBookingId; if (!bid) { setCurrentCartBookingId(null); return; }
    const cart = []; Object.entries(inlineFoodQty).forEach(([fid, qty]) => { if (qty <= 0) return; const item = foodItems.find((f) => String(f.id) === String(fid)); if (!item) return; const price = Number(item.price || 0); cart.push({ foodId: String(item.id), name: item.name, price, quantity: qty, total: price * qty }); });
    setUserFoodCarts((prev) => ({ ...prev, [bid]: cart })); setCurrentCartBookingId(null); saveCartToDB(bid, cart);
  };
  const confirmUserCart = async (bid) => {
    const cart = userFoodCarts[bid] || []; if (!cart.length) return alert("Cart is empty!");
    await saveCartToDB(bid, cart); const ft = cart.reduce((s, i) => s + Number(i.total || 0), 0);
    try { const r = await fetch(`${API_URL}/bookings/${encodeURIComponent(bid)}/add-food`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ foodItems: cart, foodTotal: ft }) }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error); alert(`✅ Food saved! Total: ₹${ft}`); await loadAllData(); } catch (err) { alert("❌ " + err.message); }
  };

  // ==================== ATTENDANCE ====================
  const previousAttendanceMonth = () => { setCurrentAttendanceMonth((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1)); };
  const nextAttendanceMonth = () => { setCurrentAttendanceMonth((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1)); };
  const getAttStatus = (sid, dateStr) => attendance.find((a) => String(a.staffId) === String(sid) && String(a.date) === String(dateStr));
  const getAttReport = () => {
    const year = currentAttendanceMonth.getFullYear(); const month = currentAttendanceMonth.getMonth(); const days = new Date(year, month + 1, 0).getDate();
    return staff.map((s) => { let present = 0, absent = 0, total = 0; for (let d = 1; d <= days; d++) { const ds = `${String(d).padStart(2, "0")}/${String(month + 1).padStart(2, "0")}/${year}`; const rec = getAttStatus(s.staffId || s.id, ds); if (rec) { total++; if (rec.status === "Present") present++; else absent++; } } return { name: s.name, position: s.position, present, absent, total, percentage: total > 0 ? Math.round((present / total) * 100) : 0 }; });
  };

  // ==================== SHARE ====================
  const openShareMenu = (title, text) => {
    const msg = `${title}\n\n${text}`.trim(); const wa = `https://wa.me/?text=${enc(msg)}`; const gmail = `https://mail.google.com/mail/?view=cm&fs=1&su=${enc(title)}&body=${enc(text)}`; const mailto = `mailto:?subject=${enc(title)}&body=${enc(text)}`;
    const choice = prompt("Share via:\n1 = WhatsApp\n2 = Gmail\n3 = Email App\n4 = Copy\n\nEnter 1/2/3/4");
    if (choice === "1") window.open(wa, "_blank"); else if (choice === "2") window.open(gmail, "_blank"); else if (choice === "3") window.open(mailto, "_blank"); else if (choice === "4") { navigator.clipboard?.writeText(msg); alert("✅ Copied!"); }
  };
  const shareBooking = (bid) => { const b = bookings.find((x) => String(x.bookingId) === String(bid)); if (!b) return; const paid = payments.filter((p) => String(p.bookingId) === String(bid)).reduce((s, p) => s + Number(p.amount || 0), 0); openShareMenu(`Booking ${b.bookingId}`, `Hotel: SHREE SHYAM RESORT\nID: ${b.bookingId}\nCustomer: ${b.customerName} (${b.mobile})\nRooms: ${(b.roomNumbers || []).join(", ") || "TBD"}\nCheck-in: ${b.checkInDate}\nCheck-out: ${b.checkOutDate}\nStatus: ${b.status}\nNights: ${b.nights}\nTotal: ₹${b.totalAmount}\nPaid: ₹${paid}\nBalance: ₹${b.totalAmount - paid}`); };
  const shareCustomer = (cid) => { const c = customers.find((x) => String(x.customerId) === String(cid)); if (!c) return; openShareMenu(`Customer ${c.customerId}`, `Hotel: SHREE SHYAM RESORT\nID: ${c.customerId}\nName: ${c.name}\nMobile: ${c.mobile}\nAddress: ${c.address || "-"}\nBookings: ${c.totalBookings}`); };
  const sharePayment = (pid) => { const p = payments.find((x) => String(x.paymentId) === String(pid)); if (!p) return; openShareMenu(`Payment ${p.paymentId}`, `Hotel: Shree shyam resort\nID: ${p.paymentId}\nBooking: ${p.bookingId}\nCustomer: ${p.customerName}\nAmount: ₹${p.amount}\nMode: ${p.paymentMode}\nDate: ${p.date}`); };

  // ==================== DOWNLOADS ====================
  const downloadExcel = async (type) => {
    try {
      const XLSX = window.XLSX; if (!XLSX) { alert("❌ XLSX library not loaded."); return; }
      let data = [];
      if (type === "staff") data = staff.map((s) => ({ "Staff ID": s.staffId || s.id, Name: s.name, Mobile: s.mobile, Position: s.position, Salary: s.salary, "Join Date": s.joinDate }));
      else if (type === "customers") data = customers.map((c) => ({ "Customer ID": c.customerId, Name: c.name, Mobile: c.mobile, Address: c.address, "Total Bookings": c.totalBookings }));
      else if (type === "foods") data = foodItems.map((f) => ({ "Food ID": f.id, Name: f.name, Price: f.price, Category: f.category, Available: f.isAvailable ? "Yes" : "No" }));
      else if (type === "bookings") data = bookings.map((b) => ({ "Booking ID": b.bookingId, Customer: b.customerName, Mobile: b.mobile, Rooms: (b.roomNumbers || []).join(", "), "Check-in": b.checkInDate, "Check-out": b.checkOutDate, Nights: b.nights, "Total": b.totalAmount, Advance: b.advance, Balance: b.balance, Status: b.status }));
      else if (type === "payments") data = payments.map((p) => ({ "Payment ID": p.paymentId, "Booking ID": p.bookingId, Customer: p.customerName, Amount: p.amount, Mode: p.paymentMode, Date: p.date, Time: p.time }));
      else if (type === "attendance") data = attendance.map((a) => ({ "Attendance ID": a.attendanceId, "Staff ID": a.staffId, "Staff Name": a.staffName, Date: a.date, Time: a.time, Status: a.status }));
      const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, type); XLSX.writeFile(wb, `${type}_${new Date().toISOString().split("T")[0]}.xlsx`);
    } catch (err) { alert("❌ Download failed: " + err.message); }
  };

  // ==================== COMPUTED ====================
  const allRoomsList = [...rooms.first, ...rooms.second, ...rooms.third];
  const totalRoomsCount = allRoomsList.length;
  const availableCount = allRoomsList.filter((r) => r.status === "available").length;
  const revenueToday = payments.filter((p) => p.date === new Date().toLocaleDateString("en-GB")).reduce((s, p) => s + Number(p.amount || 0), 0);
  const pendingAmount = bookings.reduce((s, b) => s + Number(b.balance || 0), 0);
  const filteredBookings = bookings.filter((b) => { if (!searchInput) return true; const q = searchInput.toLowerCase(); return String(b.bookingId).toLowerCase().includes(q) || String(b.customerName).toLowerCase().includes(q) || String(b.mobile).toLowerCase().includes(q) || (b.roomNumbers || []).some((r) => String(r).toLowerCase().includes(q)); });
  const filteredCustomers = customers.filter((c) => { if (!customerSearch) return true; const q = customerSearch.toLowerCase(); return String(c.name).toLowerCase().includes(q) || String(c.mobile).toLowerCase().includes(q); });
  const filteredPayments = payments.filter((p) => { if (!paymentSearch) return true; const q = paymentSearch.toLowerCase(); return String(p.paymentId).toLowerCase().includes(q) || String(p.bookingId).toLowerCase().includes(q) || String(p.customerName).toLowerCase().includes(q); });
  const filteredCartBookings = bookings.filter((b) => { if (String(b.status || "").trim().toLowerCase() !== "confirmed") return false; if (!cartBookingSearch) return true; const q = cartBookingSearch.toLowerCase(); return String(b.bookingId).toLowerCase().includes(q) || String(b.customerName).toLowerCase().includes(q); });
  const inlineFoodList = foodItems.filter((f) => f.isAvailable !== false).filter((f) => !inlineFoodSearch || String(f.name || "").toLowerCase().includes(inlineFoodSearch.toLowerCase()));
  const recentBookings = [...bookings].sort((a, b) => b.bookingId.localeCompare(a.bookingId)).slice(0, 5);
  const logoSrc = "images/ART_page-0001 copy.jpg";
  const logoFallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Ccircle cx='100' cy='100' r='95' fill='%23FFD700'/%3E%3Ctext x='100' y='120' font-size='100' text-anchor='middle' fill='%23C41E3A'%3E🏨%3C/text%3E%3C/svg%3E";

  // ==================== LOADING ====================
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-base-200"><span className="loading loading-spinner loading-lg text-primary"></span></div>;

  // ==================== BADGE HELPER ====================
  const statusBadge = (status) => {
    const s = String(status || "");
    if (s === "Confirmed") return <span className="badge badge-success badge-sm font-semibold">{s}</span>;
    if (s === "Checked Out" || s === "Walk-in Food") return <span className="badge badge-info badge-sm font-semibold">{s}</span>;
    if (s === "Advance Booking") return <span className="badge badge-warning badge-sm font-semibold">{s}</span>;
    return <span className="badge badge-error badge-sm font-semibold">{s}</span>;
  };

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-[#f5f5f5] dark:bg-base-300">
      {/* Mobile Menu Toggle */}
      <button className="fixed top-5 left-5 z-[999] bg-white dark:bg-base-100 border border-base-300 p-2.5 rounded-lg text-2xl shadow-md md:hidden transition-transform active:scale-95" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>☰</button>

      <div className="flex min-h-screen">
        {/* ===== SIDEBAR ===== */}
        <aside className={`fixed top-0 left-0 h-screen w-[250px] bg-[#03193d] dark:bg-base-100 text-white overflow-y-auto z-[1000] transition-transform duration-300 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
          <div className="text-center py-5 px-5 border-b border-[#34495e]">
            <img src={logoSrc} alt="Logo" className="w-20 h-20 rounded-full mx-auto mb-3.5 object-contain max-md:w-[60px] max-md:h-[60px] max-md:mb-2.5" onError={(e) => (e.target.src = logoFallback)} />
            <div className="text-xl font-bold max-md:text-lg">Shree shyam resort</div>
            <div className="text-xs text-[#bbb] mt-1 max-md:text-[11px]">Hotel &amp; Lodging</div>
          </div>
          <div className="mt-7">
            {[
              { id: "dashboard", icon: "📊", label: "Dashboard" }, { id: "booking", icon: "📝", label: "New Booking" },
              { id: "advanceBooking", icon: "📋", label: "Advance Booking" }, { id: "roomStatus", icon: "🏷️", label: "Room Status" },
              { id: "bookings", icon: "📅", label: "All Bookings" }, { id: "customers", icon: "👥", label: "Customers" },
              { id: "userFoodCart", icon: "🛒", label: "Users Food Cart" }, { id: "foodManager", icon: "⚙️", label: "Food Menu Manager" },
              { id: "payments", icon: "💳", label: "Payments" }, { id: "downloads", icon: "⬇️", label: "Downloads" },
              { id: "staff", icon: "👨‍💼", label: "Staff Management" }, { id: "attendanceCalendar", icon: "📅", label: "Attendance Calendar" },
            ].map((item) => (
              <div key={item.id} className={`px-5 py-3.5 cursor-pointer flex items-center text-base-content gap-2.5 transition-colors duration-300 ${activeSection === item.id ? "bg-[#3498db] border-l-4 border-white" : "hover:bg-[#34495e] dark:hover:bg-base-200"}`} onClick={() => showSection(item.id)}>
                {item.icon} {item.label}
              </div>
            ))}
            <div className="px-5 py-3.5 cursor-pointer flex items-center gap-2.5 bg-[#e74c3c] mt-7 hover:bg-[#c0392b] transition-colors" onClick={logout}>🚪 Logout</div>
          </div>
        </aside>

        {/* ===== MAIN CONTENT ===== */}
        <main className="flex-1 md:ml-[250px] p-5 md:p-7 pt-20 md:pt-7 transition-all duration-300 max-md:p-[15px] max-md:pt-[80px]">
          {/* Header */}
          <div className="bg-white dark:bg-base-100 p-5 md:p-7 rounded-xl shadow-sm flex justify-between items-center flex-wrap gap-3.5 mb-7 max-md:p-4 max-md:flex-col max-md:items-start">
            <div className="flex items-center gap-3.5">
              <img src={logoSrc} alt="Logo" className="w-12 h-12 rounded-full max-md:w-[35px] max-md:h-[35px]" onError={(e) => (e.target.src = logoFallback)} />
              <h1 className="text-[28px] font-bold text-[#2c3e50] dark:text-base-content max-md:text-lg">SHREE SHYAM RESORT</h1>
            </div>
            <div className="flex items-center gap-3.5 w-full md:w-auto justify-between md:justify-end">
              <button className="w-10 h-10 rounded-full bg-[#3498db] border-none text-white text-xl flex items-center justify-center hover:bg-[#2980b9] transition-all" onClick={toggleTheme} title="Toggle Theme">{theme === "light" ? "🌙" : "☀️"}</button>
              <span className="text-sm">Admin User</span>
              <div className="w-10 h-10 rounded-full bg-[#3498db] flex items-center justify-center text-white font-bold">A</div>
            </div>
          </div>

          {/* ==================== USERS FOOD CART ==================== */}
          {activeSection === "userFoodCart" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm mb-5 max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300 max-md:flex-col max-md:items-start">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content max-md:text-lg">🛒 Users Food Cart</h2>
                <input type="text" placeholder="🔍 Search booking id / customer name..." className="input input-bordered w-[300px] max-w-full" value={cartBookingSearch} onChange={(e) => setCartBookingSearch(e.target.value)} />
              </div>
              {currentCartBookingId && (
                <div className="my-4 p-4 border-2 border-[#3498db] rounded-xl bg-[#f0f8ff] dark:bg-base-200">
                  <div className="flex justify-between items-center gap-3 flex-wrap">
                    <div><h3 className="font-bold m-0">🍽️ Add Food to Booking: <span>{currentCartBookingId}</span></h3><small className="text-[#7f8c8d]">Use + / − to set quantity. Then click Close.</small></div>
                    <button className="btn btn-error btn-sm" onClick={closeInlineFood}>✖ Close</button>
                  </div>
                  <div className="mt-3"><input type="text" placeholder="🔍 Search food..." className="input input-bordered w-[260px] max-w-full" value={inlineFoodSearch} onChange={(e) => setInlineFoodSearch(e.target.value)} /></div>
                  <div className="mt-3 space-y-2">
                    {inlineFoodList.length === 0 ? <div className="text-[#7f8c8d] p-2.5">No food items found</div> : inlineFoodList.map((f) => (
                      <div key={f.id} className="flex justify-between items-center gap-2.5 p-2.5 bg-white dark:bg-base-100 border border-[#e5e5e5] dark:border-base-300 rounded-xl">
                        <div><b>{f.name}</b><div className="text-xs text-[#666]">₹{Number(f.price || 0)}</div></div>
                        <div className="flex items-center gap-2.5">
                          <button className="btn btn-error btn-xs px-2.5" onClick={() => updateInlineFoodQty(f.id, -1)}>−</button>
                          <span className="min-w-[22px] text-center font-bold">{inlineFoodQty[f.id] || 0}</span>
                          <button className="btn btn-success btn-xs px-2.5" onClick={() => updateInlineFoodQty(f.id, 1)}>+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="w-full overflow-x-auto">
                <table className="table table-sm w-full" style={{ tableLayout: "fixed", minWidth: "1000px" }}>
                  <thead><tr className="bg-[#f8f9fa] dark:bg-base-200">
                    {["Booking ID", "Customer", "Rooms", "Cart Items", "Food Total", "Actions"].map((h, i) => (
                      <th key={h} className="text-[#2c3e50] dark:text-base-content font-semibold text-xs uppercase tracking-wide sticky top-0 bg-[#f8f9fa] dark:bg-base-200 z-10" style={{ width: ["110px","200px","160px","380px","120px","250px"][i] }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {filteredCartBookings.length === 0 ? <tr><td colSpan={6} className="text-center text-[#7f8c8d] py-4">No confirmed bookings found</td></tr> : filteredCartBookings.map((b) => {
                      const cart = userFoodCarts[b.bookingId] || []; const cartTotal = cart.reduce((s, i) => s + Number(i.total || 0), 0);
                      return (
                        <tr key={b.bookingId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-sm">{b.bookingId}</td>
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-sm">{b.customerName || "-"}</td>
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-sm">{(b.roomNumbers || []).join(", ") || "TBD"}</td>
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-sm align-top break-words">
                            {cart.length === 0 ? <span className="text-[#7f8c8d]">Empty</span> : cart.map((i, idx) => (
                              <div key={idx} className="flex justify-between gap-2.5 items-center my-1.5">
                                <div className="flex-1 min-w-0"><b>{i.name}</b><div className="text-[11px] text-[#666]">₹{Number(i.price || 0)} each</div></div>
                                <div className="flex items-center gap-1.5 flex-nowrap">
                                  <button className="btn btn-error btn-xs px-2 py-0.5" onClick={() => changeCartQty(b.bookingId, idx, -1)}>−</button>
                                  <span className="min-w-[22px] text-center font-bold text-sm">{Number(i.quantity || 0)}</span>
                                  <button className="btn btn-success btn-xs px-2 py-0.5" onClick={() => changeCartQty(b.bookingId, idx, 1)}>+</button>
                                  <span className="min-w-[70px] text-right font-bold text-sm">₹{Number(i.total || 0)}</span>
                                </div>
                              </div>
                            ))}
                          </td>
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-sm font-bold text-center">₹{cartTotal}</td>
                          <td className="py-3 px-3 border-b border-[#ecf0f1] dark:border-base-300 text-center">
                            <div className="flex gap-2 flex-wrap justify-center">
                              <button className="btn btn-primary btn-xs" onClick={() => openInlineFood(b.bookingId)}>➕ Add</button>
                              <button className="btn btn-success btn-xs" onClick={() => confirmUserCart(b.bookingId)}>✅ Confirm</button>
                              <button className="btn btn-error btn-xs" onClick={() => clearUserCart(b.bookingId)}>🧹 Empty</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 text-xs text-[#7f8c8d]">Tip: Open a booking cart → add items → confirm → it will save food into booking + update totals.</div>
            </div>
          )}

          {/* ==================== DASHBOARD ==================== */}
          {activeSection === "dashboard" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-7 max-md:gap-3.5">
                {[
                  { label: "Total Rooms", value: totalRoomsCount, icon: "🛏️", bg: "bg-[#e3f2fd]", color: "text-[#2196f3]" },
                  { label: "Available Rooms", value: availableCount, icon: "✓", bg: "bg-[#e8f5e9]", color: "text-[#4caf50]" },
                  { label: "Total Bookings", value: bookings.length, icon: "📅", bg: "bg-[#fff3e0]", color: "text-[#ff9800]" },
                  { label: "Advance Bookings", value: bookings.filter((b) => b.status === "Advance Booking").length, icon: "📋", bg: "bg-[#e3f2fd]", color: "text-[#2196f3]" },
                  { label: "Revenue Today", value: `₹${revenueToday}`, icon: "💰", bg: "bg-[#ffebee]", color: "text-[#f44336]" },
                  { label: "Pending Amount", value: `₹${pendingAmount}`, icon: "⚠️", bg: "bg-[#ffebee]", color: "text-[#f44336]", vc: "text-[#e74c3c]" },
                ].map((stat, i) => (
                  <div key={i} className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm flex justify-between items-center max-md:p-5">
                    <div><h3 className="text-sm text-[#7f8c8d] dark:text-base-content/60 font-normal mb-2.5">{stat.label}</h3><div className={`text-3xl font-bold text-[#2c3e50] dark:text-base-content max-md:text-2xl ${stat.vc || ""}`}>{stat.value}</div></div>
                    <div className={`w-[60px] h-[60px] rounded-full flex items-center justify-center text-2xl max-md:w-[50px] max-md:h-[50px] max-md:text-xl ${stat.bg} ${stat.color}`}>{stat.icon}</div>
                  </div>
                ))}
              </div>
              <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
                <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">Recent Bookings</h2></div>
                {recentBookings.length === 0 ? <p className="text-center text-[#7f8c8d] py-7">No bookings yet.</p> : (
                  <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["ID","Customer","Room","Check-in","Status"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
                  <tbody>{recentBookings.map((b) => <tr key={b.bookingId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200"><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.bookingId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.customerName}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{(b.roomNumbers || []).join(", ") || "TBD"}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.checkInDate}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{statusBadge(b.status)}</td></tr>)}</tbody></table></div>
                )}
              </div>
            </>
          )}

          {/* ==================== NEW BOOKING ==================== */}
          {activeSection === "booking" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm mb-5 max-md:p-4">
              <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">📝 Room Booking Form</h2></div>
              <form onSubmit={handleBookingSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { l: "Customer Name *", k: "cust1", t: "text" }, { l: "Mobile Number *", k: "mobile1", t: "text" },
                    { l: "Address", k: "address", t: "text" }, { l: "Sr. Number", k: "srNumber", t: "text", p: "Enter serial number" },
                  ].map((f) => (
                    <div key={f.k} className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">{f.l}</span></label>
                    <input type={f.t} className="input input-bordered w-full" placeholder={f.p || ""} value={bookingForm[f.k]} onChange={(e) => setBookingForm({ ...bookingForm, [f.k]: e.target.value })} required={f.k === "cust1" || f.k === "mobile1"} /></div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">No. of Persons *</span></label><input type="number" className="input input-bordered w-full" min="1" value={bookingForm.numPersons} onChange={(e) => setBookingForm({ ...bookingForm, numPersons: e.target.value })} required /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-in Date *</span></label><input type="date" className="input input-bordered w-full" value={bookingForm.checkInDate} onChange={(e) => setBookingForm({ ...bookingForm, checkInDate: e.target.value })} required /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-in Time</span></label><input type="time" className="input input-bordered w-full" value={bookingForm.checkInTime} onChange={(e) => setBookingForm({ ...bookingForm, checkInTime: e.target.value })} /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-out Date *</span></label><input type="date" className="input input-bordered w-full" value={bookingForm.checkOutDate} onChange={(e) => setBookingForm({ ...bookingForm, checkOutDate: e.target.value })} required /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Number of Nights * <small className="text-[#27ae60]">(Editable)</small></span></label><input type="number" className="input input-bordered w-full bg-white dark:bg-base-200" min="1" value={bookingForm.numNights} onChange={(e) => setBookingForm({ ...bookingForm, numNights: e.target.value })} placeholder="Enter nights" required /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Room Amount Per Night * <small className="text-[#e67e22]">(Per Night Rate)</small></span></label><input type="number" className="input input-bordered w-full bg-white dark:bg-base-200" value={bookingForm.roomAmount} onChange={(e) => setBookingForm({ ...bookingForm, roomAmount: e.target.value })} placeholder="Enter per night amount" required /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Additional Amount</span></label><input type="number" className="input input-bordered w-full" value={bookingForm.additionalAmount} onChange={(e) => setBookingForm({ ...bookingForm, additionalAmount: e.target.value })} /></div>
                  <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Payment Mode *</span></label><select className="select select-bordered w-full" value={bookingForm.paymentMode} onChange={(e) => setBookingForm({ ...bookingForm, paymentMode: e.target.value })} required><option value="">Select</option><option value="cash">Cash</option><option value="card">Card</option><option value="upi">UPI</option><option value="netbanking">Net Banking</option></select></div>
                </div>
                <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Advance Payment *</span></label><input type="number" className="input input-bordered w-full max-w-xs" value={bookingForm.advancePayment} onChange={(e) => setBookingForm({ ...bookingForm, advancePayment: e.target.value })} required /></div>
                <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Note</span></label><textarea className="textarea textarea-bordered w-full min-h-[80px]" value={bookingForm.note} onChange={(e) => setBookingForm({ ...bookingForm, note: e.target.value })} rows={3} /></div>
                <h3 className="font-bold text-[#2c3e50] dark:text-base-content mt-5 mb-2.5">Select Room(s) *</h3>
                <div className="mb-4 p-2.5 bg-[#e8f5e9] dark:bg-base-200 rounded-lg"><strong>🔹 Selected Rooms:</strong> <span className={`font-bold ${selectedRooms.length > 0 ? "text-[#27ae60]" : "text-[#e74c3c]"}`}>{selectedRoomsText}</span></div>
                {[{ title: "First Floor", list: rooms.first }, { title: "Second Floor", list: rooms.second }, { title: "Third Floor", list: rooms.third }].map((floor) => (
                  <div key={floor.title} className="mb-6">
                    <div className="font-bold text-[#2c3e50] dark:text-base-content mb-2.5 text-base max-md:text-sm">{floor.title}</div>
                    <div className="grid gap-2.5 max-md:gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}>
                      {floor.list.map((room) => {
                        const sc = String(room.status || "available").toLowerCase(); const sel = isRoomSelected(room.number);
                        return <div key={room.number} className={`p-3.5 border-2 rounded-lg text-center cursor-pointer transition-all min-h-[80px] flex flex-col justify-center max-md:p-3 max-md:min-h-[70px] max-md:text-[13px] ${sel ? "bg-[#3498db] text-white border-[#2980b9]" : sc === "available" ? "bg-[#d4edda] border-[#28a745] hover:border-[#3498db] hover:-translate-y-0.5 dark:bg-base-200 dark:border-[#28a745]" : "bg-[#f8d7da] border-[#dc3545] cursor-not-allowed dark:bg-base-200 dark:border-[#dc3545]"}`} onClick={() => { if (sc === "available") selectRoom(room); }}>{room.number}<br /><small>{room.type || ""}</small></div>;
                      })}
                    </div>
                  </div>
                ))}
                <div className="mt-5 p-5 border-2 border-dashed border-[#3498db] rounded-lg bg-[#f0f8ff] dark:bg-base-200">
                  <h3 className="mb-4 text-[#2c3e50] dark:text-base-content font-bold">📎 Upload Documents</h3>
                  {Array.from({ length: Math.max(1, Number(bookingForm.numPersons || 1)) }).map((_, i) => (
                    <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="form-control"><label className="label"><span className="label-text">Person {i + 1} - Aadhar Front</span></label><input type="file" className="file-input file-input-bordered w-full" accept="image/*,.pdf" data-doc="1" data-person={i + 1} data-side="front" /></div>
                      <div className="form-control"><label className="label"><span className="label-text">Person {i + 1} - Aadhar Back</span></label><input type="file" className="file-input file-input-bordered w-full" accept="image/*,.pdf" data-doc="1" data-person={i + 1} data-side="back" /></div>
                    </div>
                  ))}
                  <small className="block mt-2.5 text-[#666] text-center">📄 Accepted: Images (JPG, PNG) or PDF | Max 5MB per file</small>
                </div>
                <div className="mt-5"><button type="submit" className="btn btn-success min-h-[44px] w-full md:w-auto" disabled={submitting}>{submitting ? "⏳ Creating booking..." : "✅ Create Booking & Generate Invoice"}</button></div>
              </form>
            </div>
          )}

          {/* ==================== ADVANCE BOOKING ==================== */}
          {activeSection === "advanceBooking" && (
            <>
              <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm mb-5 max-md:p-4">
                <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">📋 Advance Booking (No Room Allocated)</h2><small className="text-[#7f8c8d]">Room will be allocated on check-in date</small></div>
                <form onSubmit={handleAdvanceBookingSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Customer Name *</span></label><input type="text" className="input input-bordered w-full" value={advForm.customerName} onChange={(e) => setAdvForm({ ...advForm, customerName: e.target.value })} required /></div>
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Mobile Number *</span></label><input type="tel" className="input input-bordered w-full" value={advForm.mobileNumber} onChange={(e) => setAdvForm({ ...advForm, mobileNumber: e.target.value })} required pattern="[0-9]{10}" /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">No. of Persons *</span></label><input type="number" className="input input-bordered w-full" min="1" value={advForm.numPersons} onChange={(e) => setAdvForm({ ...advForm, numPersons: e.target.value })} required /></div>
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-in Date *</span></label><input type="date" className="input input-bordered w-full" value={advForm.checkInDate} onChange={(e) => setAdvForm({ ...advForm, checkInDate: e.target.value })} required /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-in Time</span></label><input type="time" className="input input-bordered w-full" value={advForm.checkInTime} onChange={(e) => setAdvForm({ ...advForm, checkInTime: e.target.value })} /></div>
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-out Date *</span></label><input type="date" className="input input-bordered w-full" value={advForm.checkOutDate} onChange={(e) => setAdvForm({ ...advForm, checkOutDate: e.target.value })} required /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Estimated Amount *</span></label><input type="number" className="input input-bordered w-full" value={advForm.totalAmount} onChange={(e) => setAdvForm({ ...advForm, totalAmount: e.target.value })} required /></div>
                    <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Advance Amount *</span></label><input type="number" className="input input-bordered w-full" value={advForm.advanceAmount} onChange={(e) => setAdvForm({ ...advForm, advanceAmount: e.target.value })} required /></div>
                  </div>
                  <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Note</span></label><textarea className="textarea textarea-bordered w-full min-h-[80px]" value={advForm.note} onChange={(e) => setAdvForm({ ...advForm, note: e.target.value })} rows={3} /></div>
                  <div className="mt-5"><button type="submit" className="btn btn-success min-h-[44px] w-full md:w-auto">✅ Create Advance Booking</button></div>
                </form>
              </div>
              <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
                <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">All Advance Bookings</h2></div>
                <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Booking ID","Customer","Mobile","Check-in","Check-out","Persons","Amount","Advance","Status","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
                <tbody>{bookings.filter((b) => b.status === "Advance Booking").length === 0 ? <tr><td colSpan={10} className="text-center text-[#7f8c8d]">No advance bookings yet</td></tr> : bookings.filter((b) => b.status === "Advance Booking").map((b) => (
                  <tr key={b.bookingId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.bookingId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.customerName}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.mobile}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.checkInDate}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.checkOutDate}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.raw?.numPersons || "-"}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">₹{b.totalAmount}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">₹{b.advance}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{statusBadge(b.status)}</td>
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><div className="flex gap-1 flex-wrap"><button className="btn btn-error btn-xs" onClick={() => deleteBooking(b.bookingId)}>🗑️</button><button className="btn btn-primary btn-xs" onClick={() => shareBooking(b.bookingId)}>📤</button></div></td>
                  </tr>
                ))}</tbody></table></div>
              </div>
            </>
          )}

          {/* ==================== ROOM STATUS ==================== */}
          {activeSection === "roomStatus" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center gap-3 flex-wrap mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300">
                <div><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">🛏️ Room Status (Admin)</h2><div className="text-xs text-[#7f8c8d]">Add / Edit / Delete rooms</div></div>
                <button className="btn btn-success btn-sm" onClick={openAddRoomModal}>+ Add Room</button>
              </div>
              <div className="flex gap-3 justify-center mb-4 flex-wrap"><span className="badge bg-[#2ecc71] text-white border-none">available</span><span className="badge bg-[#e74c3c] text-white border-none">occupied</span></div>
              {[{ title: "First Floor", list: rooms.first }, { title: "Second Floor", list: rooms.second }, { title: "Third Floor", list: rooms.third }].map((floor) => (
                <div key={floor.title}>
                  <h3 className="my-4 mb-2 text-[#2c3e50] dark:text-base-content font-bold">{floor.title}</h3>
                  <div className="flex flex-wrap gap-2.5">
                    {!floor.list?.length ? <div className="text-[#7f8c8d] p-2.5">No rooms</div> : floor.list.map((r) => {
                      const st = String(r.status || "available").toLowerCase();
                      return <div key={r.number} className={`p-3.5 border-2 rounded-lg text-center min-w-[110px] cursor-default ${st === "available" ? "bg-[#d4edda] border-[#28a745] dark:bg-base-200 dark:border-[#28a745]" : "bg-[#f8d7da] border-[#dc3545] dark:bg-base-200 dark:border-[#dc3545]"}`}>
                        <div className="font-extrabold text-base">{r.number}</div><small>{r.type || "-"}</small><br /><small className="capitalize">{st}</small>
                        <div className="flex gap-1.5 justify-center mt-2"><button className="btn btn-warning btn-xs px-2 text-[10px]" onClick={() => openEditRoomModal(r.number)}>✏️</button><button className="btn btn-error btn-xs px-2 text-[10px]" onClick={() => deleteRoom(r.number, st)}>🗑️</button></div>
                      </div>;
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ==================== ALL BOOKINGS ==================== */}
          {activeSection === "bookings" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300 max-md:flex-col max-md:items-start">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content max-md:text-lg">All Bookings</h2>
                <input type="text" placeholder="🔍 Search by ID, Name, Mobile, Room..." className="input input-bordered w-[300px] max-w-full" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              </div>
              <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Booking ID","Customer","Room","Check-in","Check-out","Nights","Room Amount","Total Amount","Status","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
              <tbody>{filteredBookings.length === 0 ? <tr><td colSpan={10} className="text-center text-[#7f8c8d]">No bookings yet</td></tr> : filteredBookings.map((b) => (
                <tr key={b.bookingId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.bookingId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.customerName}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{(b.roomNumbers || []).join(", ") || "TBD"}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.checkInDate}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.checkOutDate}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{b.nights}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">₹{b.roomPricePerNight}/night</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 font-bold">₹{b.totalAmount}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{statusBadge(b.status)}</td>
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><div className="flex gap-1 flex-wrap"><button className="btn btn-warning btn-xs" onClick={() => openEditBookingModal(b.bookingId)}>✏️</button><button className="btn btn-info btn-xs" onClick={() => openPaymentModal(b.bookingId)}>💰</button>{b.status === "Confirmed" && <button className="btn btn-success btn-xs" onClick={() => checkoutBooking(b.bookingId)}>✅ Out</button>}<button className="btn btn-error btn-xs" onClick={() => deleteBooking(b.bookingId)}>🗑️</button><button className="btn btn-primary btn-xs" onClick={() => shareBooking(b.bookingId)}>📤</button></div></td>
                </tr>
              ))}</tbody></table></div>
            </div>
          )}

          {/* ==================== CUSTOMERS ==================== */}
          {activeSection === "customers" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300 max-md:flex-col max-md:items-start">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content max-md:text-lg">Customer Management</h2>
                <input type="text" placeholder="🔍 Search by name, mobile..." className="input input-bordered w-[300px] max-w-full" value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
              </div>
              <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Customer ID","Name","Mobile","Address","Total Bookings","Documents","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
              <tbody>{filteredCustomers.length === 0 ? <tr><td colSpan={7} className="text-center text-[#7f8c8d]">No customers yet</td></tr> : filteredCustomers.map((c) => (
                <tr key={c.customerId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{c.customerId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{c.name}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{c.mobile}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{c.address || "-"}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{c.totalBookings}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><span className="badge badge-info badge-sm">{c.documents?.length || 0}</span></td>
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><div className="flex gap-1 flex-wrap"><button className="btn btn-primary btn-xs" onClick={() => viewCustomerDocuments(c.customerId)}>📄 View</button><button className="btn btn-error btn-xs" onClick={() => deleteCustomer(c.customerId)}>🗑️</button><button className="btn btn-primary btn-xs" onClick={() => shareCustomer(c.customerId)}>📤</button></div></td>
                </tr>
              ))}</tbody></table></div>
            </div>
          )}

          {/* ==================== FOOD (Walk-in) ==================== */}
          {activeSection === "food" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300 max-md:flex-col max-md:items-start">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">🍽️ Food Menu (100% Pure Veg)</h2>
                <input type="text" placeholder="🔍 Search food items..." className="input input-bordered w-[250px] max-w-full" value={foodSearch} onChange={(e) => setFoodSearch(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 my-5">
                {filteredFoodItems.map((item) => (
                  <div key={item.id} className="border border-[#ddd] dark:border-base-300 rounded-lg p-4 text-center bg-white dark:bg-base-100">
                    <h4 className="text-[#2c3e50] dark:text-base-content mb-1">{item.name}</h4>
                    <div className="text-[#27ae60] font-bold my-2.5">₹{item.price}</div>
                    <div className="inline-flex items-center gap-2.5 bg-[#f7f7f7] dark:bg-base-200 p-1.5 px-3 rounded-full border border-[#ddd] dark:border-base-300">
                      <button className="w-[26px] h-[26px] rounded-full border-none bg-[#e74c3c] text-white text-lg font-bold cursor-pointer flex items-center justify-center" onClick={() => updateFoodQty(item.id, -1)}>−</button>
                      <span className="min-w-[20px] text-center text-sm font-semibold text-[#333] dark:text-base-content">{foodOrder[item.id] || 0}</span>
                      <button className="w-[26px] h-[26px] rounded-full border-none bg-[#2ecc71] text-white text-lg font-bold cursor-pointer flex items-center justify-center" onClick={() => updateFoodQty(item.id, 1)}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-right mt-5"><h3 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">Total: ₹{foodTotal}</h3><button className="btn btn-success mt-2" onClick={createFoodOrder}>Create Food Order (Walk-in)</button></div>
            </div>
          )}

          {/* ==================== FOOD MENU MANAGER ==================== */}
          {activeSection === "foodManager" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300">
                <div className="flex justify-between items-center flex-wrap gap-3.5"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">⚙️ Food Menu Manager</h2><button className="btn btn-primary btn-sm" onClick={openAddFoodItemModal}>+ Add Food Item</button></div>
                <div className="text-xs text-[#7f8c8d] mt-1">Add, Edit, Delete menu items</div>
              </div>
              <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["ID","Name","Price","Category","Available","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
              <tbody>{foodItems.length === 0 ? <tr><td colSpan={6} className="text-center text-[#7f8c8d]">No food items</td></tr> : foodItems.map((f) => (
                <tr key={f.id} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{f.id}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{f.name}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 font-bold">₹{f.price}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{f.category}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><span className={`badge badge-sm ${f.isAvailable ? "badge-success" : "badge-error"}`}>{f.isAvailable ? "Yes" : "No"}</span></td>
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><div className="flex gap-1"><button className="btn btn-warning btn-xs" onClick={() => editFoodItemHandler(f.id)}>✏️</button><button className="btn btn-error btn-xs" onClick={() => deleteFoodItem(f.id)}>🗑️</button></div></td>
                </tr>
              ))}</tbody></table></div>
            </div>
          )}

          {/* ==================== PAYMENTS ==================== */}
          {activeSection === "payments" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300 max-md:flex-col max-md:items-start">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content max-md:text-lg">Payment Records</h2>
                <input type="text" placeholder="🔍 Search payments..." className="input input-bordered w-[300px] max-w-full" value={paymentSearch} onChange={(e) => setPaymentSearch(e.target.value)} />
              </div>
              <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Payment ID","Booking ID","Customer Name","Amount","Payment Mode","Date","Status","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
              <tbody>{filteredPayments.length === 0 ? <tr><td colSpan={8} className="text-center text-[#7f8c8d]">No payments yet</td></tr> : filteredPayments.map((p) => (
                <tr key={p.paymentId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{p.paymentId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{p.bookingId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{p.customerName}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 font-bold">₹{p.amount}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{p.paymentMode}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{p.date}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><span className="badge badge-success badge-sm min-w-[90px] text-center inline-block">Completed</span></td>
                  <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 text-center"><div className="flex gap-1 flex-wrap justify-center"><button className="btn btn-error btn-xs min-w-[90px] flex items-center justify-center gap-1" onClick={() => deletePayment(p.paymentId)}>🗑️ Delete</button><button className="btn btn-primary btn-xs" onClick={() => sharePayment(p.paymentId)}>📤</button></div></td>
                </tr>
              ))}</tbody></table></div>
            </div>
          )}

          {/* ==================== DOWNLOADS ==================== */}
          {activeSection === "downloads" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">⬇️ Download Data</h2><div className="text-xs text-[#7f8c8d] mt-1">Download different data in Excel format</div></div>
              <div className="flex gap-3 flex-wrap mt-2.5">
                {[{ t: "staff", l: "⬇️ Staff Excel" },{ t: "customers", l: "⬇️ Customers Excel" },{ t: "foods", l: "⬇️ Food Excel" },{ t: "bookings", l: "⬇️ Bookings Excel" },{ t: "payments", l: "⬇️ Payments Excel" },{ t: "attendance", l: "⬇️ Attendance Excel" }].map((d) => (
                  <button key={d.t} className="btn btn-primary btn-sm" onClick={() => downloadExcel(d.t)}>{d.l}</button>
                ))}
              </div>
            </div>
          )}

          {/* ==================== STAFF MANAGEMENT ==================== */}
          {activeSection === "staff" && (
            <>
              <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
                <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300">
                  <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">👨‍💼 Staff Management</h2>
                  <button className="btn btn-primary btn-sm" onClick={openAddStaffModal}>+ Add Staff</button>
                </div>
                <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Staff ID","Name","Mobile","Position","Salary","Join Date","Today's Attendance","Actions"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
                <tbody>{staff.length === 0 ? <tr><td colSpan={8} className="text-center text-[#7f8c8d]">No staff members yet.</td></tr> : staff.map((s) => {
                  const ta = attendance.find((a) => String(a.staffId) === String(s.staffId || s.id) && a.date === new Date().toLocaleDateString("en-GB"));
                  return <tr key={s.staffId || s.id} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{s.staffId || s.id}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{s.name}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{s.mobile}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{s.position}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">₹{s.salary}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{s.joinDate}</td>
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{ta ? <span className="badge badge-success badge-sm">Present</span> : <button className="btn btn-success btn-xs" onClick={() => markAttendance(s.staffId || s.id)}>Mark P</button>}</td>
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><div className="flex gap-1 flex-wrap"><button className="btn btn-warning btn-xs" onClick={() => openEditStaffModal(s)}>✏️</button><button className="btn btn-error btn-xs" onClick={() => deleteStaff(s.staffId || s.id)}>🗑️</button></div></td>
                  </tr>;
                })}</tbody></table></div>
              </div>
              <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm mt-5 max-md:p-4">
                <div className="mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300"><h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">📋 Attendance History</h2></div>
                <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Attendance ID","Staff ID","Staff Name","Date","Time","Status"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
                <tbody>{attendance.length === 0 ? <tr><td colSpan={6} className="text-center text-[#7f8c8d]">No attendance records yet</td></tr> : [...attendance].reverse().map((a) => (
                  <tr key={a.attendanceId} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{a.attendanceId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{a.staffId}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{a.staffName}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{a.date}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{a.time}</td>
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300"><span className={`badge badge-sm ${a.status === "Present" ? "badge-success" : "badge-error"}`}>{a.status}</span></td>
                  </tr>
                ))}</tbody></table></div>
              </div>
            </>
          )}

          {/* ==================== ATTENDANCE CALENDAR ==================== */}
          {activeSection === "attendanceCalendar" && (
            <div className="bg-white dark:bg-base-100 p-6 rounded-xl shadow-sm max-md:p-4">
              <div className="flex justify-between items-center flex-wrap gap-3.5 mb-5 pb-4 border-b-2 border-[#ecf0f1] dark:border-base-300">
                <h2 className="text-xl font-bold text-[#2c3e50] dark:text-base-content">📅 Staff Attendance Calendar</h2>
                <div className="flex gap-2.5 flex-wrap"><button className="btn btn-primary btn-sm" onClick={previousAttendanceMonth}>← Previous</button><button className="btn btn-primary btn-sm" onClick={nextAttendanceMonth}>Next →</button></div>
              </div>
              <div className="text-center my-5"><h3 className="text-2xl font-bold text-[#2c3e50] dark:text-base-content">{currentAttendanceMonth.toLocaleString("default", { month: "long", year: "numeric" })}</h3></div>
              <div className="flex gap-2.5 mb-5 flex-wrap">
                <button className={`btn btn-sm ${currentAttendanceView === "calendar" ? "btn-primary" : "bg-[#95a5a6] text-white border-none hover:bg-[#7f8c8d]"}`} onClick={() => setCurrentAttendanceView("calendar")}>📅 Calendar View</button>
                <button className={`btn btn-sm ${currentAttendanceView === "report" ? "btn-primary" : "bg-[#95a5a6] text-white border-none hover:bg-[#7f8c8d]"}`} onClick={() => setCurrentAttendanceView("report")}>📊 Report View</button>
              </div>
              {currentAttendanceView === "calendar" && (
                <div className="overflow-x-auto">
                  <table className="table table-sm w-full">
                    <thead><tr className="bg-[#f8f9fa] dark:bg-base-200">
                      <th className="text-xs uppercase text-[#2c3e50] dark:text-base-content sticky left-0 bg-[#f8f9fa] dark:bg-base-200 z-10 min-w-[100px]">Staff</th>
                      {Array.from({ length: new Date(currentAttendanceMonth.getFullYear(), currentAttendanceMonth.getMonth() + 1, 0).getDate() }, (_, i) => i + 1).map((d) => (
                        <th key={d} className="text-xs text-center text-[#2c3e50] dark:text-base-content px-1 py-1.5 min-w-[30px]">{d}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {staff.length === 0 ? <tr><td colSpan={32} className="text-center text-[#7f8c8d]">No staff to show</td></tr> : staff.map((s) => (
                        <tr key={s.staffId || s.id}>
                          <td className="text-xs font-bold sticky left-0 bg-white dark:bg-base-100 z-[5] border-r border-[#ecf0f1] dark:border-base-300">{s.name}</td>
                          {Array.from({ length: new Date(currentAttendanceMonth.getFullYear(), currentAttendanceMonth.getMonth() + 1, 0).getDate() }, (_, i) => {
                            const day = i + 1; const ds = `${String(day).padStart(2, "0")}/${String(currentAttendanceMonth.getMonth() + 1).padStart(2, "0")}/${currentAttendanceMonth.getFullYear()}`; const rec = getAttStatus(s.staffId || s.id, ds);
                            return <td key={day} className={`text-center text-xs p-1 max-md:text-[10px] max-md:px-0.5 max-md:py-1.5 ${rec?.status === "Present" ? "bg-[#2ecc71] text-white" : rec?.status === "Absent" ? "bg-[#e74c3c] text-white" : "bg-[#ecf0f1] dark:bg-base-200 border-2 border-[#bdc3c7] dark:border-base-300"}`}>{rec?.status === "Present" ? "P" : rec?.status === "Absent" ? "A" : ""}</td>;
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex gap-5 mt-5 flex-wrap justify-center">
                    <div className="flex items-center gap-2"><div className="w-[30px] h-[30px] bg-[#2ecc71] rounded"></div><span>Present (P)</span></div>
                    <div className="flex items-center gap-2"><div className="w-[30px] h-[30px] bg-[#e74c3c] rounded"></div><span>Absent (A)</span></div>
                    <div className="flex items-center gap-2"><div className="w-[30px] h-[30px] bg-[#ecf0f1] dark:bg-base-200 border-2 border-[#bdc3c7] dark:border-base-300 rounded"></div><span>Not Marked</span></div>
                  </div>
                </div>
              )}
              {currentAttendanceView === "report" && (
                <div className="overflow-x-auto"><table className="table table-sm w-full"><thead><tr className="bg-[#f8f9fa] dark:bg-base-200">{["Staff Name","Position","Present Days","Absent Days","Total Marked","Attendance %"].map((h) => <th key={h} className="text-xs uppercase text-[#2c3e50] dark:text-base-content">{h}</th>)}</tr></thead>
                <tbody>{getAttReport().length === 0 ? <tr><td colSpan={6} className="text-center text-[#7f8c8d]">No attendance data yet</td></tr> : getAttReport().map((r, i) => (
                  <tr key={i} className="hover:bg-[#f8f9fa] dark:hover:bg-base-200">
                    <td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{r.name}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300">{r.position}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 text-[#27ae60] font-bold">{r.present}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 text-[#e74c3c] font-bold">{r.absent}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 font-bold">{r.total}</td><td className="text-sm border-b border-[#ecf0f1] dark:border-base-300 font-bold">{r.percentage}%</td>
                  </tr>
                ))}</tbody></table></div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ==================== MODALS ==================== */}

      {/* Staff Modal */}
      {staffModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[800px] bg-white dark:bg-base-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">{staffModalTitle}</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setStaffModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleStaffSubmit}>
              <input type="hidden" value={staffForm.staffId} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Staff Name *</span></label><input type="text" className="input input-bordered w-full" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} required /></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Mobile Number *</span></label><input type="tel" className="input input-bordered w-full" value={staffForm.mobile} onChange={(e) => setStaffForm({ ...staffForm, mobile: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Position *</span></label><select className="select select-bordered w-full" value={staffForm.position} onChange={(e) => setStaffForm({ ...staffForm, position: e.target.value })} required><option value="">Select Position</option><option value="Manager">Manager</option><option value="Receptionist">Receptionist</option><option value="Housekeeping">Housekeeping</option><option value="Chef">Chef</option><option value="Waiter">Waiter</option><option value="Security">Security</option><option value="Maintenance">Maintenance</option><option value="Other">Other</option></select></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Salary (Monthly) *</span></label><input type="number" className="input input-bordered w-full" value={staffForm.salary} onChange={(e) => setStaffForm({ ...staffForm, salary: e.target.value })} required /></div>
              </div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Join Date *</span></label><input type="date" className="input input-bordered w-full max-w-xs" value={staffForm.joinDate} onChange={(e) => setStaffForm({ ...staffForm, joinDate: e.target.value })} required /></div>
              <div className="modal-action"><button type="submit" className="btn btn-success">✅ Save Staff</button><button type="button" className="btn btn-error" onClick={() => setStaffModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setStaffModalOpen(false)} />
        </div>
      )}

      {/* Edit Booking Modal */}
      {editBookingModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[800px] bg-white dark:bg-base-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">✏️ Edit Booking</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setEditBookingModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleEditBookingSubmit}>
              <input type="hidden" value={editBookingForm.bookingId} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Customer Name *</span></label><input type="text" className="input input-bordered w-full" value={editBookingForm.customerName} onChange={(e) => setEditBookingForm({ ...editBookingForm, customerName: e.target.value })} required /></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Mobile Number *</span></label><input type="tel" className="input input-bordered w-full" value={editBookingForm.mobileNumber} onChange={(e) => setEditBookingForm({ ...editBookingForm, mobileNumber: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-in Date *</span></label><input type="date" className="input input-bordered w-full" value={editBookingForm.checkInDate} onChange={(e) => setEditBookingForm({ ...editBookingForm, checkInDate: e.target.value })} required /></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Check-out Date *</span></label><input type="date" className="input input-bordered w-full" value={editBookingForm.checkOutDate} onChange={(e) => setEditBookingForm({ ...editBookingForm, checkOutDate: e.target.value })} required /></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Nights * <small className="text-[#27ae60]">(Editable)</small></span></label><input type="number" className="input input-bordered w-full bg-white dark:bg-base-200" min="1" value={editBookingForm.nights} onChange={(e) => setEditBookingForm({ ...editBookingForm, nights: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Room Amount/Night * <small className="text-[#e67e22]">(Editable)</small></span></label><input type="number" className="input input-bordered w-full bg-white dark:bg-base-200" value={editBookingForm.roomAmountPerNight} onChange={(e) => setEditBookingForm({ ...editBookingForm, roomAmountPerNight: e.target.value })} required /></div>
                <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Additional Amount</span></label><input type="number" className="input input-bordered w-full" value={editBookingForm.additionalAmount} onChange={(e) => setEditBookingForm({ ...editBookingForm, additionalAmount: e.target.value })} /></div>
              </div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Note</span></label><textarea className="textarea textarea-bordered w-full min-h-[80px]" value={editBookingForm.note} onChange={(e) => setEditBookingForm({ ...editBookingForm, note: e.target.value })} rows={3} /></div>
              <div className="modal-action"><button type="submit" className="btn btn-success">✅ Update Booking</button><button type="button" className="btn btn-error" onClick={() => setEditBookingModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setEditBookingModalOpen(false)} />
        </div>
      )}

      {/* Payment Modal */}
      {paymentModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[800px] bg-white dark:bg-base-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">💰 Make Payment</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setPaymentModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handlePaymentSubmit}>
              <input type="hidden" value={paymentForm.bookingId} />
              <div className="bg-[#fff3cd] dark:bg-base-200 p-4 rounded-lg mb-5">
                <h3 className="font-bold text-[#856404] dark:text-base-content mb-2.5">Booking Details</h3>
                <p className="text-sm my-1"><strong>Customer:</strong> {paymentForm.customerName}</p>
                <p className="text-sm my-1"><strong>Room:</strong> {paymentForm.roomNumber}</p>
                <p className="text-lg font-bold text-[#e74c3c] my-1"><strong>Balance Due:</strong> ₹{paymentForm.balance}</p>
              </div>
              <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Payment Amount * <small className="text-[#27ae60]">(Enter amount to pay)</small></span></label><input type="number" className="input input-bordered w-full max-w-xs" min="1" placeholder="Enter payment amount" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} required /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Payment Mode *</span></label><select className="select select-bordered w-full max-w-xs" value={paymentForm.paymentMode} onChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })} required><option value="">Select Payment Mode</option><option value="cash">Cash</option><option value="card">Card</option><option value="upi">UPI</option><option value="netbanking">Net Banking</option></select></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Note (Optional)</span></label><textarea className="textarea textarea-bordered w-full min-h-[80px]" placeholder="Add any payment notes..." value={paymentForm.note} onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })} rows={3} /></div>
              <div className="modal-action"><button type="submit" className="btn btn-success flex-1">✅ Confirm Payment</button><button type="button" className="btn btn-error" onClick={() => setPaymentModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setPaymentModalOpen(false)} />
        </div>
      )}

      {/* Room Modal */}
      {roomModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[520px] bg-white dark:bg-base-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">{roomModalTitle}</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setRoomModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleRoomSubmit}>
              <input type="hidden" value={roomForm.mode} />
              <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Room Number *</span></label><input type="text" className="input input-bordered w-full" value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} disabled={roomForm.mode === "edit"} required /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Floor</span></label><select className="select select-bordered w-full" value={roomForm.floor} onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}><option value="first">first</option><option value="second">second</option><option value="third">third</option></select></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Type</span></label><input type="text" className="input input-bordered w-full" placeholder="Non AC / AC" value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })} /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Price</span></label><input type="number" className="input input-bordered w-full" min="0" value={roomForm.price} onChange={(e) => setRoomForm({ ...roomForm, price: e.target.value })} /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Status</span></label><select className="select select-bordered w-full" value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}><option value="available">available</option><option value="occupied">occupied</option></select></div>
              <div className="modal-action"><button type="submit" className="btn btn-success">✅ Save</button><button type="button" className="btn btn-error" onClick={() => setRoomModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setRoomModalOpen(false)} />
        </div>
      )}

      {/* Food Item Modal */}
      {foodItemModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[520px] bg-white dark:bg-base-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">{foodModalTitle}</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setFoodItemModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleFoodItemSubmit}>
              <input type="hidden" value={foodItemForm.id} />
              <div className="form-control"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Food Name *</span></label><input type="text" className="input input-bordered w-full" value={foodItemForm.name} onChange={(e) => setFoodItemForm({ ...foodItemForm, name: e.target.value })} required /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Price *</span></label><input type="number" className="input input-bordered w-full" value={foodItemForm.price} onChange={(e) => setFoodItemForm({ ...foodItemForm, price: e.target.value })} required /></div>
              <div className="form-control mt-4"><label className="label"><span className="label-text font-medium text-[#2c3e50] dark:text-base-content">Category</span></label><select className="select select-bordered w-full" value={foodItemForm.category} onChange={(e) => setFoodItemForm({ ...foodItemForm, category: e.target.value })}><option value="General">General</option><option value="Starter">Starter</option><option value="Main Course">Main Course</option><option value="Bread">Bread</option><option value="Rice">Rice</option><option value="Dessert">Dessert</option><option value="Beverage">Beverage</option></select></div>
              <div className="modal-action"><button type="submit" className="btn btn-success">✅ Save</button><button type="button" className="btn btn-error" onClick={() => setFoodItemModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setFoodItemModalOpen(false)} />
        </div>
      )}

      {/* Document View Modal */}
      {docModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-[750px] bg-white dark:bg-base-100" style={{ maxHeight: "90vh" }}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-[#2c3e50] dark:text-base-content">📄 Customer Documents</h3>
              <button className="btn btn-sm btn-circle btn-ghost text-2xl text-[#7f8c8d] hover:text-[#2c3e50]" onClick={() => setDocModal(null)}>×</button>
            </div>
            <div className="my-5">
              <p><strong>Customer:</strong> {docModal.customer.name || "-"}</p>
              <p><strong>Mobile:</strong> {docModal.customer.mobile || "-"}</p>
              <h3 className="mt-5 font-bold text-[#2c3e50] dark:text-base-content">Uploaded Documents:</h3>
              <div className="max-h-[420px] overflow-y-auto mt-3">
                {docModal.docs.map((doc, i) => {
                  const url = doc.url || "";
                  const name = doc.originalName || doc.filename || `Document ${i + 1}`;
                  const uploadedAt = doc.uploadedAt || doc.createdAt;
                  const isImage = url && /\.(jpg|jpeg|png|webp|gif)$/i.test(url);
                  return (
                    <div key={i} className="p-3 my-2.5 bg-[#f8f9fa] dark:bg-base-200 rounded-lg">
                      <div className="flex justify-between gap-2.5 items-start flex-wrap">
                        <div>
                          <strong>{i + 1}. {name}</strong><br />
                          <small className="text-[#666]">{uploadedAt ? `Uploaded: ${new Date(uploadedAt).toLocaleString()}` : ""}</small>
                          {!url && <div className="text-[#e74c3c] mt-1.5 text-xs">❌ URL missing</div>}
                        </div>
                        {url && (
                          <div className="flex gap-2 flex-wrap">
                            <a href={url} target="_blank" rel="noreferrer" className="btn btn-primary btn-xs" style={{ textDecoration: "none" }}>🔗 Open</a>
                            <button className="btn btn-success btn-xs" onClick={() => {
                              fetch(url).then((r) => r.blob()).then((blob) => {
                                const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
                              }).catch(() => window.open(url, "_blank"));
                            }}>⬇️ Download</button>
                          </div>
                        )}
                      </div>
                      {isImage && <div className="mt-2.5"><img src={url} alt={name} className="w-full max-h-[260px] object-contain rounded-lg bg-white dark:bg-base-100 border border-[#eee] dark:border-base-300" /></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setDocModal(null)} />
        </div>
      )}
    </div>
  );
}