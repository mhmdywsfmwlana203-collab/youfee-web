"use client";

import React, { useEffect, useMemo, useState } from "react";

type Lang = "ID" | "EN" | "AR";
type OrderMode = "REGULER" | "PO";
type MainTab = "JAJANAN" | "CATERING" | "JASA";
type SnackTab = "MARTABAK" | "JAJANAN_PO";
type JasaSubKey = "KUCING" | "FOTOGRAFI";

interface Settings {
  status_toko?: string;
  po_aktif?: string;
  hari_buka?: string;
  jam_buka?: string;
  kurs_idr?: string | number;
  pesan_tutup?: string;
  wa_admin?: string;
  link_grup?: string;
}

interface MenuItem {
  ID: string;
  Kategori: string;
  Nama_ID: string;
  Nama_EN?: string;
  Nama_AR?: string;
  Deskripsi_ID?: string;
  Deskripsi_EN?: string;
  Deskripsi_AR?: string;
  Harga_LE: number | string;
  Tipe_Produk?: string;
  Jumlah_Topping?: number | string;
  Tersedia?: string;
  URL_Foto?: string;
  Detail_SOP?: string;
}

interface ToppingItem {
  ID: string;
  Nama_ID: string;
  Nama_EN?: string;
  Nama_AR?: string;
  Jenis: string;
  Tersedia?: string;
}

interface PanduanItem {
  ID: string;
  Tab_Kategori: string;
  Judul_Bar: string;
  Isi_Konten: string;
  Urutan?: number | string;
  Aktif?: string;
}

interface GaleriItem {
  ID: string;
  Tab_Kategori: string;
  Judul_Galeri: string;
  URL_Foto: string;
  Caption?: string;
  Aktif?: string;
}

interface FotografiPaketItem {
  ID: string;
  Tipe: string; // PAKET | ADD_ON
  Kategori?: string;
  Kelompok_Jasa?: string; // FOTOGRAFI | KUCING
  Nama_Paket: string;
  Durasi_Satuan?: string;
  Benefit_Rincian?: string;
  Harga_LE: number | string;
  Label?: string;
  Tersedia?: string;
  Catatan_Edit?: string;
  Tipe_Kucing?: string;
  Hari_Min?: string | number;
  Hari_Maks?: string | number;
}

interface KucingInfoItem {
  ID: string;
  Kelompok: string;
  Judul_ID?: string;
  Isi_ID?: string;
  Judul_EN?: string;
  Isi_EN?: string;
  Judul_AR?: string;
  Isi_AR?: string;
  Urutan?: string | number;
  Aktif?: string;
}

interface FotografiSopItem {
  ID: string;
  Kode_Bagian?: string;
  Judul_Bagian: string;
  Poin?: number | string;
  Judul_Poin: string;
  Isi_SOP: string;
  Aktif?: string;
}

interface FotografiProfilItem {
  ID: string;
  Bagian: string; // WHAT_IVE_DONE | TOOLS
  Kategori?: string;
  Judul: string;
  Subjudul_Atau_Peran?: string;
  Tahun_Atau_Keterangan?: string;
  Tampil?: string;
}

interface CartItem {
  cartKey: string;
  item: MenuItem;
  toppings: ToppingItem[];
  qty: number;
  priceLE: number;
}

const SCRIPT_URL = process.env.NEXT_PUBLIC_SCRIPT_URL || "";
const DELIVERY_AREAS = [
  { id: "ASYIR", label: "Asyir", fee: 10, minQty: 0 },
  { id: "TABBAH", label: "Tabbah", fee: 10, minQty: 0 },
  { id: "TSAMIN", label: "Tsamin", fee: 10, minQty: 0 },
  { id: "TASI", label: "Tasi", fee: 10, minQty: 0 },
  { id: "SABI", label: "Sabi", fee: 15, minQty: 0 },
  { id: "ABBAS", label: "Abbas", fee: 15, minQty: 0 },
  { id: "DARRASAH", label: "Darrasah & Bu'uts (Min. 4 porsi)", fee: 25, minQty: 4 }
];


const DEFAULT_PANDUAN: PanduanItem[] = [
  {
    ID: "PND-1",
    Tab_Kategori: "MARTABAK",
    Judul_Bar: "Panduan Pemesanan",
    Isi_Konten:
      "• Freshly baked (kurang lebih 1 jam): martabak dibuat langsung saat masuk pesanan. Waktu pembuatan sekitar satu jam di luar perjalanan tausil.\n• Perubahan toping hanya dapat dilakukan sebelum martabak masuk proses pemberian toping.\n• Melayani tausil area Tabbah, Asyir, Hay Tsamin, Hay Tasi', Hay Sabi', dan ongkir menyesuaikan akses pentausil menuju lokasi.\n• Khusus wilayah Darosah/Gamaliya biaya tausil 30 LE dengan minimal pemesanan 4 porsi.",
    Urutan: 1,
    Aktif: "YA"
  },
  {
    ID: "PND-2",
    Tab_Kategori: "MARTABAK",
    Judul_Bar: "Informasi Martabak",
    Isi_Konten:
      "• Pemesanan martabak 2 toping atau lebih wajib menyertakan minimal 1 toping basah.\n• Sedikit tips dari kami:\nSimpan di wadah kedap udara atau rapatkan kembali kotaknya agar martabak tidak kering / mengeras.\nPanaskan teflon dengan api kecil tanpa minyak dan margarin tambahan. Letakkan potongan martabak di atas teflon, tutup selama 1-2 menit agar panas merata.\nAngkat martabak dan siap dinikmati kembali dengan tekstur yang tetap empuk.",
    Urutan: 2,
    Aktif: "YA"
  },
  {
    ID: "PND-3",
    Tab_Kategori: "JAJANAN",
    Judul_Bar: "Panduan & Informasi Jajanan",
    Isi_Konten: "Informasi dan panduan pemesanan jajanan akan segera menyusul.",
    Urutan: 1,
    Aktif: "YA"
  },
  {
    ID: "PND-4",
    Tab_Kategori: "CATERING",
    Judul_Bar: "Panduan Catering Harian",
    Isi_Konten:
      "Panduan pemesanan, jadwal pengantaran, dan ketentuan catering harian akan segera dilengkapi di sini.",
    Urutan: 1,
    Aktif: "YA"
  },
  {
    ID: "PND-5",
    Tab_Kategori: "JASA_KUCING",
    Judul_Bar: "Panduan & SOP Titip Kucing",
    Isi_Konten:
      "Rincian syarat, fasilitas, dan SOP penitipan kucing menyusul. Silakan chat admin untuk info sementara dan ketersediaan slot.",
    Urutan: 1,
    Aktif: "YA"
  },
  {
    ID: "PND-6",
    Tab_Kategori: "JASA_FOTOGRAFI",
    Judul_Bar: "Panduan Jasa Fotografi",
    Isi_Konten:
      "Ketentuan booking, DP, jadwal sesi foto wisuda/traveling, dan pengiriman file akan dilengkapi di sini.",
    Urutan: 1,
    Aktif: "YA"
  }
];

