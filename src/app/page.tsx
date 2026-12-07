"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Clock,
  MapPin,
  Info,
  Plus,
  Minus,
  X,
  Check,
  AlertCircle,
  Send,
  Users,
  Sparkles,
  CalendarClock,
  CreditCard,
  ThermometerSun,
} from "lucide-react";

type Lang = "id" | "en" | "ar";

interface Settings {
  status_toko?: string;
  po_aktif?: string;
  hari_buka?: string;
  jam_buka?: string;
  kurs_idr?: number | string;
  pesan_tutup?: string;
  wa_admin?: string;
  link_grup?: string;
}

interface MenuItem {
  ID: string;
  Kategori: string;
  Nama_ID: string;
  Nama_EN: string;
  Nama_AR: string;
  Deskripsi_ID: string;
  Deskripsi_EN: string;
  Deskripsi_AR: string;
  Harga_LE: number;
  Tipe_Produk: string;
  Jumlah_Topping: number;
  Tersedia: string;
  URL_Foto: string;
}

interface ToppingItem {
  ID: string;
  Nama_ID: string;
  Nama_EN: string;
  Nama_AR: string;
  Jenis: "BASAH" | "KERING";
  Tersedia: string;
}

interface CartItem {
  cartId: string;
  menu: MenuItem;
  toppings: ToppingItem[];
  note: string;
  qty: number;
}

const SCRIPT_URL = process.env.NEXT_PUBLIC_SCRIPT_URL || "";