const TEXT = {
  ID: {
    subtitle: "Aneka Jajanan, Catering & Jasa",
    open: "BUKA",
    closed: "TUTUP",
    location: "Tausil Only ",
    reguler: "Pesan Sekarang (Reguler)",
    po: "Pre-Order (PO)",
    tabs: {
      JAJANAN: "Aneka Jajanan",
      CATERING: "Catering",
      JASA: "Jasa"
    },
    tabHints: {
      JAJANAN: "Martabak & jajanan PO",
      CATERING: "Sop & menu harian",
      JASA: "Fotografi & titip kucing"
    },
    snackTabs: { MARTABAK: "Menu Martabak", JAJANAN_PO: "Jajanan PO" },
    jasaPrompt: "Pilih layanan jasa di bawah ini untuk melihat SOP, Price List & detail lainnya:",
    jasaKucingTitle: "Jasa Titip Kucing",
    jasaKucingDesc: "Penitipan kucing aman & terawat di area Nasr City • Klik untuk lihat SOP & harga",
    jasaFotoTitle: "Jasa Fotografi",
    jasaFotoDesc: "Wisuda, potret personal, grup, event & traveling • Klik untuk lihat SOP, paket & portofolio",
    sopFotoTitle: "Panduan & SOP Fotografi",
    profilFotoTitle: "Pengalaman & Tools Fotografer",
    paketUtamaTitle: "Daftar Paket Fotografi",
    addonTitle: "Add-On / Tambahan",
    packagesTab: "Paket",
    addonsTab: "Tambahan",
    selectPackage: "Pilih paket",
    photoOrderTitle: "Pesanan Fotografi",
    photoName: "Nama pemesan",
    photoDate: "Tanggal / jam sesi",
    photoLocation: "Lokasi sesi",
    photoNotes: "Catatan tambahan",
    sendPhotoOrder: "Lanjutkan pesanan via WhatsApp",
    chosen: "Dipilih",
    orderTotal: "Total sementara",
    kucingPackagesTitle: "Paket Jasa Titip Kucing",
    kucingTabs: { PAKET: "Tarif & Booking", FASILITAS: "Fasilitas", ADD_ON: "Layanan Tambahan", SYARAT: "Syarat Penitipan" },
    kucingNormal: "Kucing normal",
    kucingBirahi: "Kucing birahi aktif",
    kucingDays: "Lama penitipan (hari)",
    kucingCount: "Jumlah kucing",
    kucingName: "Nama pemesan",
    kucingDates: "Tanggal masuk dan keluar",
    kucingLocation: "Area / alamat penjemputan (opsional)",
    kucingNotes: "Catatan untuk admin (opsional)",
    kucingAddons: "Tambahkan layanan (opsional)",
    kucingSendOrder: "Lanjutkan booking via WhatsApp",
    kucingTotal: "Estimasi total",
    kucingRate: "Tarif per ekor / hari",
    kucingRateMissing: "Tarif untuk pilihan ini belum diisi. Hubungi admin.",
    kucingEstimatedNote: "Estimasi belum termasuk biaya transportasi aktual, belanja, atau biaya klinik jika berlaku.",
    kucingPackagesEmpty: "Paket akan tampil di sini setelah Anda mengisinya di tab Fotografi_Paket dengan Kategori KUCING.",
    priceListTitle: "Daftar Harga & Layanan",
    bookNowWa: "Booking / Tanya via WA",
    joinGroup: "Gabung Grup WhatsApp Youfee",
    loading: "Memuat data terbaru...",
    emptyMenu: "Belum ada item yang tersedia di kategori ini.",
    galleryHint: "Geser untuk melihat • Ketuk foto untuk memperbesar",
    galleryEmpty: "Foto belum tersedia. Cek link Google Drive di tab Galeri_Media.",
    chooseTopping: "Pilih Topping",
    addToCart: "+ Tambah",
    viewDetail: "Lihat Detail / Booking WA",
    askPrice: "Info / Tanya Harga",
    priceTbd: "Tanya Admin",
    unavailable: "Habis / Tidak Tersedia",
    closedBtn: "Sedang Tutup",
    closedNotice:
      "Pesanan reguler sedang tutup. Kamu tetap bisa melihat menu, ajukan PO, atau tanya layanan jasa via WA.",
    toppingTitle: "Pilih Topping Martabak",
    toppingHintSingle: "Paket 1 topping khusus Coklat.",
    toppingHintMulti: (n: number) =>
      `Pilih tepat ${n} topping (wajib minimal 1 topping basah: Coklat/Susu).`,
    wetBadge: "Basah",
    dryBadge: "Kering",
    confirmAdd: "Masukkan Keranjang",
    detailTitle: "Detail & Informasi Layanan",
    bookViaWa: "Booking / Tanya via WhatsApp",
    close: "Tutup",
    viewCart: "Lihat Keranjang",
    checkoutTitle: "Detail Pengiriman & Checkout",
    nameLabel: "Nama Pemesan",
    waLabel: "Nomor WhatsApp Aktif",
    areaLabel: "Wilayah Pengiriman",
    areaNasr: "Wilayah Sekitar (Ongkir menyesuaikan akses pentausil)",
    areaDarasah: "Darosah / Gamaliya (Min. 4 porsi, Ongkir 30 LE)",
    darasahWarning: "Khusus pengiriman Darosah/Gamaliya minimal 4 porsi makanan.",
    addressLabel: "Detail Alamat & Patokan Jelas (Wajib)",
    sharelocLabel: "Link Google Maps / Shareloc (Sangat disarankan)",
    poScheduleLabel: "Jadwal Antar PO (Tanggal & Jam)",
    notesLabel: "Catatan Tambahan (Opsional)",
    paymentLabel: "Metode Pembayaran (Belum melayani QRIS)",
    subtotal: "Subtotal",
    shipping: "Ongkir",
    total: "Total",
    estIdr: "Estimasi IDR",
    sendOrder: "Kirim Pesanan ke WhatsApp",
    sending: "Mengirim pesanan..."
  },
  EN: {
    subtitle: "Snacks, Catering & Services",
    open: "OPEN",
    closed: "CLOSED",
    location: "Delivery Only • Ujung Asyir (near Tabbah)",
    reguler: "Order Now (Regular)",
    po: "Pre-Order (PO)",
    tabs: {
      JAJANAN: "Snacks",
      CATERING: "Catering",
      JASA: "Services"
    },
    tabHints: {
      JAJANAN: "Martabak & pre-order snacks",
      CATERING: "Soups & daily meals",
      JASA: "Photography & cat boarding"
    },
    snackTabs: { MARTABAK: "Martabak Menu", JAJANAN_PO: "Snacks (Pre-Order)" },
    jasaPrompt: "Tap a service below to view SOP, Price List, and details:",
    jasaKucingTitle: "Cat Boarding Service",
    jasaKucingDesc: "Safe & caring cat boarding in Nasr City • Tap for SOP & rates",
    jasaFotoTitle: "Photography Service",
    jasaFotoDesc: "Graduation, portrait, group, event & travel • Tap for SOP, packages & portfolio",
    sopFotoTitle: "Photography SOP & Terms",
    profilFotoTitle: "Experience & Tools",
    paketUtamaTitle: "Photography Packages",
    addonTitle: "Add-Ons",
    packagesTab: "Packages",
    addonsTab: "Add-ons",
    selectPackage: "Choose package",
    photoOrderTitle: "Photography Order",
    photoName: "Customer name",
    photoDate: "Session date / time",
    photoLocation: "Session location",
    photoNotes: "Additional notes",
    sendPhotoOrder: "Continue order via WhatsApp",
    chosen: "Selected",
    orderTotal: "Estimated total",
    kucingPackagesTitle: "Cat Boarding Packages",
    kucingTabs: { PAKET: "Rates & Booking", FASILITAS: "Facilities", ADD_ON: "Add-ons", SYARAT: "Boarding Terms" },
    kucingNormal: "Normal cat",
    kucingBirahi: "Cat in active heat",
    kucingDays: "Boarding duration (days)",
    kucingCount: "Number of cats",
    kucingName: "Customer name",
    kucingDates: "Check-in and check-out dates",
    kucingLocation: "Pickup area / address (optional)",
    kucingNotes: "Notes for admin (optional)",
    kucingAddons: "Add services (optional)",
    kucingSendOrder: "Continue booking via WhatsApp",
    kucingTotal: "Estimated total",
    kucingRate: "Rate per cat / day",
    kucingRateMissing: "This rate has not been entered. Please contact the admin.",
    kucingEstimatedNote: "Estimate excludes actual transport, shopping, or clinic fees where applicable.",
    kucingPackagesEmpty: "Packages will appear here after you fill them in the Fotografi_Paket tab with Category KUCING.",
    priceListTitle: "Price List & Services",
    bookNowWa: "Book / Inquire via WA",
    joinGroup: "Join Youfee WhatsApp Group",
    loading: "Loading latest data...",
    emptyMenu: "No items available in this category yet.",
    galleryHint: "Swipe to browse • Tap photo to zoom",
    galleryEmpty: "No photos available yet.",
    chooseTopping: "Choose Toppings",
    addToCart: "+ Add",
    viewDetail: "View Details / Book via WA",
    askPrice: "Info / Ask Price",
    priceTbd: "Ask Admin",
    unavailable: "Out of Stock",
    closedBtn: "Currently Closed",
    closedNotice:
      "Regular orders are currently closed. You can still browse, place a Pre-Order, or inquire about services via WA.",
    toppingTitle: "Choose Martabak Toppings",
    toppingHintSingle: "1-topping package is Chocolate only.",
    toppingHintMulti: (n: number) =>
      `Select exactly ${n} toppings (at least 1 wet topping required: Chocolate/Milk).`,
    wetBadge: "Wet",
    dryBadge: "Dry",
    confirmAdd: "Add to Cart",
    detailTitle: "Service Details & Info",
    bookViaWa: "Book / Inquire via WhatsApp",
    close: "Close",
    viewCart: "View Cart",
    checkoutTitle: "Delivery & Checkout Details",
    nameLabel: "Full Name",
    waLabel: "Active WhatsApp Number",
    areaLabel: "Delivery Area",
    areaNasr: "Nearby Areas (Standard courier rate)",
    areaDarasah: "Darosah / Gamaliya (Min. 4 portions, 30 LE fee)",
    darasahWarning: "Darosah/Gamaliya delivery requires a minimum of 4 food portions.",
    addressLabel: "Full Address & Clear Landmark (Required)",
    sharelocLabel: "Google Maps / Share Location Link",
    poScheduleLabel: "Pre-Order Delivery Date & Time",
    notesLabel: "Additional Notes (Optional)",
    paymentLabel: "Payment Method (No QRIS)",
    subtotal: "Subtotal",
    shipping: "Delivery Fee",
    total: "Total",
    estIdr: "Est. IDR",
    sendOrder: "Send Order via WhatsApp",
    sending: "Submitting order..."
  },
  AR: {
    subtitle: "وجبات خفيفة، كاترينج وخدمات",
    open: "مفتوح",
    closed: "مغلق",
    location: "توصيل فقط • أوجونج عشير (قرب التبة)",
    reguler: "اطلب الآن (عادي)",
    po: "طلب مسبق (PO)",
    tabs: {
      JAJANAN: "وجبات خفيفة",
      CATERING: "كاترينج",
      JASA: "خدمات"
    },
    tabHints: {
      JAJANAN: "مرتَبَك ووجبات حسب الطلب",
      CATERING: "حساء ووجبات يومية",
      JASA: "التصوير وإيواء القطط"
    },
    snackTabs: { MARTABAK: "قائمة المرتبك", JAJANAN_PO: "وجبات حسب الطلب" },
    jasaPrompt: "اضغط على الخدمة أدناه لعرض الشروط وقائمة الأسعار:",
    jasaKucingTitle: "فندقة ورعاية القطط",
    jasaKucingDesc: "إيواء ورعاية آمنة للقطط في مدينة نصر • اضغط للتفاصيل والأسعار",
    jasaFotoTitle: "خدمات التصوير الفوتوغرافي",
    jasaFotoDesc: "تصوير التخرج، بورتريه، فعاليات ورحلات • اضغط للباقات والأعمال",
    sopFotoTitle: "شروط وإرشادات التصوير",
    profilFotoTitle: "الخبرات والأدوات",
    paketUtamaTitle: "باقات التصوير",
    addonTitle: "إضافات اختيارية",
    packagesTab: "الباقات",
    addonsTab: "إضافات",
    selectPackage: "اختر باقة",
    photoOrderTitle: "طلب تصوير",
    photoName: "اسم العميل",
    photoDate: "تاريخ / وقت الجلسة",
    photoLocation: "موقع الجلسة",
    photoNotes: "ملاحظات إضافية",
    sendPhotoOrder: "متابعة الطلب عبر واتساب",
    chosen: "تم الاختيار",
    orderTotal: "الإجمالي التقريبي",
    kucingPackagesTitle: "باقات إيواء القطط",
    kucingTabs: { PAKET: "الأسعار والحجز", FASILITAS: "المرافق", ADD_ON: "خدمات إضافية", SYARAT: "شروط الإيواء" },
    kucingNormal: "قطة عادية",
    kucingBirahi: "قطة في فترة الشبق",
    kucingDays: "مدة الإقامة (أيام)",
    kucingCount: "عدد القطط",
    kucingName: "اسم العميل",
    kucingDates: "تاريخ الدخول والخروج",
    kucingLocation: "منطقة / عنوان التوصيل (اختياري)",
    kucingNotes: "ملاحظات للإدارة (اختياري)",
    kucingAddons: "خدمات إضافية (اختياري)",
    kucingSendOrder: "متابعة الحجز عبر واتساب",
    kucingTotal: "الإجمالي التقريبي",
    kucingRate: "السعر لكل قطة / يوم",
    kucingRateMissing: "لم يتم إدخال سعر لهذا الاختيار. يرجى التواصل مع الإدارة.",
    kucingEstimatedNote: "لا يشمل التقدير تكاليف النقل أو المشتريات أو العيادة عند الاقتضاء.",
    kucingPackagesEmpty: "ستظهر الباقات هنا بعد إدخالها في علامة التبويب Fotografi_Paket ضمن الفئة KUCING.",
    priceListTitle: "قائمة الأسعار والخدمات",
    bookNowWa: "حجز / استفسار عبر واتساب",
    joinGroup: "انضم إلى مجموعة واتساب يوفي",
    loading: "جاري تحميل البيانات...",
    emptyMenu: "لا توجد عناصر متاحة في هذا القسم حالياً.",
    galleryHint: "اسحب للمشاهدة • اضغط على الصورة للتكبير",
    galleryEmpty: "لا توجد صور متاحة حالياً.",
    chooseTopping: "اختر الإضافات",
    addToCart: "+ إضافة",
    viewDetail: "التفاصيل / حجز واتساب",
    askPrice: "استفسار عن السعر",
    priceTbd: "اسأل الإدارة",
    unavailable: "غير متوفر",
    closedBtn: "مغلق حالياً",
    closedNotice:
      "الطلبات العادية مغلقة حالياً. يمكنك تصفح القائمة، الطلب المسبق، أو الاستفسار عن الخدمات عبر واتساب.",
    toppingTitle: "اختر إضافات المرتبك",
    toppingHintSingle: "باقة إضافة واحدة خاصة بالشوكولاتة فقط.",
    toppingHintMulti: (n: number) =>
      `اختر ${n} إضافات بالضبط (يجب اختيار إضافة رطبة واحدة على الأقل: شوكولاتة/حليب).`,
    wetBadge: "رطب",
    dryBadge: "جاف",
    confirmAdd: "إضافة إلى السلة",
    detailTitle: "تفاصيل الخدمة والشروط",
    bookViaWa: "حجز / استفسار عبر واتساب",
    close: "إغلاق",
    viewCart: "عرض السلة",
    checkoutTitle: "تفاصيل التوصيل والدفع",
    nameLabel: "الاسم",
    waLabel: "رقم الواتساب",
    areaLabel: "منطقة التوصيل",
    areaNasr: "المناطق المجاورة (حسب تسعيرة المندوب)",
    areaDarasah: "الدراسة / الجمالية (الحد الأدنى 4 حصص، توصيل 30 جنيه)",
    darasahWarning: "توصيل الدراسة يتطلب 4 حصص على الأقل.",
    addressLabel: "العنوان بالتفصيل وأقرب علامة واضحة",
    sharelocLabel: "رابط الموقع على خرائط جوجل",
    poScheduleLabel: "موعد التوصيل المطلوب (التاريخ والوقت)",
    notesLabel: "ملاحظات إضافية (اختياري)",
    paymentLabel: "طريقة الدفع (لا يتوفر QRIS حالياً)",
    subtotal: "المجموع الفرعي",
    shipping: "رسوم التوصيل",
    total: "الإجمالي",
    estIdr: "التقدير بالروبية",
    sendOrder: "إرسال الطلب عبر واتساب",
    sending: "جاري إرسال الطلب..."
  }
};

function parsePriceLE(val: number | string | undefined): number {
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  if (!val) return 0;
  const cleaned = String(val).replace(/\./g, "").replace(/,/g, "").replace(/[^0-9]/g, "");
  return Number(cleaned) || 0;
}

function getItemGroup(item: MenuItem): MainTab {
  const cat = String(item.Kategori || "").toLowerCase();
  const tipe = String(item.Tipe_Produk || "").toUpperCase();

  if (cat.includes("martabak") || tipe === "MARTABAK_PAKET") return "JAJANAN";
  if (cat.includes("catering")) return "CATERING";
  if (cat.includes("jasa") || cat.includes("kucing") || cat.includes("foto") || tipe === "JASA_WA") {
    return "JASA";
  }
  return "JAJANAN";
}

function getSnackGroup(item: MenuItem): SnackTab {
  const cat = String(item.Kategori || "").toLowerCase();
  const tipe = String(item.Tipe_Produk || "").toUpperCase();
  return cat.includes("martabak") || tipe === "MARTABAK_PAKET" ? "MARTABAK" : "JAJANAN_PO";
}

function getServicePackageGroup(item: FotografiPaketItem): "FOTOGRAFI" | "KUCING" {
  const group = String(item.Kelompok_Jasa || "").trim().toUpperCase();
  if (group === "KUCING") return "KUCING";
  if (group === "FOTOGRAFI") return "FOTOGRAFI";
  return String(item.Kategori || "").toUpperCase().includes("KUCING") ? "KUCING" : "FOTOGRAFI";
}

function matchesKucingType(pkg: FotografiPaketItem, kucingType: "NORMAL" | "BIRAHI"): boolean {
  const raw = String(pkg.Tipe_Kucing || pkg.Nama_Paket || "").toUpperCase();
  const isBirahi = raw.includes("BIRAHI") || raw.includes("HEAT") || raw.includes("ESTRUS");
  if (kucingType === "BIRAHI") return isBirahi;
  return raw.includes("NORMAL") || raw.includes("REGULER") || raw.includes("BIASA") || raw.includes("STANDAR") || !isBirahi;
}