const TRANSLATIONS = {
  id: {
    tagline: "Menjual aneka jajanan",
    open: "BUKA",
    closed: "TUTUP / HABIS",
    poAvailable: "Pre-Order (PO) Tersedia",
    orderModeReg: "Pesan Sekarang (Reguler)",
    orderModePo: "Pre-Order (PO)",
    poNotice: "Pesanan PO menunggu konfirmasi admin untuk ketersediaan stok.",
    joinGroup: "Gabung Grup WA",
    menuTitle: "Daftar Menu",
    infoTitle: "Panduan & Info",
    add: "Pilih",
    closedBtn: "Sedang Tutup",
    soldOut: "Habis",
    selectToppings: "Pilih Topping",
    wetTopping: "Topping Basah",
    dryTopping: "Topping Kering",
    wetRule: "Wajib menyertakan minimal 1 topping basah (Coklat / Susu).",
    chocOnlyRule: "Paket 1 Topping khusus rasa Coklat.",
    noteLabel: "Catatan Tambahan (Opsional)",
    notePlaceholder: "Contoh: manis sedang, potong kecil, dll.",
    addToCart: "Masukkan Keranjang",
    cartTitle: "Keranjang & Checkout",
    emptyCart: "Keranjang masih kosong.",
    customerName: "Nama Pemesan",
    waNumber: "Nomor WhatsApp",
    deliveryZone: "Wilayah Tausil",
    zoneNear: "Wilayah Sekitar (Tabbah, Asyir, Hay Tsamin, Tasi', Rob'ah, Sabi', dsk.)",
    zoneDarasah: "Wilayah Khusus: Darasah & Sekitarnya (Ongkir 30 LE, Min. 4 Porsi)",
    darasahError: "Pesanan ke Darasah minimal 4 porsi.",
    addressLabel: "Detail Alamat & Patokan Jelas",
    sharelocLabel: "Link Share Location (Wajib untuk Darasah)",
    poScheduleLabel: "Tanggal & Jam Pengantaran PO",
    paymentMethod: "Metode Pembayaran",
    payCash: "Tunai / Cash (Bayar ke pentausil, mohon siapkan uang pas)",
    payDana: "Transfer DANA (No. rekening dikirim manual oleh admin)",
    paySeabank: "Transfer SeaBank (No. rekening dikirim manual oleh admin)",
    noQris: "Catatan: Saat ini belum melayani QRIS.",
    subtotal: "Subtotal",
    deliveryFee: "Ongkir Tausil",
    deliveryStandard: "Sesuai tarif standar pentausil",
    total: "Total",
    estIdr: "Estimasi Rupiah",
    rateNote: "Kurs harian",
    checkoutBtn: "Kirim Pesanan ke WhatsApp",
    submitting: "Menyimpan pesanan...",
    sopTitle: "Panduan Pemesanan",
    sop1: "Freshly Baked (±1 Jam): Martabak dibuat langsung saat pesanan masuk (belum termasuk waktu jalan pentausil).",
    sop2: "Perubahan Pesanan: Perubahan menu/topping hanya bisa dilakukan sebelum martabak masuk proses pemberian topping.",
    sop3: "Sistem Pembelian: Hanya melayani tausil (tidak melayani takeaway). Lokasi dapur di ujung Asyir (dekat Tabbah).",
    zoneTitle: "Info Jangkauan Tausil",
    zoneInfo1: "Wilayah Sekitar: Tabbah, Asyir, Hay Tsamin, Hay Tasi', Rob'ah, Hay Sabi', dan sekitarnya (ongkir menyesuaikan tarif standar pentausil).",
    zoneInfo2: "Wilayah Khusus (Darasah & Sekitarnya): Biaya tausil 30 LE, minimal pemesanan 4 porsi, wajib patokan jelas & share location.",
    storageTitle: "Panduan Penyimpanan & Menghangatkan",
    storage1: "Suhu Ruang: Tahan hingga 1–2 hari dalam wadah tertutup rapat agar tetap lembut.",
    storage2: "Kulkas (Chiller): Tahan hingga 3–4 hari dalam kotak kedap udara.",
    storage3: "Cara Menghangatkan: Panaskan di teflon api sangat kecil selama 2–3 menit (tutup teflon) atau microwave 20–30 detik agar adonan kembali empuk dan topping meleleh.",
    payTitle: "Metode Pembayaran",
    payInfo1: "Tunai / Cash: Bayar langsung ke pentausil saat pesanan sampai (mohon siapkan uang pas).",
    payInfo2: "Transfer E-Wallet / Bank: DANA & SeaBank (nomor rekening akan dikirim manual oleh admin via WhatsApp). Belum melayani QRIS.",
  },
  en: {
    tagline: "Selling various snacks",
    open: "OPEN",
    closed: "CLOSED / SOLD OUT",
    poAvailable: "Pre-Order (PO) Available",
    orderModeReg: "Order Now (Regular)",
    orderModePo: "Pre-Order (PO)",
    poNotice: "PO orders require admin confirmation for stock availability.",
    joinGroup: "Join WA Group",
    menuTitle: "Our Menu",
    infoTitle: "Guide & Info",
    add: "Select",
    closedBtn: "Currently Closed",
    soldOut: "Sold Out",
    selectToppings: "Choose Toppings",
    wetTopping: "Wet Toppings",
    dryTopping: "Dry Toppings",
    wetRule: "Must include at least 1 wet topping (Chocolate / Milk).",
    chocOnlyRule: "1-Topping package is exclusively Chocolate.",
    noteLabel: "Additional Notes (Optional)",
    notePlaceholder: "E.g., less sweet, small cuts, etc.",
    addToCart: "Add to Cart",
    cartTitle: "Cart & Checkout",
    emptyCart: "Your cart is empty.",
    customerName: "Customer Name",
    waNumber: "WhatsApp Number",
    deliveryZone: "Delivery Area (Tausil)",
    zoneNear: "Nearby Areas (Tabbah, Asyir, Hay Tsamin, Tasi', Rob'ah, Sabi', etc.)",
    zoneDarasah: "Special Area: Darasah & Nearby (30 LE Fee, Min. 4 Portions)",
    darasahError: "Darasah delivery requires a minimum of 4 portions.",
    addressLabel: "Full Address & Clear Landmark",
    sharelocLabel: "Share Location Link (Required for Darasah)",
    poScheduleLabel: "PO Delivery Date & Time",
    paymentMethod: "Payment Method",
    payCash: "Cash (Pay courier upon arrival, please prepare exact change)",
    payDana: "DANA Transfer (Account details sent manually by admin)",
    paySeabank: "SeaBank Transfer (Account details sent manually by admin)",
    noQris: "Note: QRIS is currently not available.",
    subtotal: "Subtotal",
    deliveryFee: "Delivery Fee",
    deliveryStandard: "Follows standard courier rate",
    total: "Total",
    estIdr: "Estimated IDR",
    rateNote: "Daily rate",
    checkoutBtn: "Send Order via WhatsApp",
    submitting: "Saving order...",
    sopTitle: "Ordering Guide",
    sop1: "Freshly Baked (±1 Hour): Made fresh upon order (excluding courier travel time).",
    sop2: "Order Changes: Menu/topping changes are only allowed before the topping stage begins.",
    sop3: "Delivery Only: Tausil delivery only (no takeaway). Kitchen located at the end of Asyir (near Tabbah).",
    zoneTitle: "Delivery Coverage",
    zoneInfo1: "Nearby Areas: Tabbah, Asyir, Hay Tsamin, Hay Tasi', Rob'ah, Hay Sabi', and surroundings (standard courier fee applies).",
    zoneInfo2: "Special Area (Darasah & Nearby): 30 LE delivery fee, minimum 4 portions, clear landmark & share location required.",
    storageTitle: "Storage & Reheating Guide",
    storage1: "Room Temp: Stays soft for 1–2 days in an airtight container.",
    storage2: "Refrigerator: Lasts 3–4 days in a sealed container.",
    storage3: "Reheating: Warm on a covered non-stick pan over very low heat for 2–3 mins, or microwave for 20–30 seconds.",
    payTitle: "Payment Methods",
    payInfo1: "Cash: Pay directly to the courier upon delivery (please prepare exact change).",
    payInfo2: "Transfer: DANA & SeaBank (account number will be sent manually by admin via WhatsApp). QRIS is not available yet.",
  },
  ar: {
    tagline: "بيع مختلف الوجبات الخفيفة",
    open: "مفتوح",
    closed: "مغلق / نفذت الكمية",
    poAvailable: "الطلب المسبق (PO) متاح",
    orderModeReg: "اطلب الآن (عادي)",
    orderModePo: "طلب مسبق (PO)",
    poNotice: "الطلبات المسبقة تنتظر تأكيد الإدارة لتوفر المخزون.",
    joinGroup: "انضم لمجموعة واتساب",
    menuTitle: "قائمة الطعام",
    infoTitle: "الإرشادات والمعلومات",
    add: "اختر",
    closedBtn: "مغلق حالياً",
    soldOut: "نفذ",
    selectToppings: "اختر الإضافات",
    wetTopping: "إضافات رطبة",
    dryTopping: "إضافات جافة",
    wetRule: "يجب اختيار إضافة رطبة واحدة على الأقل (شوكولاتة / حليب).",
    chocOnlyRule: "باقة الإضافة الواحدة مخصصة للشوكولاتة فقط.",
    noteLabel: "ملاحظات إضافية (اختياري)",
    notePlaceholder: "مثال: سكر خفيف، تقطيع صغير، إلخ.",
    addToCart: "أضف إلى السلة",
    cartTitle: "السلة وإتمام الطلب",
    emptyCart: "السلة فارغة حالياً.",
    customerName: "اسم العميل",
    waNumber: "رقم الواتساب",
    deliveryZone: "منطقة التوصيل",
    zoneNear: "المناطق القريبة (التبة، العاشر، الثامن، التاسع، رابعة، السابع، إلخ)",
    zoneDarasah: "منطقة خاصة: الدراسة وما حولها (التوصيل 30 جنيه، الحد الأدنى 4 طلبات)",
    darasahError: "التوصيل إلى الدراسة يتطلب 4 طلبات على الأقل.",
    addressLabel: "العنوان بالتفصيل وعلامة مميزة",
    sharelocLabel: "رابط الموقع (إلزامي للدراسة)",
    poScheduleLabel: "تاريخ ووقت توصيل الطلب المسبق",
    paymentMethod: "طريقة الدفع",
    payCash: "نقداً (الدفع للمندوب عند الاستلام، يرجى تجهيز المبلغ بالضبط)",
    payDana: "تحويل DANA (سيتم إرسال رقم الحساب يدوياً من الإدارة)",
    paySeabank: "تحويل SeaBank (سيتم إرسال رقم الحساب يدوياً من الإدارة)",
    noQris: "ملاحظة: الدفع عبر QRIS غير متاح حالياً.",
    subtotal: "المجموع الفرعي",
    deliveryFee: "رسوم التوصيل",
    deliveryStandard: "حسب تعريفة المندوب القياسية",
    total: "الإجمالي",
    estIdr: "التقدير بالروبية",
    rateNote: "سعر الصرف اليومي",
    checkoutBtn: "إرسال الطلب عبر واتساب",
    submitting: "جاري حفظ الطلب...",
    sopTitle: "إرشادات الطلب",
    sop1: "طازج عند الطلب (± ساعة): يتم تحضير المرتبك فور استلام الطلب (لا يشمل وقت التوصيل).",
    sop2: "تعديل الطلب: يمكن تعديل الإضافات فقط قبل بدء مرحلة وضع الإضافات.",
    sop3: "التوصيل فقط: نخدم التوصيل فقط (لا يوجد استلام ذاتي). المطبخ في آخر العاشر (قرب التبة).",
    zoneTitle: "مناطق التوصيل",
    zoneInfo1: "المناطق القريبة: التبة، العاشر، الثامن، التاسع، رابعة، السابع وما حولها (حسب تعريفة المندوب).",
    zoneInfo2: "منطقة خاصة (الدراسة): رسوم التوصيل 30 جنيه، الحد الأدنى 4 طلبات، مع علامة مميزة ومشاركة الموقع.",
    storageTitle: "إرشادات الحفظ وإعادة التسخين",
    storage1: "حرارة الغرفة: يبقى طرياً لمدة 1-2 يوم في علبة محكمة الإغلاق.",
    storage2: "الثلاجة: يحفظ لمدة 3-4 أيام في علبة محكمة الإغلاق.",
    storage3: "إعادة التسخين: يسخن في مقلاة مغطاة على نار هادئة جداً لمدة 2-3 دقائق أو في الميكروويف لمدة 20-30 ثانية.",
    payTitle: "طرق الدفع",
    payInfo1: "نقداً: الدفع مباشرة للمندوب عند وصول الطلب (يرجى تجهيز المبلغ بالضبط).",
    payInfo2: "تحويل بنكي: DANA و SeaBank (ترسل الإدارة رقم الحساب عبر واتساب). QRIS غير متاح حالياً.",
  },
};

export default function YoufeePage() {
  const [lang, setLang] = useState<Lang>("id");
  const [activeTab, setActiveTab] = useState<"menu" | "info">("menu");
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Settings>({});
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [toppings, setToppings] = useState<ToppingItem[]>([]);

  // Mode order: REGULER atau PO
  const [orderMode, setOrderMode] = useState<"REGULER" | "PO">("REGULER");

  // Modal pilih topping / item
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [chosenToppings, setChosenToppings] = useState<ToppingItem[]>([]);
  const [itemNote, setItemNote] = useState("");

  // Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [waNumber, setWaNumber] = useState("");
  const [zone, setZone] = useState<"SEKITAR" | "DARASAH">("SEKITAR");
  const [address, setAddress] = useState("");
  const [shareloc, setShareloc] = useState("");
  const [poSchedule, setPoSchedule] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Tunai / Cash" | "Transfer DANA" | "Transfer SeaBank">("Tunai / Cash");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(SCRIPT_URL);
        const data = await res.json();
        setSettings(data.settings || {});
        setMenu(data.menu || []);
        setToppings(data.toppings || []);
        // Jika toko tutup tapi PO aktif, otomatis arahkan ke mode PO
        if (
          String(data.settings?.status_toko).toUpperCase() !== "BUKA" &&
          String(data.settings?.po_aktif).toUpperCase() === "YA"
        ) {
          setOrderMode("PO");
        }
      } catch (err) {
        console.error("Gagal memuat data dari Google Sheets:", err);
      } finally {
        setLoading(false);
      }
    }
    if (SCRIPT_URL) fetchData();
    else setLoading(false);
  }, []);

  const isStoreOpen = String(settings.status_toko || "BUKA").toUpperCase() === "BUKA";
  const isPoEnabled = String(settings.po_aktif || "YA").toUpperCase() === "YA";
  const canOrderNow = orderMode === "REGULER" ? isStoreOpen : isPoEnabled;
  const kursIdr = Number(settings.kurs_idr) || 330;

  const getMenuName = (m: MenuItem) => (lang === "en" ? m.Nama_EN : lang === "ar" ? m.Nama_AR : m.Nama_ID);
  const getMenuDesc = (m: MenuItem) => (lang === "en" ? m.Deskripsi_EN : lang === "ar" ? m.Deskripsi_AR : m.Deskripsi_ID);
  const getToppingName = (top: ToppingItem) => (lang === "en" ? top.Nama_EN : lang === "ar" ? top.Nama_AR : top.Nama_ID);

  const openItemModal = (item: MenuItem) => {
    setSelectedItem(item);
    setItemNote("");
    if (item.Tipe_Produk === "MARTABAK_PAKET" && Number(item.Jumlah_Topping) === 1) {
      const choc = toppings.find((tp) => tp.Nama_ID.toLowerCase().includes("coklat"));
      setChosenToppings(choc ? [choc] : []);
    } else {
      setChosenToppings([]);
    }
  };

  const toggleTopping = (top: ToppingItem) => {
    if (!selectedItem) return;
    const maxTop = Number(selectedItem.Jumlah_Topping) || 0;
    if (maxTop === 1) return; // Paket 1 topping khusus Coklat

    const exists = chosenToppings.some((c) => c.ID === top.ID);
    if (exists) {
      setChosenToppings(chosenToppings.filter((c) => c.ID !== top.ID));
    } else if (chosenToppings.length < maxTop) {
      setChosenToppings([...chosenToppings, top]);
    }
  };

  const isToppingValid = useMemo(() => {
    if (!selectedItem) return false;
    if (selectedItem.Tipe_Produk !== "MARTABAK_PAKET") return true;
    const maxTop = Number(selectedItem.Jumlah_Topping);
    if (chosenToppings.length !== maxTop) return false;
    if (maxTop >= 2) {
      return chosenToppings.some((c) => c.Jenis === "BASAH");
    }
    return true;
  }, [selectedItem, chosenToppings]);

  const handleAddToCart = () => {
    if (!selectedItem || !isToppingValid) return;
    const newItem: CartItem = {
      cartId: `${selectedItem.ID}-${Date.now()}`,
      menu: selectedItem,
      toppings: chosenToppings,
      note: itemNote.trim(),
      qty: 1,
    };
    setCart([...cart, newItem]);
    setSelectedItem(null);
  };

  const updateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartId === cartId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const totalPortions = cart.reduce((acc, c) => acc + c.qty, 0);
  const subtotalLe = cart.reduce((acc, c) => acc + Number(c.menu.Harga_LE) * c.qty, 0);
  const ongkirLe = zone === "DARASAH" ? 30 : 0;
  const totalLe = subtotalLe + ongkirLe;
  const estimasiIdr = Math.round(totalLe * kursIdr);

  const darasahInvalid = zone === "DARASAH" && totalPortions < 4;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || darasahInvalid) return;
    if (orderMode === "PO" && !poSchedule) return;

    setIsSubmitting(true);

    const itemsText = cart
      .map((c, idx) => {
        const topText = c.toppings.length > 0 ? ` (${c.toppings.map((tp) => tp.Nama_ID).join(", ")})` : "";
        const noteText = c.note ? ` [Catatan: ${c.note}]` : "";
        return `${idx + 1}. ${c.menu.Nama_ID}${topText} x${c.qty} = ${Number(c.menu.Harga_LE) * c.qty} LE${noteText}`;
      })
      .join("\n");

    const payload = {
      tipeOrder: orderMode,
      jadwalPo: orderMode === "PO" ? poSchedule : "-",
      nama: customerName,
      noWa: waNumber,
      wilayah: zone === "DARASAH" ? "Darasah & Sekitarnya" : "Wilayah Sekitar (Nasr City)",
      alamat: address,
      shareloc: shareloc || "-",
      itemsText,
      catatan: cart.map((c) => c.note).filter(Boolean).join(" | ") || "-",
      metodeBayar: paymentMethod,
      subtotalLe,
      ongkirLe,
      totalLe,
      kurs: kursIdr,
      estimasiIdr,
    };

    // 1. Rekam ke Google Sheets (Rekap_Pesanan)
    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error("Gagal mencatat ke Sheets, tetap lanjut ke WhatsApp:", err);
    }

    // 2. Format pesan WhatsApp
    const waAdmin = String(settings.wa_admin || "6282124859504").replace(/[^0-9]/g, "");
    const headerMode = orderMode === "PO" ? `*PRE-ORDER (PO) YOUFEE*\nJadwal Antar PO: ${poSchedule}\n_(Menunggu konfirmasi ketersediaan stok admin)_` : `*PESANAN BARU YOUFEE*`;
    const ongkirText = zone === "DARASAH" ? "30 LE" : "Menyesuaikan tarif standar pentausil";
    const transferNote =
      paymentMethod !== "Tunai / Cash"
        ? `\nEstimasi Rupiah: Rp ${estimasiIdr.toLocaleString("id-ID")} (Kurs ${kursIdr})\n_(Mohon info nomor rekening admin)_`
        : "";

    const waMessage = `${headerMode}

*Data Pemesan:*
Nama: ${customerName}
No. WA: ${waNumber}
Wilayah: ${payload.wilayah}
Alamat & Patokan: ${address}
Shareloc: ${shareloc || "-"}

*Detail Pesanan:*
${itemsText}

*Rincian Biaya:*
Subtotal: ${subtotalLe} LE
Ongkir Tausil: ${ongkirText}
Total: ${totalLe} LE
Metode Bayar: ${paymentMethod}${transferNote}`;

    const waUrl = `https://wa.me/${waAdmin}?text=${encodeURIComponent(waMessage)}`;
    setIsSubmitting(false);
    setCart([]);
    setIsCartOpen(false);
    window.open(waUrl, "_blank");
  };

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#FFFEEC] text-[#1E1B2E] pb-28">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-[#FFFEEC]/95 backdrop-blur border-b border-[#E8E5D3]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Youfee"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
              className="w-10 h-10 rounded-full object-cover border-2 border-[#A88AED]"
            />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#1E1B2E]">Youfee</h1>
              <p className="text-xs font-medium text-[#5D3FD3]">{t.tagline}</p>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 bg-white border border-[#E8E5D3] rounded-full p-1">
            {(["id", "en", "ar"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                  lang === l ? "bg-[#A88AED] text-white" : "text-[#1E1B2E] hover:bg-[#FFFEEC]"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
        {/* STATUS & JADWAL BANNER */}
        <section className="rounded-2xl bg-[#A88AED] text-white p-5 shadow-sm relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold bg-[#CBD83B] text-[#262B05]">
                <span className={`w-2 h-2 rounded-full ${isStoreOpen ? "bg-green-700" : "bg-red-600"}`} />
                {isStoreOpen ? t.open : t.closed}
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold pt-1">
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  {settings.hari_buka || "Senin - Minggu"} • {settings.jam_buka || "20:00 - Habis"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs opacity-95">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Tausil Only • Ujung Asyir (dekat Tabbah)</span>
              </div>
            </div>

            {settings.link_grup && (
              <a
                href={settings.link_grup}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#1E1B2E] text-xs font-bold hover:bg-[#FFFEEC] transition shadow-sm"
              >
                <Users className="w-4 h-4 text-[#5D3FD3]" />
                {t.joinGroup}
              </a>
            )}
          </div>

          {!isStoreOpen && settings.pesan_tutup && (
            <div className="mt-4 p-3 rounded-xl bg-[#1E1B2E]/20 text-xs leading-relaxed border border-white/20">
              {settings.pesan_tutup}
            </div>
          )}
        </section>

        {/* MODE REGULER vs PRE-ORDER */}
        {isPoEnabled && (
          <div className="bg-white border border-[#E8E5D3] rounded-2xl p-2 flex gap-2">
            <button
              onClick={() => setOrderMode("REGULER")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                orderMode === "REGULER"
                  ? "bg-[#CBD83B] text-[#262B05] shadow-sm"
                  : "text-[#1E1B2E]/70 hover:bg-[#FFFEEC]"
              }`}
            >
              {t.orderModeReg}
            </button>
            <button
              onClick={() => setOrderMode("PO")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                orderMode === "PO"
                  ? "bg-[#A88AED] text-white shadow-sm"
                  : "text-[#1E1B2E]/70 hover:bg-[#FFFEEC]"
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              {t.orderModePo}
            </button>
          </div>
        )}

        {orderMode === "PO" && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#A88AED]/15 border border-[#A88AED]/40 text-xs font-medium text-[#1E1B2E]">
            <AlertCircle className="w-4 h-4 text-[#5D3FD3] shrink-0 mt-0.5" />
            <span>{t.poNotice}</span>
          </div>
        )}

        {/* TAB NAVIGASI MENU vs INFO */}
        <div className="flex border-b border-[#E8E5D3] gap-6">
          <button
            onClick={() => setActiveTab("menu")}
            className={`pb-2.5 text-sm font-extrabold border-b-2 transition ${
              activeTab === "menu" ? "border-[#5D3FD3] text-[#5D3FD3]" : "border-transparent text-[#1E1B2E]/60"
            }`}
          >
            {t.menuTitle}
          </button>
          <button
            onClick={() => setActiveTab("info")}
            className={`pb-2.5 text-sm font-extrabold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === "info" ? "border-[#5D3FD3] text-[#5D3FD3]" : "border-transparent text-[#1E1B2E]/60"
            }`}
          >
            <Info className="w-4 h-4" />
            {t.infoTitle}
          </button>
        </div>

        {/* KONTEN MENU */}
        {activeTab === "menu" ? (
          loading ? (
            <div className="py-12 text-center text-sm font-medium text-[#5D3FD3]">Memuat menu Youfee...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {menu.map((item) => {
                const available = String(item.Tersedia).toUpperCase() === "YA";
                const disabled = !canOrderNow || !available;
                return (
                  <div
                    key={item.ID}
                    className="bg-white border border-[#E8E5D3] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition"
                  >
                    <div>
                      <div className="h-40 bg-[#A88AED]/15 relative flex items-center justify-center overflow-hidden">
                        <img
                          src={item.URL_Foto}
                          alt={getMenuName(item)}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                          className="w-full h-full object-cover"
                        />
                        <Sparkles className="w-8 h-8 text-[#A88AED]/50 absolute -z-0" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#CBD83B] text-[#262B05] shadow-xs">
                          {item.Harga_LE} LE
                        </span>
                      </div>
                      <div className="p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#5D3FD3]">
                          {item.Kategori}
                        </span>
                        <h3 className="text-base font-extrabold text-[#1E1B2E] mt-0.5">{getMenuName(item)}</h3>
                        <p className="text-xs text-[#1E1B2E]/75 mt-1.5 leading-relaxed">{getMenuDesc(item)}</p>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      <button
                        disabled={disabled}
                        onClick={() => openItemModal(item)}
                        className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition ${
                          disabled
                            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                            : "bg-[#CBD83B] text-[#262B05] hover:brightness-95 active:scale-[0.99]"
                        }`}
                      >
                        {!available ? t.soldOut : !canOrderNow ? t.closedBtn : t.add}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* KONTEN PANDUAN & INFO */
          <div className="space-y-4">
            <div className="bg-white border border-[#E8E5D3] rounded-2xl p-5 space-y-2.5">
              <h3 className="font-extrabold text-sm text-[#5D3FD3] flex items-center gap-2">
                <Clock className="w-4 h-4" /> {t.sopTitle}
              </h3>
              <ul className="text-xs space-y-2 text-[#1E1B2E]/85 list-disc ps-4 leading-relaxed">
                <li>{t.sop1}</li>
                <li>{t.sop2}</li>
                <li>{t.sop3}</li>
              </ul>
            </div>

            <div className="bg-white border border-[#E8E5D3] rounded-2xl p-5 space-y-2.5">
              <h3 className="font-extrabold text-sm text-[#5D3FD3] flex items-center gap-2">
                <MapPin className="w-4 h-4" /> {t.zoneTitle}
              </h3>
              <ul className="text-xs space-y-2 text-[#1E1B2E]/85 list-disc ps-4 leading-relaxed">
                <li>{t.zoneInfo1}</li>
                <li>{t.zoneInfo2}</li>
              </ul>
            </div>

            <div className="bg-white border border-[#E8E5D3] rounded-2xl p-5 space-y-2.5">
              <h3 className="font-extrabold text-sm text-[#5D3FD3] flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> {t.payTitle}
              </h3>
              <ul className="text-xs space-y-2 text-[#1E1B2E]/85 list-disc ps-4 leading-relaxed">
                <li>{t.payInfo1}</li>
                <li>{t.payInfo2}</li>
              </ul>
            </div>

            <div className="bg-white border border-[#E8E5D3] rounded-2xl p-5 space-y-2.5">
              <h3 className="font-extrabold text-sm text-[#5D3FD3] flex items-center gap-2">
                <ThermometerSun className="w-4 h-4" /> {t.storageTitle}
              </h3>
              <ul className="text-xs space-y-2 text-[#1E1B2E]/85 list-disc ps-4 leading-relaxed">
                <li>{t.storage1}</li>
                <li>{t.storage2}</li>
                <li>{t.storage3}</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* FLOATING CART BUTTON */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className="max-w-3xl mx-auto w-full bg-[#1E1B2E] text-white rounded-2xl px-5 py-3.5 shadow-xl flex items-center justify-between hover:bg-[#2c2842] transition"
          >
            <div className="flex items-center gap-3">
              <span className="bg-[#CBD83B] text-[#262B05] font-extrabold text-xs px-2.5 py-1 rounded-lg">
                {totalPortions}x
              </span>
              <span className="text-sm font-bold flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[#CBD83B]" />
                {t.cartTitle}
              </span>
            </div>
            <span className="text-sm font-extrabold text-[#CBD83B]">{subtotalLe} LE</span>
          </button>
        </div>
      )}

      {/* MODAL PILIH TOPPING */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#FFFEEC] w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-lg text-[#1E1B2E]">{getMenuName(selectedItem)}</h3>
                <p className="text-xs font-bold text-[#5D3FD3]">{selectedItem.Harga_LE} LE</p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-1.5 rounded-full bg-white border border-[#E8E5D3]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedItem.Tipe_Produk === "MARTABAK_PAKET" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>
                    {t.selectToppings} ({chosenToppings.length}/{selectedItem.Jumlah_Topping})
                  </span>
                </div>

                <p className="text-[11px] bg-[#A88AED]/15 text-[#1E1B2E] p-2.5 rounded-xl font-medium">
                  {Number(selectedItem.Jumlah_Topping) === 1 ? t.chocOnlyRule : t.wetRule}
                </p>

                {/* Basah & Kering */}
                {(["BASAH", "KERING"] as const).map((jenis) => (
                  <div key={jenis} className="space-y-1.5">
                    <p className="text-xs font-bold text-[#5D3FD3]">
                      {jenis === "BASAH" ? t.wetTopping : t.dryTopping}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {toppings
                        .filter((tp) => tp.Jenis === jenis && String(tp.Tersedia).toUpperCase() === "YA")
                        .map((tp) => {
                          const checked = chosenToppings.some((c) => c.ID === tp.ID);
                          const locked = Number(selectedItem.Jumlah_Topping) === 1;
                          return (
                            <button
                              key={tp.ID}
                              type="button"
                              disabled={locked}
                              onClick={() => toggleTopping(tp)}
                              className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
                                checked
                                  ? "bg-[#A88AED] text-white border-[#A88AED]"
                                  : "bg-white text-[#1E1B2E] border-[#E8E5D3]"
                              } ${locked ? "opacity-80 cursor-not-allowed" : ""}`}
                            >
                              <span>{getToppingName(tp)}</span>
                              {checked && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1E1B2E]">{t.noteLabel}</label>
              <textarea
                rows={2}
                value={itemNote}
                onChange={(e) => setItemNote(e.target.value)}
                placeholder={t.notePlaceholder}
                className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5 text-xs focus:outline-none focus:border-[#5D3FD3]"
              />
            </div>

            <button
              disabled={!isToppingValid}
              onClick={handleAddToCart}
              className={`w-full py-3 rounded-xl text-sm font-extrabold transition ${
                isToppingValid
                  ? "bg-[#CBD83B] text-[#262B05] hover:brightness-95"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              {t.addToCart}
            </button>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#FFFEEC] w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#1E1B2E]">{t.cartTitle}</h3>
              <button onClick={() => setIsCartOpen(false)} className="p-1.5 rounded-full bg-white border border-[#E8E5D3]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Daftar Item */}
            <div className="space-y-2.5">
              {cart.map((c) => (
                <div key={c.cartId} className="bg-white border border-[#E8E5D3] rounded-xl p-3 flex justify-between gap-3">
                  <div className="text-xs space-y-0.5">
                    <p className="font-extrabold text-[#1E1B2E]">{getMenuName(c.menu)}</p>
                    {c.toppings.length > 0 && (
                      <p className="text-[#5D3FD3] font-medium">
                        {c.toppings.map((tp) => getToppingName(tp)).join(", ")}
                      </p>
                    )}
                    {c.note && <p className="text-[#1E1B2E]/60 italic">"{c.note}"</p>}
                    <p className="font-bold pt-1">{Number(c.menu.Harga_LE) * c.qty} LE</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => updateQty(c.cartId, -1)}
                      className="w-7 h-7 rounded-lg bg-[#FFFEEC] border border-[#E8E5D3] flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-extrabold w-4 text-center">{c.qty}</span>
                    <button
                      onClick={() => updateQty(c.cartId, 1)}
                      className="w-7 h-7 rounded-lg bg-[#CBD83B] text-[#262B05] flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Form Checkout */}
            <form onSubmit={handleCheckout} className="space-y-3 text-xs">
              {orderMode === "PO" && (
                <div className="space-y-1">
                  <label className="font-bold text-[#5D3FD3]">{t.poScheduleLabel} *</label>
                  <input
                    type="datetime-local"
                    required
                    value={poSchedule}
                    onChange={(e) => setPoSchedule(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#A88AED] p-2.5"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">{t.customerName} *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold">{t.waNumber} *</label>
                  <input
                    type="tel"
                    required
                    placeholder="08xx / +20xx"
                    value={waNumber}
                    onChange={(e) => setWaNumber(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold">{t.deliveryZone} *</label>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value as "SEKITAR" | "DARASAH")}
                  className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5 font-medium"
                >
                  <option value="SEKITAR">{t.zoneNear}</option>
                  <option value="DARASAH">{t.zoneDarasah}</option>
                </select>
                {darasahInvalid && (
                  <p className="text-red-600 font-bold text-[11px] pt-1">{t.darasahError}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold">{t.addressLabel} *</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold">{t.sharelocLabel} {zone === "DARASAH" && "*"}</label>
                <input
                  type="url"
                  required={zone === "DARASAH"}
                  placeholder="https://maps.google.com/..."
                  value={shareloc}
                  onChange={(e) => setShareloc(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#E8E5D3] p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold">{t.paymentMethod} *</label>
                <div className="space-y-1.5">
                  {(
                    [
                      { val: "Tunai / Cash", label: t.payCash },
                      { val: "Transfer DANA", label: t.payDana },
                      { val: "Transfer SeaBank", label: t.paySeabank },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.val}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer ${
                        paymentMethod === opt.val ? "bg-[#A88AED]/15 border-[#A88AED]" : "bg-white border-[#E8E5D3]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === opt.val}
                        onChange={() => setPaymentMethod(opt.val)}
                      />
                      <span className="font-medium">{opt.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-[11px] text-[#1E1B2E]/65">{t.noQris}</p>
              </div>

              {/* Ringkasan Harga */}
              <div className="bg-white border border-[#E8E5D3] rounded-xl p-3.5 space-y-1.5">
                <div className="flex justify-between">
                  <span>{t.subtotal}</span>
                  <span className="font-bold">{subtotalLe} LE</span>
                </div>
                <div className="flex justify-between">
                  <span>{t.deliveryFee}</span>
                  <span className="font-bold">{zone === "DARASAH" ? "30 LE" : t.deliveryStandard}</span>
                </div>
                <div className="border-t border-[#E8E5D3] pt-2 flex justify-between text-sm font-extrabold">
                  <span>{t.total}</span>
                  <span className="text-[#5D3FD3]">{totalLe} LE</span>
                </div>
                {paymentMethod !== "Tunai / Cash" && (
                  <div className="flex justify-between text-[11px] text-[#1E1B2E]/75">
                    <span>
                      {t.estIdr} ({t.rateNote}: {kursIdr})
                    </span>
                    <span className="font-bold">Rp {estimasiIdr.toLocaleString("id-ID")}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || darasahInvalid}
                className={`w-full py-3.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition ${
                  isSubmitting || darasahInvalid
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-[#CBD83B] text-[#262B05] hover:brightness-95"
                }`}
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? t.submitting : t.checkoutBtn}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}