function parseDayBound(val: string | number | undefined, fallback: number): number {
  if (typeof val === "number") return Number.isFinite(val) && val > 0 ? val : fallback;
  if (val === undefined || val === null) return fallback;
  const cleaned = String(val).trim();
  if (!cleaned || cleaned === "-") return fallback;
  const match = cleaned.match(/\d+/);
  if (!match) return fallback;
  const num = Number(match[0]);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

export default function YoufeePage() {
  const [lang, setLang] = useState<Lang>("ID");
  const [orderMode, setOrderMode] = useState<OrderMode>("REGULER");
  const [activeTab, setActiveTab] = useState<MainTab>("JAJANAN");
  const [activeSnackTab, setActiveSnackTab] = useState<SnackTab>("MARTABAK");
  const [selectedJasa, setSelectedJasa] = useState<JasaSubKey | null>(null);
  const [fotoPriceTab, setFotoPriceTab] = useState<"PAKET" | "ADD_ON">("PAKET");
  const [selectedFotoPackageId, setSelectedFotoPackageId] = useState("");
  const [selectedFotoAddOns, setSelectedFotoAddOns] = useState<Record<string, number>>({});
  const [fotoOrderName, setFotoOrderName] = useState("");
  const [fotoOrderDate, setFotoOrderDate] = useState("");
  const [fotoOrderLocation, setFotoOrderLocation] = useState("");
  const [fotoOrderNotes, setFotoOrderNotes] = useState("");
  const [kucingPriceTab, setKucingPriceTab] = useState<"PAKET" | "FASILITAS" | "ADD_ON" | "SYARAT">("PAKET");
  const [kucingType, setKucingType] = useState<"NORMAL" | "BIRAHI">("NORMAL");
  const [kucingDays, setKucingDays] = useState(1);
  const [kucingDaysInput, setKucingDaysInput] = useState("1");
  const [kucingCount, setKucingCount] = useState(1);
  const [kucingCountInput, setKucingCountInput] = useState("1");
  const [kucingOrderName, setKucingOrderName] = useState("");
  const [kucingOrderDates, setKucingOrderDates] = useState("");
  const [kucingOrderLocation, setKucingOrderLocation] = useState("");
  const [kucingOrderNotes, setKucingOrderNotes] = useState("");
  const [selectedKucingAddOns, setSelectedKucingAddOns] = useState<Record<string, number>>({});

  const [settings, setSettings] = useState<Settings>({});
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [toppings, setToppings] = useState<ToppingItem[]>([]);
  const [panduanList, setPanduanList] = useState<PanduanItem[]>(DEFAULT_PANDUAN);
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);
  const [fotografiPaket, setFotografiPaket] = useState<FotografiPaketItem[]>([]);
  const [fotografiSop, setFotografiSop] = useState<FotografiSopItem[]>([]);
  const [fotografiProfil, setFotografiProfil] = useState<FotografiProfilItem[]>([]);
  const [kucingInfo, setKucingInfo] = useState<KucingInfoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [logoError, setLogoError] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [introClosing, setIntroClosing] = useState<boolean>(false);

  // Accordion & Galeri states
  const [openBars, setOpenBars] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomImage, setZoomImage] = useState<{ src: string; caption?: string } | null>(null);

  // Modals
  const [toppingModalItem, setToppingModalItem] = useState<MenuItem | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<ToppingItem[]>([]);
  const [detailModalItem, setDetailModalItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  // Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerWa, setCustomerWa] = useState("");
   const [area, setArea] = useState<string>("ASYIR");
  const [address, setAddress] = useState("");
  const [shareloc, setShareloc] = useState("");
  const [poSchedule, setPoSchedule] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Tunai / Cash (Siapkan Uang Pas)");
  const [submitting, setSubmitting] = useState(false);

  const t = TEXT[lang];
  const isRtl = lang === "AR";

  useEffect(() => {
    const closeTimer = window.setTimeout(() => setIntroClosing(true), 1300);
    const hideTimer = window.setTimeout(() => setShowIntro(false), 1850);
    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!SCRIPT_URL) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(SCRIPT_URL);
        const data = await res.json();
        setSettings(data.settings || {});
        setMenu(Array.isArray(data.menu) ? data.menu : []);
        setToppings(Array.isArray(data.toppings) ? data.toppings : []);

        if (Array.isArray(data.panduan) && data.panduan.length > 0) {
          setPanduanList(data.panduan);
        }
        if (Array.isArray(data.galeri)) {
          setGaleriList(data.galeri);
        }
        if (Array.isArray(data.fotografiPaket)) {
          setFotografiPaket(data.fotografiPaket);
        }
        if (Array.isArray(data.fotografiSop)) {
          setFotografiSop(data.fotografiSop);
        }
        if (Array.isArray(data.fotografiProfil)) {
          setFotografiProfil(data.fotografiProfil);
        }
        if (Array.isArray(data.kucingInfo)) setKucingInfo(data.kucingInfo);
      } catch (err) {
        console.error("Gagal memuat data Youfee:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const isStoreOpen = String(settings.status_toko || "BUKA").toUpperCase() === "BUKA";
  const isPoEnabled = String(settings.po_aktif || "YA").toUpperCase() === "YA";
  const kursIdr = Number(settings.kurs_idr) || 330;
  const waAdmin = useMemo(() => {
    const raw = String(settings.wa_admin || "").replace(/[^0-9]/g, "");
    if (!raw) return "6282124859504";
    if (raw.startsWith("0")) return `62${raw.slice(1)}`;
    return raw;
  }, [settings.wa_admin]);

  const openWhatsApp = (message: string) => {
    const url = `https://wa.me/${waAdmin}?text=${encodeURIComponent(message)}`;
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = url;
    }
  };
  const canOrderFood = orderMode === "PO" ? isPoEnabled : isStoreOpen;

  const toggleBar = (key: string) => {
    setOpenBars((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Helper filter Panduan berdasarkan Tab_Kategori
  const getPanduanFor = (targetKeys: string[]) => {
    const upperKeys = targetKeys.map((k) => k.toUpperCase());
    return panduanList
      .filter(
        (p) =>
          upperKeys.includes(String(p.Tab_Kategori || "").toUpperCase().trim()) &&
          String(p.Aktif || "YA").toUpperCase() === "YA"
      )
      .sort((a, b) => (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99));
  };

  // Helper filter Galeri berdasarkan Tab_Kategori
  const getGalleriesFor = (targetKeys: string[]) => {
    const upperKeys = targetKeys.map((k) => k.toUpperCase());
    const groups: Record<string, GaleriItem[]> = {};
    galeriList
      .filter(
        (g) =>
          upperKeys.includes(String(g.Tab_Kategori || "").toUpperCase().trim()) &&
          String(g.Aktif || "YA").toUpperCase() === "YA" &&
          Boolean(g.URL_Foto)
      )
      .forEach((g) => {
        const title = g.Judul_Galeri || "Galeri";
        if (!groups[title]) groups[title] = [];
        groups[title].push(g);
      });
    return Object.entries(groups);
  };

  const activePanduan = useMemo(
    () =>
      activeTab === "JASA"
        ? []
        : getPanduanFor(
            activeTab === "JAJANAN"
              ? activeSnackTab === "MARTABAK"
                ? ["MARTABAK"]
                : ["JAJANAN"]
              : [activeTab]
          ),
    [panduanList, activeTab, activeSnackTab]
  );

  const activeGalleries = useMemo(
    () =>
      activeTab === "JASA"
        ? []
        : getGalleriesFor(
            activeTab === "JAJANAN"
              ? activeSnackTab === "MARTABAK"
                ? ["MARTABAK"]
                : ["JAJANAN"]
              : [activeTab]
          ),
    [galeriList, activeTab, activeSnackTab]
  );

  // Data khusus Jasa Titip Kucing
  const kucingPanduan = useMemo(() => {
    const byKey = getPanduanFor(["JASA_KUCING", "TITIP_KUCING"]);
    if (byKey.length > 0) return byKey;
    return panduanList.filter(
      (p) =>
        String(p.Tab_Kategori || "").toUpperCase() === "JASA" &&
        String(p.Judul_Bar || "").toLowerCase().includes("kucing") &&
        String(p.Aktif || "YA").toUpperCase() === "YA"
    );
  }, [panduanList]);

  const kucingGalleries = useMemo(
    () => getGalleriesFor(["JASA_KUCING", "TITIP_KUCING"]),
    [galeriList]
  );

  const kucingPackages = useMemo(
    () =>
      fotografiPaket.filter(
        (p) =>
          String(p.Tipe || "").toUpperCase() === "PAKET" &&
          getServicePackageGroup(p) === "KUCING" &&
          String(p.Tersedia || "YA").toUpperCase() === "YA" &&
          String(p.Nama_Paket || "").trim()
      ),
    [fotografiPaket]
  );

  const kucingAddOns = useMemo(
    () =>
      fotografiPaket.filter(
        (p) =>
          String(p.Tipe || "").toUpperCase() === "ADD_ON" &&
          getServicePackageGroup(p) === "KUCING" &&
          String(p.Tersedia || "YA").toUpperCase() === "YA" &&
          String(p.Nama_Paket || "").trim()
      ),
    [fotografiPaket]
  );

  const matchingKucingPackages = useMemo(
    () => kucingPackages.filter((pkg) => matchesKucingType(pkg, kucingType)),
    [kucingPackages, kucingType]
  );

  const selectedKucingRate = useMemo(() => {
    if (matchingKucingPackages.length === 0) return null;
    const exactMatch = matchingKucingPackages.find((pkg) => {
      const minDays = parseDayBound(pkg.Hari_Min, 1);
      const maxDays = parseDayBound(pkg.Hari_Maks, Infinity);
      return kucingDays >= minDays && kucingDays <= maxDays;
    });
    if (exactMatch) return exactMatch;

    // Fallback ke tier durasi tertinggi jika jumlah hari melebihi batas paket, atau paket pertama yang cocok
    const sortedByMin = [...matchingKucingPackages].sort(
      (a, b) => parseDayBound(b.Hari_Min, 1) - parseDayBound(a.Hari_Min, 1)
    );
    return sortedByMin.find((pkg) => kucingDays >= parseDayBound(pkg.Hari_Min, 1)) || matchingKucingPackages[0];
  }, [matchingKucingPackages, kucingDays]);

  const updateKucingDays = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(365, Math.floor(nextVal) || 1));
    setKucingDays(clamped);
    setKucingDaysInput(String(clamped));
  };

  const updateKucingCount = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(50, Math.floor(nextVal) || 1));
    setKucingCount(clamped);
    setKucingCountInput(String(clamped));
  };

  const setKucingAddOnQuantity = (id: string, quantity: number) => {
    setSelectedKucingAddOns((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, 99);
      return next;
    });
  };
  const kucingBoardingTotal = selectedKucingRate ? parsePriceLE(selectedKucingRate.Harga_LE) * kucingDays * kucingCount : 0;
  const kucingAddOnTotal = kucingAddOns.reduce((sum, addon) => sum + parsePriceLE(addon.Harga_LE) * (selectedKucingAddOns[addon.ID] || 0), 0);
  const kucingOrderTotal = kucingBoardingTotal + kucingAddOnTotal;
  const kucingInfoGroup = kucingInfo.filter((item) => String(item.Kelompok || "").toUpperCase() === kucingPriceTab && String(item.Aktif || "YA").toUpperCase() === "YA").sort((a, b) => (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99));

  // Data khusus Jasa Fotografi
  const fotoPanduan = useMemo(() => {
    const byKey = getPanduanFor(["JASA_FOTOGRAFI", "FOTOGRAFI"]);
    if (byKey.length > 0) return byKey;
    return panduanList.filter(
      (p) =>
        String(p.Tab_Kategori || "").toUpperCase() === "JASA" &&
        String(p.Judul_Bar || "").toLowerCase().includes("foto") &&
        String(p.Aktif || "YA").toUpperCase() === "YA"
    );
  }, [panduanList]);

  const fotoGalleries = useMemo(() => {
    const byKey = getGalleriesFor(["JASA_FOTOGRAFI", "FOTOGRAFI"]);
    if (byKey.length > 0) return byKey;
    return getGalleriesFor(["JASA"]);
  }, [galeriList]);

  const fotoSopGrouped = useMemo(() => {
    const groups: Record<string, FotografiSopItem[]> = {};
    fotografiSop
      .filter((s) => String(s.Aktif || "YA").toUpperCase() === "YA")
      .forEach((s) => {
        const label = s.Kode_Bagian ? `${s.Kode_Bagian}. ${s.Judul_Bagian}` : s.Judul_Bagian;
        if (!groups[label]) groups[label] = [];
        groups[label].push(s);
      });
    return Object.entries(groups);
  }, [fotografiSop]);

  const fotoPaketUtama = useMemo(
    () =>
      fotografiPaket.filter(
        (p) =>
          String(p.Tipe || "").toUpperCase() === "PAKET" &&
          String(p.Tersedia || "YA").toUpperCase() === "YA" &&
          getServicePackageGroup(p) === "FOTOGRAFI" &&
          String(p.Nama_Paket || "").trim()
      ),
    [fotografiPaket]
  );

  const fotoAddOns = useMemo(
    () =>
      fotografiPaket.filter(
        (p) =>
          String(p.Tipe || "").toUpperCase() === "ADD_ON" &&
          String(p.Tersedia || "YA").toUpperCase() === "YA" &&
          getServicePackageGroup(p) === "FOTOGRAFI" &&
          String(p.Nama_Paket || "").trim()
      ),
    [fotografiPaket]
  );

  const selectedFotoPackage = fotoPaketUtama.find((p) => p.ID === selectedFotoPackageId) || null;
  const fotoOrderTotal =
    (selectedFotoPackage ? parsePriceLE(selectedFotoPackage.Harga_LE) : 0) +
    fotoAddOns.reduce(
      (sum, addon) => sum + parsePriceLE(addon.Harga_LE) * (selectedFotoAddOns[addon.ID] || 0),
      0
    );

  const fotoProfilExp = useMemo(
    () =>
      fotografiProfil.filter(
        (p) =>
          String(p.Bagian || "").toUpperCase() === "WHAT_IVE_DONE" &&
          String(p.Tampil || "YA").toUpperCase() === "YA"
      ),
    [fotografiProfil]
  );

  const fotoProfilTools = useMemo(
    () =>
      fotografiProfil.filter(
        (p) =>
          String(p.Bagian || "").toUpperCase() === "TOOLS" &&
          String(p.Tampil || "YA").toUpperCase() === "YA"
      ),
    [fotografiProfil]
  );

  const fotoFallbackMenu = useMemo(
    () =>
      menu.filter(
        (item) =>
          String(item.Kategori || "").toLowerCase().includes("foto") ||
          String(item.Nama_ID || "").toLowerCase().includes("foto")
      ),
    [menu]
  );

  const filteredMenu = useMemo(() => {
    return menu.filter(
      (item) =>
        getItemGroup(item) === activeTab &&
        (activeTab !== "JAJANAN" || getSnackGroup(item) === activeSnackTab)
    );
  }, [menu, activeTab, activeSnackTab]);

  const availableToppings = useMemo(
    () => toppings.filter((top) => String(top.Tersedia || "YA").toUpperCase() === "YA"),
    [toppings]
  );

  const getItemName = (item: MenuItem) => {
    if (lang === "EN" && item.Nama_EN) return item.Nama_EN;
    if (lang === "AR" && item.Nama_AR) return item.Nama_AR;
    return item.Nama_ID;
  };

  const getItemDesc = (item: MenuItem) => {
    if (lang === "EN" && item.Deskripsi_EN) return item.Deskripsi_EN;
    if (lang === "AR" && item.Deskripsi_AR) return item.Deskripsi_AR;
    return item.Deskripsi_ID || "";
  };

  const getToppingName = (top: ToppingItem) => {
    if (lang === "EN" && top.Nama_EN) return top.Nama_EN;
    if (lang === "AR" && top.Nama_AR) return top.Nama_AR;
    return top.Nama_ID;
  };

  const totalQty = cart.reduce((sum, c) => sum + c.qty, 0);
  const subtotalLE = cart.reduce((sum, c) => sum + c.priceLE * c.qty, 0);
  const selectedAreaObj =
    DELIVERY_AREAS.find((a) => a.id === area) || DELIVERY_AREAS[0];
  const shippingLE = selectedAreaObj.fee;
  const totalLE = subtotalLE + shippingLE;
  const estIDR = totalLE * kursIdr;
  const darasahInvalid =
    selectedAreaObj.minQty > 0 && totalQty < selectedAreaObj.minQty;


  const openToppingModal = (item: MenuItem) => {
    const reqCount = Number(item.Jumlah_Topping) || 1;
    if (reqCount === 1) {
      const choco = availableToppings.find(
        (tp) => tp.Nama_ID.toLowerCase().includes("coklat") || tp.ID === "TOP-1"
      );
      setSelectedToppings(choco ? [choco] : []);
    } else if (reqCount >= availableToppings.length) {
      setSelectedToppings(availableToppings.slice(0, reqCount));
    } else {
      setSelectedToppings([]);
    }
    setToppingModalItem(item);
  };

  const toggleTopping = (top: ToppingItem) => {
    if (!toppingModalItem) return;
    const maxCount = Number(toppingModalItem.Jumlah_Topping) || 1;
    if (maxCount === 1) return;

    const exists = selectedToppings.some((x) => x.ID === top.ID);
    if (exists) {
      setSelectedToppings(selectedToppings.filter((x) => x.ID !== top.ID));
    } else if (selectedToppings.length < maxCount) {
      setSelectedToppings([...selectedToppings, top]);
    }
  };

  const isToppingValid = useMemo(() => {
    if (!toppingModalItem) return false;
    const reqCount = Number(toppingModalItem.Jumlah_Topping) || 1;
    if (selectedToppings.length !== reqCount) return false;
    if (reqCount >= 2) {
      return selectedToppings.some((tp) => String(tp.Jenis || "").toUpperCase() === "BASAH");
    }
    return true;
  }, [toppingModalItem, selectedToppings]);

  const addItemToCart = (item: MenuItem, chosenToppings: ToppingItem[] = []) => {
    const price = parsePriceLE(item.Harga_LE);
    const topIds = chosenToppings
      .map((x) => x.ID)
      .sort()
      .join("-");
    const cartKey = `${item.ID}__${topIds}`;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.cartKey === cartKey);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [...prev, { cartKey, item, toppings: chosenToppings, qty: 1, priceLE: price }];
    });
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const openWaDirect = (serviceLabel: string) => {
    const msg =
      lang === "EN"
        ? `Hello Youfee Admin, I would like to inquire/book: *${serviceLabel}*. Could you share more details & availability?`
        : lang === "AR"
        ? `مرحباً إدارة يوفي، أود الاستفسار أو الحجز لخدمة: *${serviceLabel}*. هل يمكن تزويدي بالتفاصيل والمواعيد المتاحة؟`
        : `Halo Admin Youfee, saya ingin tanya/booking untuk: *${serviceLabel}*. Boleh minta info rincian & ketersediaan jadwalnya?`;

    openWhatsApp(msg);
  };

  const sendKucingOrder = () => {
    const selectedAddOns = kucingAddOns.filter((item) => (selectedKucingAddOns[item.ID] || 0) > 0);
    const addOnLines = selectedAddOns.map((item) => {
      const qty = selectedKucingAddOns[item.ID];
      const lineTotal = (parsePriceLE(item.Harga_LE) * qty).toLocaleString("id-ID");
      return `• *${item.Nama_Paket}* (x${qty}) — ${lineTotal} LE${item.Benefit_Rincian ? ` (${item.Benefit_Rincian})` : ""}`;
    });
    const typeLabel = kucingType === "NORMAL" ? t.kucingNormal : t.kucingBirahi;

    const message = [
      `*BOOKING ${t.jasaKucingTitle.toUpperCase()}*`,
      "",
      "*Data Pemesan*",
      `👤 Nama: ${kucingOrderName.trim() || "-"}`,
      kucingOrderDates.trim() ? `📅 Tanggal masuk-keluar: ${kucingOrderDates.trim()}` : null,
      kucingOrderLocation.trim() ? `📍 Area / alamat: ${kucingOrderLocation.trim()}` : null,
      "",
      "*Detail Penitipan*",
      `🐱 Jenis kucing: *${typeLabel}*`,
      `🔢 Jumlah: *${kucingCount} ekor* • Durasi: *${kucingDays} hari*`,
      selectedKucingRate
        ? `💰 Tarif: ${parsePriceLE(selectedKucingRate.Harga_LE).toLocaleString("id-ID")} LE/ekor/hari${selectedKucingRate.Durasi_Satuan ? ` (${selectedKucingRate.Durasi_Satuan})` : ""}`
        : "💰 Tarif: Konfirmasi admin",
      selectedKucingRate ? `• Subtotal penitipan: ${kucingBoardingTotal.toLocaleString("id-ID")} LE` : null,
      "",
      addOnLines.length ? `*Layanan Tambahan*\n${addOnLines.join("\n")}` : "Layanan tambahan: -",
      "",
      selectedKucingRate
        ? `*ESTIMASI TOTAL: ${kucingOrderTotal.toLocaleString("id-ID")} LE*`
        : "*ESTIMASI TOTAL: Menunggu konfirmasi admin*",
      kucingOrderNotes.trim() ? `📝 Catatan: ${kucingOrderNotes.trim()}` : null,
      "",
      "Biaya aktual transportasi/belanja dan biaya klinik (jika ada) dikonfirmasi terpisah.",
      "Mohon konfirmasi slot dan total akhir booking."
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    openWhatsApp(message);
  };

  const setFotoAddOnQuantity = (id: string, quantity: number) => {
    setSelectedFotoAddOns((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, 99);
      return next;
    });
  };

  const sendFotoOrderToWhatsapp = () => {
    if (!selectedFotoPackage) return;
    const packagePrice = parsePriceLE(selectedFotoPackage.Harga_LE);
    const addonLines = fotoAddOns
      .filter((addon) => (selectedFotoAddOns[addon.ID] || 0) > 0)
      .map((addon) => {
        const quantity = selectedFotoAddOns[addon.ID];
        const lineTotal = parsePriceLE(addon.Harga_LE) * quantity;
        return `• *${addon.Nama_Paket}* (x${quantity}) — ${lineTotal.toLocaleString("id-ID")} LE`;
      });
    const message = [
      "*BOOKING JASA FOTOGRAFI YOUFEE*",
      "",
      "*Detail Paket*",
      `📸 Paket: *${selectedFotoPackage.Nama_Paket}* — ${packagePrice.toLocaleString("id-ID")} LE`,
      selectedFotoPackage.Durasi_Satuan ? `⏱️ Durasi: ${selectedFotoPackage.Durasi_Satuan}` : null,
      addonLines.length ? `\n*Add-On*\n${addonLines.join("\n")}` : null,
      "",
      "*Data Sesi*",
      fotoOrderName.trim() ? `👤 Nama: ${fotoOrderName.trim()}` : null,
      fotoOrderDate.trim() ? `📅 Tanggal/jam: ${fotoOrderDate.trim()}` : null,
      fotoOrderLocation.trim() ? `📍 Lokasi: ${fotoOrderLocation.trim()}` : null,
      fotoOrderNotes.trim() ? `📝 Catatan: ${fotoOrderNotes.trim()}` : null,
      "",
      `*TOTAL SEMENTARA: ${fotoOrderTotal.toLocaleString("id-ID")} LE*`,
      "",
      "Mohon konfirmasi ketersediaan jadwal dan detail pembayaran."
    ]
      .filter((line): line is string => line !== null)
      .join("\n");
    openWhatsApp(message);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || darasahInvalid) return;
    if (!customerName.trim() || !customerWa.trim() || !address.trim()) return;
    if (orderMode === "PO" && !poSchedule.trim()) return;

    setSubmitting(true);

    const itemLinesForLog = cart.map((c, idx) => {
      const topText =
        c.toppings.length > 0 ? ` (${c.toppings.map((tp) => tp.Nama_ID).join(", ")})` : "";
      return `${idx + 1}. ${c.item.Nama_ID}${topText} x${c.qty} = ${(c.priceLE * c.qty).toLocaleString("id-ID")} LE`;
    });

    const itemBlocksForWa = cart.map((c, idx) => {
      const lineTotal = (c.priceLE * c.qty).toLocaleString("id-ID");
      const lines: string[] = [`${idx + 1}. *${c.item.Nama_ID}* (x${c.qty})`];
      if (c.toppings.length > 0) {
        lines.push(`   • Topping: ${c.toppings.map((tp) => tp.Nama_ID).join(", ")}`);
      }
      lines.push(`   • Subtotal: ${lineTotal} LE`);
      return lines.join("\n");
    });

    const areaText = `${selectedAreaObj.label} (Ongkir ${shippingLE} LE)`;
    const payload = {
      tipe_order: orderMode,
      jadwal_antar_po: orderMode === "PO" ? poSchedule.trim() : "-",
      nama_pemesan: customerName.trim(),
      no_wa: customerWa.trim(),
      wilayah: areaText,
      detail_alamat_patokan: address.trim(),
      link_shareloc: shareloc.trim() || "-",
      item_pesanan: itemLinesForLog.join("\n"),
      catatan: notes.trim() || "-",
      metode_bayar: paymentMethod,
      subtotal_le: subtotalLE,
      ongkir_le: shippingLE,
      total_le: totalLE,
      kurs_dipakai: kursIdr,
      estimasi_idr: estIDR
    };

    const waMessage = [
      `*PESANAN BARU YOUFEE (${orderMode})*`,
      "",
      "*Data Pemesan*",
      orderMode === "PO" ? `📅 Jadwal PO: ${poSchedule.trim()}` : null,
      `👤 Nama: ${customerName.trim()}`,
      `📱 No. WA: ${customerWa.trim()}`,
      `📍 Wilayah: ${areaText}`,
      `🏠 Alamat & Patokan: ${address.trim()}`,
      shareloc.trim() ? `🗺️ Shareloc: ${shareloc.trim()}` : null,
      "",
      "*Daftar Pesanan*",
      itemBlocksForWa.join("\n\n"),
      "",
      "*Rincian Pembayaran*",
      `📝 Catatan: ${notes.trim() || "-"}`,
      `💳 Metode Bayar: ${paymentMethod}`,
      `• Subtotal: ${subtotalLE.toLocaleString("id-ID")} LE`,
      `• Ongkir: ${shippingLE.toLocaleString("id-ID")} LE`,
      "",
      `*TOTAL: ${totalLE.toLocaleString("id-ID")} LE* (≈ Rp ${estIDR.toLocaleString("id-ID")})`
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    if (SCRIPT_URL) {
      fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch((err) => {
        console.error("Log order error:", err);
      });
    }

    setSubmitting(false);
    setCart([]);
    setCartOpen(false);
    openWhatsApp(waMessage);
  };

  // Komponen reusable untuk render bar panduan buka-tutup
  const renderPanduanBars = (items: PanduanItem[], prefix: string) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-2">
        {items.map((bar) => {
          const barKey = `${prefix}_panduan_${bar.ID}`;
          const isOpen = !!openBars[barKey];
          return (
            <div
              key={bar.ID}
              className="bg-white rounded-2xl border border-[#A88AED]/30 overflow-hidden shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggleBar(barKey)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#6B4EFF] hover:bg-[#A88AED]/5 transition"
              >
                <span>📌 {bar.Judul_Bar}</span>
                <span className="text-sm shrink-0">{isOpen ? "▲" : "▼"}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-[#A88AED]/15 text-xs text-gray-700 whitespace-pre-line leading-relaxed">
                  {bar.Isi_Konten}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Komponen reusable untuk render bar galeri buka-tutup
  const renderGalleryBars = (galleries: [string, GaleriItem[]][], prefix: string) => {
    if (galleries.length === 0) return null;
    return (
      <div className="space-y-2">
        {galleries.map(([judulGaleri, items]) => {
          const galKey = `${prefix}_galeri_${judulGaleri}`;
          const isOpen = !!openBars[galKey];
          const validItems = items.filter((img) => !failedImages[img.URL_Foto]);

          return (
            <div
              key={galKey}
              className="bg-white rounded-2xl border border-[#A88AED]/30 overflow-hidden shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggleBar(galKey)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#231F20] hover:bg-[#A88AED]/5 transition"
              >
                <span>🖼️ {judulGaleri}</span>
                <span className="text-sm shrink-0 text-[#6B4EFF]">{isOpen ? "▲" : "▼"}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-[#A88AED]/15 space-y-2">
                  <p className="text-[11px] text-gray-500">{t.galleryHint}</p>
                  {validItems.length > 0 ? (
                    <div className="flex gap-3 overflow-x-auto pb-1 snap-x">
                      {validItems.map((img) => (
                        <button
                          key={img.ID}
                          type="button"
                          onClick={() => setZoomImage({ src: img.URL_Foto, caption: img.Caption })}
                          className="snap-start shrink-0 w-40 h-56 rounded-xl overflow-hidden border border-[#A88AED]/25 bg-[#FFFEEC]"
                        >
                          <img
                            src={img.URL_Foto}
                            alt={img.Caption || judulGaleri}
                            className="w-full h-full object-cover"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [img.URL_Foto]: true
                              }))
                            }
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 py-2">{t.galleryEmpty}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-[#FFFEEC] text-[#231F20] pb-28 font-sans"
    >
      {showIntro && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-[#FFFEEC] transition-opacity duration-500 ${
            introClosing ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          aria-label="Youfee"
        >
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#A88AED] bg-white shadow-xl animate-pulse">
            {!logoError ? (
              <img
                src="/image/logo.jpg"
                alt="Logo Youfee"
                className="w-full h-full object-cover"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-extrabold text-[#A88AED]">
                YF
              </div>
            )}
          </div>
          <div className="text-center">
            <p className="text-2xl font-extrabold tracking-wide">Youfee</p>
            <p className="text-sm text-[#6B4EFF]">{t.subtitle}</p>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-[#FFFEEC]/95 backdrop-blur border-b border-[#A88AED]/20 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#A88AED] bg-white flex items-center justify-center shrink-0">
              {!logoError ? (
                <img
                  src="/image/logo.jpg"
                  alt="Youfee"
                  className="w-full h-full object-cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="font-bold text-sm text-[#A88AED]">YF</span>
              )}
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight">Youfee</h1>
              <p className="text-xs text-[#6B4EFF] font-medium">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center bg-white rounded-full p-1 shadow-sm border border-[#A88AED]/20">
            {(["ID", "EN", "AR"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                  lang === code ? "bg-[#A88AED] text-white" : "text-gray-600 hover:text-black"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* STATUS BANNER */}
        <section className="rounded-3xl bg-[#A88AED] text-white p-5 shadow-md space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                isStoreOpen ? "bg-[#CBD83B] text-[#231F20]" : "bg-red-500 text-white"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isStoreOpen ? "bg-green-700" : "bg-white"}`}
              />
              {isStoreOpen ? t.open : t.closed}
            </span>
            {settings.link_grup && (
              <a
                href={settings.link_grup}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition"
              >
                💬 {t.joinGroup}
              </a>
            )}
          </div>

          <div className="text-sm font-semibold space-y-1">
            <p>
              🕒 {settings.hari_buka || "Senin - Minggu"} • {settings.jam_buka || "20:00 - Habis"}
            </p>
            <p className="text-white/90 text-xs">📍 {t.location}</p>
          </div>

          {!isStoreOpen && (
            <p className="text-xs bg-black/20 rounded-xl p-2.5 leading-relaxed">
              {settings.pesan_tutup || t.closedNotice}
            </p>
          )}
        </section>

        {/* MODE ORDER TOGGLE (Tampil untuk makanan/catering) */}
        {activeTab !== "JASA" && (
          <section className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-[#A88AED]/20">
            <button
              onClick={() => setOrderMode("REGULER")}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                orderMode === "REGULER"
                  ? "bg-[#CBD83B] text-[#231F20] shadow-sm"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {t.reguler}
            </button>
            <button
              onClick={() => isPoEnabled && setOrderMode("PO")}
              disabled={!isPoEnabled}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                orderMode === "PO"
                  ? "bg-[#CBD83B] text-[#231F20] shadow-sm"
                  : "text-gray-600 hover:bg-gray-50"
              } ${!isPoEnabled ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              📅 {t.po}
            </button>
          </section>
        )}

        {/* MAIN CATEGORY CARDS */}
        <nav aria-label="Kategori utama" className="grid grid-cols-3 gap-2">
          {(["JAJANAN", "CATERING", "JASA"] as MainTab[]).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              aria-pressed={activeTab === tabKey}
              onClick={() => {
                setActiveTab(tabKey);
                if (tabKey !== "JASA") setSelectedJasa(null);
              }}
              className={`group min-h-[104px] rounded-2xl border-2 px-2 py-3 flex flex-col items-center justify-center gap-1 text-center transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4EFF] focus-visible:ring-offset-2 ${
                activeTab === tabKey
                  ? "border-[#6B4EFF] bg-[#A88AED] text-white shadow-lg shadow-[#A88AED]/25 -translate-y-0.5"
                  : "border-[#A88AED]/25 bg-white text-[#231F20] shadow-sm hover:-translate-y-0.5 hover:border-[#A88AED] hover:bg-[#A88AED]/5 hover:shadow-md"
              }`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {tabKey === "JAJANAN" ? "🥞" : tabKey === "CATERING" ? "🍲" : "📸🐱"}
              </span>
              <span className="text-xs sm:text-sm font-extrabold leading-tight">
                {t.tabs[tabKey]}
              </span>
              <span className={`text-[9px] sm:text-[10px] leading-tight ${
                activeTab === tabKey ? "text-white/90" : "text-gray-500"
              }`}>
                {t.tabHints[tabKey]}
              </span>
            </button>
          ))}
        </nav>

        {activeTab === "JAJANAN" && (
          <nav
            aria-label={t.tabs.JAJANAN}
            className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 border border-[#A88AED]/20 shadow-sm"
          >
            {(["MARTABAK", "JAJANAN_PO"] as SnackTab[]).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveSnackTab(tabKey)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                  activeSnackTab === tabKey
                    ? "bg-[#A88AED] text-white shadow-sm"
                    : "text-gray-600 hover:bg-[#A88AED]/10"
                }`}
              >
                {t.snackTabs[tabKey]}
              </button>
            ))}
          </nav>
        )}

        {/* =================== KHUSUS TAB JASA (BERTINGKAT: TITIP KUCING & FOTOGRAFI) =================== */}
        {activeTab === "JASA" ? (
          <div className="space-y-3">
            <p className="text-xs text-gray-600 font-medium">{t.jasaPrompt}</p>

            {/* 1. JASA TITIP KUCING */}
            <div className="rounded-3xl bg-white border border-[#A88AED]/30 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setSelectedJasa(selectedJasa === "KUCING" ? null : "KUCING")}
                className="w-full p-4 flex items-center justify-between gap-3 text-start hover:bg-[#A88AED]/5 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#A88AED]/15 flex items-center justify-center text-xl shrink-0">
                    🐱
                  </div>
                  <div>
                    <h2 className="font-extrabold text-sm text-[#231F20]">{t.jasaKucingTitle}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{t.jasaKucingDesc}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#6B4EFF] shrink-0">
                  {selectedJasa === "KUCING" ? "▲" : "▼"}
                </span>
              </button>

              {selectedJasa === "KUCING" && (
                <div className="px-4 pb-5 pt-3 border-t border-[#A88AED]/15 bg-[#FFFEEC]/60 space-y-3">
                  {renderPanduanBars(kucingPanduan, "kucing")}
                  {renderGalleryBars(kucingGalleries, "kucing")}
                  <nav aria-label={t.kucingPackagesTitle} className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 border border-[#A88AED]/20 shadow-sm">
                    {(["PAKET", "FASILITAS", "ADD_ON", "SYARAT"] as const).map((tab) => (
                      <button key={tab} type="button" aria-pressed={kucingPriceTab === tab} onClick={() => setKucingPriceTab(tab)} className={`py-2.5 px-2 rounded-xl text-[11px] font-bold transition ${kucingPriceTab === tab ? "bg-[#A88AED] text-white shadow-sm" : "text-gray-600 hover:bg-[#A88AED]/10"}`}>
                        {t.kucingTabs[tab]}
                      </button>
                    ))}
                  </nav>

                  {kucingPriceTab === "PAKET" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        {(["NORMAL", "BIRAHI"] as const).map((type) => (
                          <button key={type} type="button" aria-pressed={kucingType === type} onClick={() => setKucingType(type)} className={`rounded-xl border px-2 py-2.5 text-xs font-bold ${kucingType === type ? "border-[#6B4EFF] bg-[#A88AED] text-white" : "border-[#A88AED]/30 bg-white text-gray-700"}`}>{type === "NORMAL" ? t.kucingNormal : t.kucingBirahi}</button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-[11px] font-semibold text-gray-600">
                          <span className="block">{t.kucingDays}</span>
                          <div className="mt-1 flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Kurangi ${t.kucingDays}`}
                              onClick={() => updateKucingDays(kucingDays - 1)}
                              disabled={kucingDays <= 1}
                              className="h-10 w-10 shrink-0 rounded-xl border border-[#A88AED]/40 bg-white text-base font-extrabold text-[#231F20] hover:bg-[#A88AED]/10 active:scale-95 disabled:opacity-40 touch-manipulation"
                            >
                              −
                            </button>
                            <input
                              aria-label={t.kucingDays}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={kucingDaysInput}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/[^0-9]/g, "");
                                setKucingDaysInput(digits);
                                if (digits) {
                                  const parsed = Number(digits);
                                  if (parsed >= 1) setKucingDays(Math.min(365, parsed));
                                }
                              }}
                              onBlur={() => updateKucingDays(Number(kucingDaysInput) || 1)}
                              className="h-10 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-2 text-center text-sm font-bold text-[#231F20]"
                            />
                            <button
                              type="button"
                              aria-label={`Tambah ${t.kucingDays}`}
                              onClick={() => updateKucingDays(kucingDays + 1)}
                              className="h-10 w-10 shrink-0 rounded-xl bg-[#A88AED] text-base font-extrabold text-white hover:brightness-95 active:scale-95 touch-manipulation"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="text-[11px] font-semibold text-gray-600">
                          <span className="block">{t.kucingCount}</span>
                          <div className="mt-1 flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Kurangi ${t.kucingCount}`}
                              onClick={() => updateKucingCount(kucingCount - 1)}
                              disabled={kucingCount <= 1}
                              className="h-10 w-10 shrink-0 rounded-xl border border-[#A88AED]/40 bg-white text-base font-extrabold text-[#231F20] hover:bg-[#A88AED]/10 active:scale-95 disabled:opacity-40 touch-manipulation"
                            >
                              −
                            </button>
                            <input
                              aria-label={t.kucingCount}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={kucingCountInput}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/[^0-9]/g, "");
                                setKucingCountInput(digits);
                                if (digits) {
                                  const parsed = Number(digits);
                                  if (parsed >= 1) setKucingCount(Math.min(50, parsed));
                                }
                              }}
                              onBlur={() => updateKucingCount(Number(kucingCountInput) || 1)}
                              className="h-10 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-2 text-center text-sm font-bold text-[#231F20]"
                            />
                            <button
                              type="button"
                              aria-label={`Tambah ${t.kucingCount}`}
                              onClick={() => updateKucingCount(kucingCount + 1)}
                              className="h-10 w-10 shrink-0 rounded-xl bg-[#A88AED] text-base font-extrabold text-white hover:brightness-95 active:scale-95 touch-manipulation"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                      {matchingKucingPackages.map((pkg) => (
                        <div key={pkg.ID} className={`rounded-xl border p-3 bg-white ${selectedKucingRate?.ID === pkg.ID ? "border-[#6B4EFF] ring-1 ring-[#6B4EFF]/30" : "border-[#A88AED]/20"}`}>
                          <div className="flex justify-between gap-2 text-xs"><span className="font-bold">{pkg.Nama_Paket}{pkg.Durasi_Satuan ? ` • ${pkg.Durasi_Satuan}` : ""}</span><span className="font-extrabold shrink-0">{parsePriceLE(pkg.Harga_LE).toLocaleString("id-ID")} LE</span></div>
                          <p className="mt-1 text-[11px] text-gray-600">{pkg.Benefit_Rincian || t.kucingRate}</p>
                        </div>
                      ))}
                      {!selectedKucingRate && <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">{t.kucingRateMissing}</p>}
                      <label className="block text-[11px] font-semibold text-gray-600">{t.kucingName}<input value={kucingOrderName} onChange={(e) => setKucingOrderName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-[#231F20]" /></label>
                      <label className="block text-[11px] font-semibold text-gray-600">{t.kucingDates}<input value={kucingOrderDates} onChange={(e) => setKucingOrderDates(e.target.value)} placeholder="DD/MM/YYYY – DD/MM/YYYY" className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-[#231F20]" /></label>
                      <label className="block text-[11px] font-semibold text-gray-600">{t.kucingLocation}<input value={kucingOrderLocation} onChange={(e) => setKucingOrderLocation(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-[#231F20]" /></label>
                      <label className="block text-[11px] font-semibold text-gray-600">{t.kucingNotes}<textarea value={kucingOrderNotes} onChange={(e) => setKucingOrderNotes(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-[#231F20]" /></label>
                      {kucingPackages.length === 0 && <p className="text-xs text-gray-600">{t.kucingPackagesEmpty}</p>}
                      <p className="rounded-xl bg-[#A88AED]/10 p-3 text-xs font-bold">
                        {t.kucingTotal}: {selectedKucingRate ? `${kucingOrderTotal.toLocaleString("id-ID")} LE` : t.priceTbd}
                      </p>
                      <p className="text-[10px] text-gray-500">{t.kucingEstimatedNote}</p>
                      <button type="button" onClick={sendKucingOrder} className="w-full rounded-xl bg-[#CBD83B] py-3 text-xs font-extrabold text-[#231F20] hover:brightness-95 active:scale-[0.99] transition touch-manipulation">💬 {t.kucingSendOrder}</button>
                    </div>
                  )}

                  {kucingPriceTab === "ADD_ON" && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#6B4EFF]">{t.kucingAddons}</h3>
                      {kucingAddOns.length ? kucingAddOns.map((addon) => (
                        <div key={addon.ID} className="flex items-center justify-between gap-3 rounded-xl border border-[#A88AED]/20 bg-white p-3">
                          <div className="min-w-0"><p className="text-xs font-bold">{addon.Nama_Paket}</p><p className="mt-0.5 text-[11px] text-gray-600 whitespace-pre-line">{addon.Benefit_Rincian}</p><p className="mt-1 text-[11px] font-extrabold">{parsePriceLE(addon.Harga_LE).toLocaleString("id-ID")} LE{addon.Durasi_Satuan ? ` • ${addon.Durasi_Satuan}` : ""}</p></div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              aria-label={`Kurangi ${addon.Nama_Paket}`}
                              onClick={() => setKucingAddOnQuantity(addon.ID, (selectedKucingAddOns[addon.ID] || 0) - 1)}
                              disabled={(selectedKucingAddOns[addon.ID] || 0) <= 0}
                              className="w-8 h-8 rounded-full border border-[#A88AED]/40 font-bold disabled:opacity-40 touch-manipulation"
                            >
                              −
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold">{selectedKucingAddOns[addon.ID] || 0}</span>
                            <button
                              type="button"
                              aria-label={`Tambah ${addon.Nama_Paket}`}
                              onClick={() => setKucingAddOnQuantity(addon.ID, (selectedKucingAddOns[addon.ID] || 0) + 1)}
                              className="w-8 h-8 rounded-full bg-[#A88AED] text-white font-bold touch-manipulation"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )) : <p className="rounded-xl bg-white p-3 text-xs text-gray-600">{t.kucingPackagesEmpty}</p>}
                      <p className="text-xs font-bold">{t.kucingTotal}: {selectedKucingRate ? `${kucingOrderTotal.toLocaleString("id-ID")} LE` : t.priceTbd}</p>
                    </div>
                  )}

                  {(kucingPriceTab === "FASILITAS" || kucingPriceTab === "SYARAT") && (
                    <div className="space-y-2">
                      {kucingInfoGroup.length ? kucingInfoGroup.map((info) => {
                        const title = lang === "EN" ? info.Judul_EN : lang === "AR" ? info.Judul_AR : info.Judul_ID;
                        const content = lang === "EN" ? info.Isi_EN : lang === "AR" ? info.Isi_AR : info.Isi_ID;
                        return <article key={info.ID} className="rounded-xl border border-[#A88AED]/20 bg-white p-3"><h3 className="text-xs font-extrabold text-[#6B4EFF]">{title || ""}</h3><p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-gray-700">{content || ""}</p></article>;
                      }) : <p className="rounded-xl border border-dashed border-[#A88AED]/40 bg-white p-3 text-xs text-gray-600">{loading ? t.loading : "Konten akan tampil setelah diisi di tab Kucing_Info pada spreadsheet."}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. JASA FOTOGRAFI */}
            <div className="rounded-3xl bg-white border border-[#A88AED]/30 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setSelectedJasa(selectedJasa === "FOTOGRAFI" ? null : "FOTOGRAFI")}
                className="w-full p-4 flex items-center justify-between gap-3 text-start hover:bg-[#A88AED]/5 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#CBD83B]/40 flex items-center justify-center text-xl shrink-0">
                    📸
                  </div>
                  <div>
                    <h2 className="font-extrabold text-sm text-[#231F20]">{t.jasaFotoTitle}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{t.jasaFotoDesc}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#6B4EFF] shrink-0">
                  {selectedJasa === "FOTOGRAFI" ? "▲" : "▼"}
                </span>
              </button>

              {selectedJasa === "FOTOGRAFI" && (
                <div className="px-4 pb-5 pt-3 border-t border-[#A88AED]/15 bg-[#FFFEEC]/60 space-y-3">
                  {/* SOP Lengkap dari tab Fotografi_SOP */}
                  {fotoSopGrouped.length > 0 && (
                    <div className="bg-white rounded-2xl border border-[#A88AED]/30 overflow-hidden shadow-sm">
                      <button
                        type="button"
                        onClick={() => toggleBar("foto_sop_lengkap")}
                        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#6B4EFF] hover:bg-[#A88AED]/5 transition"
                      >
                        <span>📋 {t.sopFotoTitle}</span>
                        <span className="text-sm shrink-0">
                          {openBars["foto_sop_lengkap"] ? "▲" : "▼"}
                        </span>
                      </button>
                      {openBars["foto_sop_lengkap"] && (
                        <div className="px-4 pb-4 pt-2 border-t border-[#A88AED]/15 space-y-3.5">
                          {fotoSopGrouped.map(([sectionTitle, poinList]) => (
                            <div key={sectionTitle} className="space-y-1.5">
                              <h4 className="text-xs font-extrabold text-[#231F20]">
                                {sectionTitle}
                              </h4>
                              <ul className="space-y-1.5 text-xs text-gray-700 ps-3 list-disc">
                                {poinList.map((p) => (
                                  <li key={p.ID} className="leading-relaxed">
                                    <span className="font-bold">{p.Judul_Poin}:</span> {p.Isi_SOP}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Panduan tambahan dari Panduan_Kategori (JASA_FOTOGRAFI) */}
                  {renderPanduanBars(fotoPanduan, "foto")}

                  {/* Profil, Pengalaman & Tools dari Fotografi_Profil */}
                  {(fotoProfilExp.length > 0 || fotoProfilTools.length > 0) && (
                    <div className="bg-white rounded-2xl border border-[#A88AED]/30 overflow-hidden shadow-sm">
                      <button
                        type="button"
                        onClick={() => toggleBar("foto_profil")}
                        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#231F20] hover:bg-[#A88AED]/5 transition"
                      >
                        <span>🎬 {t.profilFotoTitle}</span>
                        <span className="text-sm shrink-0 text-[#6B4EFF]">
                          {openBars["foto_profil"] ? "▲" : "▼"}
                        </span>
                      </button>
                      {openBars["foto_profil"] && (
                        <div className="px-4 pb-4 pt-2 border-t border-[#A88AED]/15 space-y-3 text-xs">
                          {fotoProfilExp.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="font-extrabold text-[#6B4EFF]">Pengalaman</p>
                              <div className="space-y-1.5">
                                {fotoProfilExp.map((exp) => (
                                  <div
                                    key={exp.ID}
                                    className="bg-[#FFFEEC] rounded-xl p-2.5 flex items-center justify-between gap-2"
                                  >
                                    <div>
                                      <p className="font-bold text-[#231F20]">{exp.Judul}</p>
                                      {exp.Subjudul_Atau_Peran && (
                                        <p className="text-[11px] text-gray-600">
                                          {exp.Subjudul_Atau_Peran}
                                        </p>
                                      )}
                                    </div>
                                    {exp.Tahun_Atau_Keterangan && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#A88AED]/15 text-[#6B4EFF] shrink-0">
                                        {exp.Tahun_Atau_Keterangan}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {fotoProfilTools.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="font-extrabold text-[#6B4EFF]">Software & Tools</p>
                              <div className="flex flex-wrap gap-1.5">
                                {fotoProfilTools.map((tl) => (
                                  <span
                                    key={tl.ID}
                                    className="px-2.5 py-1 rounded-full bg-white border border-[#A88AED]/30 text-[11px] font-semibold text-[#231F20]"
                                  >
                                    {tl.Judul}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Portofolio Fotografi dari Galeri_Media */}
                  {renderGalleryBars(fotoGalleries, "foto")}

                  <nav aria-label={t.priceListTitle} className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 border border-[#A88AED]/20 shadow-sm">
                    {(["PAKET", "ADD_ON"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        aria-pressed={fotoPriceTab === tab}
                        onClick={() => setFotoPriceTab(tab)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${fotoPriceTab === tab ? "bg-[#A88AED] text-white shadow-sm" : "text-gray-600 hover:bg-[#A88AED]/10"}`}
                      >
                        {tab === "PAKET" ? t.packagesTab : t.addonsTab}
                      </button>
                    ))}
                  </nav>

                  {/* Price List Paket Utama dari Fotografi_Paket */}
                  {fotoPriceTab === "PAKET" && (fotoPaketUtama.length > 0 ? (
                    <div className="space-y-2.5 pt-1">
                      <h3 className="text-xs font-extrabold text-[#6B4EFF] uppercase tracking-wide">
                        {t.paketUtamaTitle}
                      </h3>
                      {fotoPaketUtama.map((pkt) => {
                        const price = parsePriceLE(pkt.Harga_LE);
                        const hasLabel = pkt.Label && pkt.Label !== "-";
                        return (
                          <div
                            key={pkt.ID}
                            className="bg-white rounded-2xl p-3.5 border border-[#A88AED]/20 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                  {pkt.Kategori && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#A88AED]/15 text-[#6B4EFF]">
                                      {pkt.Kategori}
                                    </span>
                                  )}
                                  {pkt.Durasi_Satuan && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                                      ⏱ {pkt.Durasi_Satuan}
                                    </span>
                                  )}
                                  {hasLabel && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#CBD83B] text-[#231F20]">
                                      ⭐ {pkt.Label}
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-bold text-sm text-[#231F20]">
                                  {pkt.Nama_Paket}
                                </h4>
                              </div>
                              <div className="text-end shrink-0">
                                <p className="font-extrabold text-sm text-[#231F20]">
                                  {price.toLocaleString("id-ID")} LE
                                </p>
                                <p className="text-[10px] text-gray-500">
                                  ≈ Rp {(price * kursIdr).toLocaleString("id-ID")}
                                </p>
                              </div>
                            </div>

                            {pkt.Benefit_Rincian && (
                              <ul className="text-xs text-gray-600 list-disc ps-4 space-y-0.5">
                                {pkt.Benefit_Rincian.split(";").map((b, i) => (
                                  <li key={i}>{b.trim()}</li>
                                ))}
                              </ul>
                            )}

                            <button
                              type="button"
                              aria-pressed={selectedFotoPackageId === pkt.ID}
                              onClick={() => setSelectedFotoPackageId(pkt.ID)}
                              className={`w-full py-2.5 rounded-xl font-extrabold text-xs transition ${selectedFotoPackageId === pkt.ID ? "bg-[#A88AED] text-white" : "bg-[#CBD83B] text-[#231F20] hover:brightness-95"}`}
                            >
                              {selectedFotoPackageId === pkt.ID ? `✓ ${t.chosen}` : `+ ${t.selectPackage}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Fallback jika Apps Script belum update tab Fotografi_Paket */
                    <div className="space-y-2.5 pt-1">
                      <h3 className="text-xs font-extrabold text-[#6B4EFF] uppercase tracking-wide">
                        {t.priceListTitle}
                      </h3>
                      {fotoFallbackMenu.map((item) => (
                        <div
                          key={item.ID}
                          className="bg-white rounded-2xl p-3.5 border border-[#A88AED]/20 space-y-2"
                        >
                          <h4 className="font-bold text-sm">{getItemName(item)}</h4>
                          <p className="text-xs text-gray-600">{getItemDesc(item)}</p>
                          <button
                            type="button"
                            onClick={() => openWaDirect(getItemName(item))}
                            className="w-full py-2.5 rounded-xl bg-[#CBD83B] text-[#231F20] font-extrabold text-xs"
                          >
                            💬 {t.bookNowWa}
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* Add-On Fotografi */}
                  {fotoPriceTab === "ADD_ON" && (fotoAddOns.length > 0 ? (
                    <div className="space-y-2 pt-1">
                      <h3 className="text-xs font-extrabold text-[#6B4EFF] uppercase tracking-wide">
                        {t.addonTitle}
                      </h3>
                      <div className="bg-white rounded-2xl border border-[#A88AED]/20 divide-y divide-gray-100">
                        {fotoAddOns.map((ao) => {
                          const price = parsePriceLE(ao.Harga_LE);
                          return (
                            <div
                              key={ao.ID}
                              className="p-3 flex items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <p className="font-bold text-[#231F20]">
                                  {ao.Nama_Paket}{" "}
                                  {ao.Durasi_Satuan && (
                                    <span className="text-gray-500 font-normal">
                                      ({ao.Durasi_Satuan})
                                    </span>
                                  )}
                                </p>
                                {ao.Benefit_Rincian && (
                                  <p className="text-[11px] text-gray-500 mt-0.5">
                                    {ao.Benefit_Rincian}
                                  </p>
                                )}
                              </div>
                              <p className="font-extrabold text-[#6B4EFF] shrink-0">
                                +{price} LE
                              </p>
                              <div className="flex items-center gap-2 shrink-0">
                                <button type="button" aria-label={`Kurangi ${ao.Nama_Paket}`} onClick={() => setFotoAddOnQuantity(ao.ID, (selectedFotoAddOns[ao.ID] || 0) - 1)} className="w-7 h-7 rounded-full border border-[#A88AED]/40 font-bold">−</button>
                                <span className="min-w-4 text-center font-bold">{selectedFotoAddOns[ao.ID] || 0}</span>
                                <button type="button" aria-label={`Tambah ${ao.Nama_Paket}`} onClick={() => setFotoAddOnQuantity(ao.ID, (selectedFotoAddOns[ao.ID] || 0) + 1)} className="w-7 h-7 rounded-full bg-[#A88AED] text-white font-bold">+</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#A88AED]/40 bg-white/70 p-3 text-xs text-gray-600">
                      {t.emptyMenu}
                    </p>
                  ))}

                  {selectedFotoPackage && (
                    <section className="space-y-3 rounded-2xl border-2 border-[#A88AED]/40 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#6B4EFF]">{t.photoOrderTitle}</h3>
                          <p className="mt-1 text-xs text-gray-700">{selectedFotoPackage.Nama_Paket}</p>
                          <p className="text-[11px] text-gray-500">{selectedFotoPackage.Durasi_Satuan}</p>
                        </div>
                        <p className="text-sm font-extrabold text-[#231F20]">{t.orderTotal}: {fotoOrderTotal.toLocaleString("id-ID")} LE</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className="text-[11px] font-semibold text-gray-600">{t.photoName}
                          <input value={fotoOrderName} onChange={(e) => setFotoOrderName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-[#231F20]" />
                        </label>
                        <label className="text-[11px] font-semibold text-gray-600">{t.photoDate}
                          <input value={fotoOrderDate} onChange={(e) => setFotoOrderDate(e.target.value)} placeholder="DD/MM/YYYY" className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-[#231F20]" />
                        </label>
                        <label className="text-[11px] font-semibold text-gray-600">{t.photoLocation}
                          <input value={fotoOrderLocation} onChange={(e) => setFotoOrderLocation(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-[#231F20]" />
                        </label>
                        <label className="text-[11px] font-semibold text-gray-600">{t.photoNotes}
                          <input value={fotoOrderNotes} onChange={(e) => setFotoOrderNotes(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-[#231F20]" />
                        </label>
                      </div>
                      <button type="button" onClick={sendFotoOrderToWhatsapp} className="w-full rounded-xl bg-[#CBD83B] px-4 py-3 text-xs font-extrabold text-[#231F20] hover:brightness-95 transition">
                        💬 {t.sendPhotoOrder}
                      </button>
                      <p className="text-[10px] text-gray-500">WhatsApp akan membuka chat admin dengan rincian paket, add-on, dan total sementara.</p>
                    </section>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* =================== TAB MARTABAK, JAJANAN & CATERING =================== */
          <>
            {renderPanduanBars(activePanduan, activeTab)}
            {renderGalleryBars(activeGalleries, activeTab)}

            {loading ? (
              <div className="text-center py-12 text-sm text-gray-500">{t.loading}</div>
            ) : filteredMenu.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-500">{t.emptyMenu}</div>
            ) : (
              <div className="space-y-3">
                {filteredMenu.map((item) => {
                  const available = String(item.Tersedia || "YA").toUpperCase() === "YA";
                  const tipe = String(item.Tipe_Produk || "BIASA").toUpperCase();
                  const price = parsePriceLE(item.Harga_LE);
                  const isService = tipe === "JASA_WA" || activeTab === "CATERING";
                  const isMartabak = tipe === "MARTABAK_PAKET" || getSnackGroup(item) === "MARTABAK";

                  return (
                    <div
                      key={item.ID}
                      className={`bg-white rounded-2xl p-4 shadow-sm border border-[#A88AED]/20 flex gap-3.5 ${
                        !available ? "opacity-60" : ""
                      }`}
                    >
                      {item.URL_Foto && (
                        <img
                          src={item.URL_Foto}
                          alt={getItemName(item)}
                          className="w-20 h-20 rounded-xl object-cover bg-[#FFFEEC] shrink-0"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      )}

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#A88AED]/15 text-[#6B4EFF]">
                              {item.Kategori}
                            </span>
                            {isService && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#CBD83B]/40 text-[#231F20]">
                                WhatsApp
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-sm leading-snug">{getItemName(item)}</h3>
                          <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                            {getItemDesc(item)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div>
                            {price > 0 ? (
                              <>
                                <p className="font-extrabold text-sm text-[#231F20]">
                                  {price} LE
                                </p>
                                <p className="text-[10px] text-gray-500">
                                  ≈ Rp {(price * kursIdr).toLocaleString("id-ID")}
                                </p>
                              </>
                            ) : (
                              <p className="font-bold text-xs text-[#6B4EFF]">{t.priceTbd}</p>
                            )}
                          </div>

                          {!available ? (
                            <span className="text-xs font-bold text-red-500">{t.unavailable}</span>
                          ) : isService || price <= 0 ? (
                            <button
                              onClick={() => setDetailModalItem(item)}
                              className="px-3 py-1.5 rounded-xl bg-[#A88AED] hover:bg-[#9370e5] text-white text-xs font-bold transition"
                            >
                              {isService ? t.viewDetail : t.askPrice}
                            </button>
                          ) : !canOrderFood ? (
                            <span className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-xs font-bold">
                              {t.closedBtn}
                            </span>
                          ) : isMartabak ? (
                            <button
                              onClick={() => openToppingModal(item)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#CBD83B] hover:brightness-95 text-[#231F20] text-xs font-bold transition"
                            >
                              {t.chooseTopping}
                            </button>
                          ) : (
                            <button
                              onClick={() => addItemToCart(item)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#CBD83B] hover:brightness-95 text-[#231F20] text-xs font-bold transition"
                            >
                              {t.addToCart}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* FLOATING CART BAR */}
      {totalQty > 0 && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-40">
          <button
            onClick={() => setCartOpen(true)}
            className="max-w-xl mx-auto w-full bg-[#231F20] text-[#FFFEEC] rounded-2xl px-4 py-3.5 shadow-xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-[#CBD83B] text-[#231F20] font-extrabold text-xs px-2.5 py-1 rounded-full">
                {totalQty}
              </span>
              <span className="font-bold text-sm">{t.viewCart}</span>
            </div>
            <div className="text-end">
              <p className="font-extrabold text-sm">{subtotalLE} LE</p>
              <p className="text-[10px] text-[#CBD83B]">
                ≈ Rp {(subtotalLE * kursIdr).toLocaleString("id-ID")}
              </p>
            </div>
          </button>
        </div>
      )}

      {/* ZOOM GALERI MODAL */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="relative max-w-md w-full space-y-2" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setZoomImage(null)}
              className="absolute -top-10 end-0 text-white text-sm font-bold bg-white/20 px-3 py-1 rounded-full"
            >
              ✕ {t.close}
            </button>
            <img
              src={zoomImage.src}
              alt={zoomImage.caption || "Detail Foto"}
              className="w-full max-h-[80vh] object-contain rounded-2xl bg-black"
            />
            {zoomImage.caption && (
              <p className="text-center text-xs text-white/90">{zoomImage.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* TOPPING MODAL */}
      {toppingModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#FFFEEC] w-full max-w-md rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base">{t.toppingTitle}</h3>
                <p className="text-xs text-gray-600">{getItemName(toppingModalItem)}</p>
              </div>
              <button
                onClick={() => setToppingModalItem(null)}
                className="text-sm font-bold px-2.5 py-1 rounded-full bg-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs bg-[#A88AED]/15 text-[#5235c9] p-2.5 rounded-xl font-medium">
              {Number(toppingModalItem.Jumlah_Topping) === 1
                ? t.toppingHintSingle
                : t.toppingHintMulti(Number(toppingModalItem.Jumlah_Topping) || 2)}
            </p>

            <div className="space-y-2">
              {availableToppings.map((top) => {
                const checked = selectedToppings.some((x) => x.ID === top.ID);
                const isWet = String(top.Jenis || "").toUpperCase() === "BASAH";
                return (
                  <button
                    key={top.ID}
                    type="button"
                    onClick={() => toggleTopping(top)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-semibold transition ${
                      checked
                        ? "bg-[#A88AED] text-white border-[#A88AED]"
                        : "bg-white text-[#231F20] border-gray-200"
                    }`}
                  >
                    <span>{getToppingName(top)}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        checked
                          ? "bg-white/25 text-white"
                          : isWet
                          ? "bg-[#CBD83B]/50 text-[#231F20]"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {isWet ? t.wetBadge : t.dryBadge}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              disabled={!isToppingValid}
              onClick={() => {
                addItemToCart(toppingModalItem, selectedToppings);
                setToppingModalItem(null);
              }}
              className="w-full py-3 rounded-2xl bg-[#CBD83B] text-[#231F20] font-extrabold text-sm disabled:opacity-40"
            >
              {t.confirmAdd} ({selectedToppings.length}/{Number(toppingModalItem.Jumlah_Topping) || 1})
            </button>
          </div>
        </div>
      )}

      {/* DETAIL / SOP / BOOKING WA MODAL */}
      {detailModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#FFFEEC] w-full max-w-md rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#A88AED]/15 text-[#6B4EFF]">
                  {detailModalItem.Kategori}
                </span>
                <h3 className="font-extrabold text-base mt-1">{getItemName(detailModalItem)}</h3>
              </div>
              <button
                onClick={() => setDetailModalItem(null)}
                className="text-sm font-bold px-2.5 py-1 rounded-full bg-white"
              >
                ✕
              </button>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#A88AED]/20 space-y-2 text-sm text-gray-700">
              <p className="font-bold text-xs text-[#6B4EFF]">{t.detailTitle}</p>
              <p className="whitespace-pre-line leading-relaxed">
                {detailModalItem.Detail_SOP || getItemDesc(detailModalItem)}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setDetailModalItem(null)}
                className="px-4 py-3 rounded-2xl bg-white border border-gray-200 text-xs font-bold"
              >
                {t.close}
              </button>
              <button
                onClick={() =>
                  openWaDirect(`${getItemName(detailModalItem)} (${detailModalItem.Kategori})`)
                }
                className="flex-1 py-3 rounded-2xl bg-[#CBD83B] text-[#231F20] font-extrabold text-sm"
              >
                💬 {t.bookViaWa}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART & CHECKOUT MODAL */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-3">
          <div className="bg-[#FFFEEC] w-full max-w-lg rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base">{t.checkoutTitle}</h3>
              <button
                onClick={() => setCartOpen(false)}
                className="text-sm font-bold px-2.5 py-1 rounded-full bg-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {cart.map((c) => (
                <div
                  key={c.cartKey}
                  className="bg-white rounded-2xl p-3 border border-[#A88AED]/20 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs truncate">{getItemName(c.item)}</p>
                    {c.toppings.length > 0 && (
                      <p className="text-[11px] text-gray-500">
                        {c.toppings.map((tp) => getToppingName(tp)).join(", ")}
                      </p>
                    )}
                    <p className="text-xs font-extrabold text-[#6B4EFF] mt-0.5">
                      {c.priceLE * c.qty} LE
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => updateCartQty(c.cartKey, -1)}
                      className="w-7 h-7 rounded-full bg-gray-100 font-bold text-sm"
                    >
                      −
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{c.qty}</span>
                    <button
                      onClick={() => updateCartQty(c.cartKey, 1)}
                      className="w-7 h-7 rounded-full bg-[#CBD83B] font-bold text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleCheckout} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold mb-1">{t.nameLabel}</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.waLabel}</label>
                <input
                  required
                  value={customerWa}
                  onChange={(e) => setCustomerWa(e.target.value)}
                  placeholder="08xx / +20xx"
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              {orderMode === "PO" && (
                <div>
                  <label className="block text-xs font-bold mb-1">{t.poScheduleLabel}</label>
                  <input
                    required
                    value={poSchedule}
                    onChange={(e) => setPoSchedule(e.target.value)}
                    placeholder="Contoh: Besok jam 20:30"
                    className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1">{t.areaLabel}</label>
                           <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                >
                  {DELIVERY_AREAS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label} — {loc.fee} LE
                    </option>
                  ))}
                </select>

                {darasahInvalid && (
                  <p className="text-xs text-red-600 font-semibold mt-1">{t.darasahWarning}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.addressLabel}</label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.sharelocLabel}</label>
                <input
                  value={shareloc}
                  onChange={(e) => setShareloc(e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.paymentLabel}</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="Tunai / Cash (Siapkan Uang Pas)">
                    Tunai / Cash (Siapkan Uang Pas)
                  </option>
                  <option value="Transfer BNI">Transfer BNI</option>
                  <option value="DANA">DANA</option>
                  <option value="SeaBank">SeaBank</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t.notesLabel}</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-[#A88AED]/20 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>{t.subtotal}</span>
                  <span className="font-bold">{subtotalLE} LE</span>
                </div>
                <div className="flex justify-between">
                  <span>{t.shipping}</span>
                  <span className="font-bold">{shippingLE} LE</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold pt-1 border-t">
                  <span>{t.total}</span>
                  <span>{totalLE} LE</span>
                </div>
                <div className="flex justify-between text-[#6B4EFF] font-semibold">
                  <span>{t.estIdr}</span>
                  <span>Rp {estIDR.toLocaleString("id-ID")}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || darasahInvalid}
                className="w-full py-3.5 rounded-2xl bg-[#CBD83B] text-[#231F20] font-extrabold text-sm disabled:opacity-40"
              >
                {submitting ? t.sending : t.sendOrder}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
