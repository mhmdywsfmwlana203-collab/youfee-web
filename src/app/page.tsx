"use client";

import React, { useEffect, useMemo, useState } from "react";

type Lang = "ID" | "EN" | "AR";
type OrderMode = "REGULER" | "PO";
type MainTab = "MARTABAK" | "JAJANAN" | "CATERING" | "JASA";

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
  Jenis: string; // BASAH | KERING
  Tersedia?: string;
}

interface CartItem {
  cartKey: string;
  item: MenuItem;
  toppings: ToppingItem[];
  qty: number;
  priceLE: number;
}

interface GuideBlock {
  heading: string;
  lines: string[];
}

interface GuideSection {
  title: string;
  blocks: GuideBlock[];
}

const SCRIPT_URL = process.env.NEXT_PUBLIC_SCRIPT_URL || "";

// Daftar file screenshot testimoni di folder public/testimoni/
// Pastikan nama file yang di-upload di GitHub: 1.jpg, 2.jpg, 3.jpg, dst.
const TESTIMONI_IMAGES = [
  "/testimoni/1.jpg",
  "/testimoni/2.jpg",
  "/testimoni/3.jpg",
  "/testimoni/4.jpg",
  "/testimoni/5.jpg"
];

const TEXT: Record<
  Lang,
  {
    subtitle: string;
    open: string;
    closed: string;
    location: string;
    reguler: string;
    po: string;
    tabs: Record<MainTab, string>;
    martabakGuideBtn: string;
    testimoniTitle: string;
    testimoniHint: string;
    testimoniEmpty: string;
    joinGroup: string;
    loading: string;
    emptyMenu: string;
    chooseTopping: string;
    addToCart: string;
    viewDetail: string;
    askPrice: string;
    priceTbd: string;
    unavailable: string;
    closedBtn: string;
    closedNotice: string;
    toppingTitle: string;
    toppingHintSingle: string;
    toppingHintMulti: (n: number) => string;
    wetBadge: string;
    dryBadge: string;
    confirmAdd: string;
    detailTitle: string;
    bookViaWa: string;
    close: string;
    viewCart: string;
    checkoutTitle: string;
    nameLabel: string;
    waLabel: string;
    areaLabel: string;
    areaNasr: string;
    areaDarasah: string;
    darasahWarning: string;
    addressLabel: string;
    sharelocLabel: string;
    poScheduleLabel: string;
    notesLabel: string;
    paymentLabel: string;
    subtotal: string;
    shipping: string;
    total: string;
    estIdr: string;
    sendOrder: string;
    sending: string;
    guideSections: GuideSection[];
  }
> = {
  ID: {
    subtitle: "Aneka Jajanan, Catering & Jasa",
    open: "BUKA",
    closed: "TUTUP",
    location: "Tausil Only • Ujung Asyir (dekat Tabbah)",
    reguler: "Pesan Sekarang (Reguler)",
    po: "Pre-Order (PO)",
    tabs: {
      MARTABAK: "Menu Martabak",
      JAJANAN: "Jajanan",
      CATERING: "Catering",
      JASA: "Jasa"
    },
    martabakGuideBtn: "Panduan & Info Lengkap Martabak (Estimasi, Menu, Tausil & Pembayaran)",
    testimoniTitle: "Testimoni Pelanggan Martabak",
    testimoniHint: "Geser untuk melihat • Ketuk gambar untuk memperbesar",
    testimoniEmpty:
      "Belum ada foto testimoni yang tampil. Upload screenshot ke folder public/testimoni/ dengan nama 1.jpg, 2.jpg, dst.",
    joinGroup: "Gabung Grup WhatsApp Youfee",
    loading: "Memuat menu terbaru...",
    emptyMenu: "Belum ada item yang tersedia di kategori ini.",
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
    areaNasr: "Wilayah Sekitar (Ongkir standar pentausil)",
    areaDarasah: "Darasah & Sekitarnya (Min. 4 porsi, Ongkir 30 LE)",
    darasahWarning: "Khusus pengiriman Darasah minimal 4 porsi makanan.",
    addressLabel: "Detail Alamat & Patokan Jelas (Wajib)",
    sharelocLabel: "Link Google Maps / Shareloc (Sangat disarankan)",
    poScheduleLabel: "Jadwal Antar PO (Tanggal & Jam)",
    notesLabel: "Catatan Tambahan (Opsional)",
    paymentLabel: "Metode Pembayaran (Saat ini belum melayani QRIS)",
    subtotal: "Subtotal",
    shipping: "Ongkir",
    total: "Total",
    estIdr: "Estimasi IDR",
    sendOrder: "Kirim Pesanan ke WhatsApp",
    sending: "Mengirim pesanan...",
    guideSections: [
      {
        title: "📌 PANDUAN PEMESANAN",
        blocks: [
          {
            heading: "➡ Freshly Baked (± 1 Jam):",
            lines: [
              "Martabak dibuat langsung saat pesanan masuk.",
              "Waktu pembuatan sekitar ± 1 jam (belum termasuk waktu perjalanan pentausil).",
              "Terima kasih banyak atas kesabarannya menunggu!"
            ]
          },
          {
            heading: "➡ Perubahan Pesanan:",
            lines: [
              "Perubahan menu/topping hanya dapat dilakukan sebelum martabak masuk proses pemberian topping.",
              "Jika sudah mulai proses topping, pesanan tidak dapat diubah."
            ]
          },
          {
            heading: "➡ Sistem Pembelian:",
            lines: [
              "Hanya melayani tausil (tidak melayani takeaway).",
              "Lokasi dapur ada di Ujung Asyir (dekat Tabbah)."
            ]
          }
        ]
      },
      {
        title: "🍫 DAFTAR MENU & ATURAN TOPPING",
        blocks: [
          {
            heading: "Pilihan Topping:",
            lines: [
              "• Basah: Coklat & Susu",
              "• Kering: Keju, Kacang & Oreo"
            ]
          },
          {
            heading: "Pilihan Paket:",
            lines: [
              "• 1 Topping – 95 LE (Khusus Coklat)",
              "• 2 Topping – 100 LE",
              "• 3 Topping – 110 LE",
              "• 4 Topping – 120 LE",
              "• 5 Topping – 130 LE"
            ]
          },
          {
            heading: "Catatan:",
            lines: [
              "Pemesanan 2 topping atau lebih, wajib menyertakan minimal 1 topping basah."
            ]
          }
        ]
      },
      {
        title: "🛵 INFO JANGKAUAN TAUSIL",
        blocks: [
          {
            heading: "Wilayah Sekitar:",
            lines: [
              "• Tabbah",
              "• Asyir",
              "• Hay Tsamin",
              "• Hay Tasi'",
              "• Rob'ah",
              "• Hay Sabi'",
              "• Dan sekitarnya",
              "(Ongkir menyesuaikan tarif standar pentausil)"
            ]
          },
          {
            heading: "Wilayah Khusus (Darasah & Sekitarnya):",
            lines: [
              "• Biaya Tausil: 30 LE",
              "• Minimal Pemesanan: 4 Porsi",
              "• Wajib menyertakan patokan lokasi yang jelas",
              "• Share location agar memudahkan pentausil."
            ]
          }
        ]
      },
      {
        title: "💳 METODE PEMBAYARAN",
        blocks: [
          {
            heading: "✿ Tunai / Cash:",
            lines: [
              "Bayar langsung ke pentausil saat pesanan sampai (mohon siapkan uang pas)."
            ]
          },
          {
            heading: "✿ Transfer Bank / E-Wallet:",
            lines: [
              "• BNI",
              "• DANA",
              "• SeaBank",
              "(Catatan: Saat ini belum melayani QRIS)"
            ]
          }
        ]
      },
      {
        title: "🔥 PENYIMPANAN & PEMANASAN",
        blocks: [
          {
            heading: "Tips agar martabak tetap lembut:",
            lines: [
              "• Simpan martabak di wadah tertutup rapat. Tahan 1 hari di suhu ruang atau 2–3 hari di kulkas.",
              "• Untuk memanaskan kembali: gunakan teflon dengan api sangat kecil (tutup 2–3 menit tanpa minyak) atau microwave selama 20–30 detik."
            ]
          }
        ]
      }
    ]
  },
  EN: {
    subtitle: "Snacks, Catering & Services",
    open: "OPEN",
    closed: "CLOSED",
    location: "Delivery Only • Ujung Asyir (near Tabbah)",
    reguler: "Order Now (Regular)",
    po: "Pre-Order (PO)",
    tabs: {
      MARTABAK: "Martabak Menu",
      JAJANAN: "Snacks",
      CATERING: "Catering",
      JASA: "Services"
    },
    martabakGuideBtn: "Complete Martabak Guide & Info (Prep Time, Menu, Delivery & Payment)",
    testimoniTitle: "Customer Testimonials",
    testimoniHint: "Swipe to browse • Tap image to zoom",
    testimoniEmpty:
      "No testimonial photos yet. Upload screenshots to public/testimoni/ as 1.jpg, 2.jpg, etc.",
    joinGroup: "Join Youfee WhatsApp Group",
    loading: "Loading latest menu...",
    emptyMenu: "No items available in this category yet.",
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
    areaDarasah: "Darasah & Nearby (Min. 4 portions, 30 LE fee)",
    darasahWarning: "Darasah delivery requires a minimum of 4 food portions.",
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
    sending: "Submitting order...",
    guideSections: [
      {
        title: "📌 ORDERING GUIDE",
        blocks: [
          {
            heading: "➡ Freshly Baked (± 1 Hour):",
            lines: [
              "Martabak is made fresh when your order comes in.",
              "Preparation time is around ± 1 hour (excluding courier travel time).",
              "Thank you so much for your patience!"
            ]
          },
          {
            heading: "➡ Order Changes:",
            lines: [
              "Menu/topping changes can only be made before the topping stage begins.",
              "Once topping has started, orders cannot be modified."
            ]
          },
          {
            heading: "➡ Order System:",
            lines: [
              "Delivery (tausil) only — no takeaway.",
              "Kitchen location: Ujung Asyir (near Tabbah)."
            ]
          }
        ]
      },
      {
        title: "🍫 MENU & TOPPING RULES",
        blocks: [
          {
            heading: "Topping Options:",
            lines: [
              "• Wet: Chocolate & Condensed Milk",
              "• Dry: Cheese, Peanut & Oreo"
            ]
          },
          {
            heading: "Packages:",
            lines: [
              "• 1 Topping – 95 LE (Chocolate Only)",
              "• 2 Toppings – 100 LE",
              "• 3 Toppings – 110 LE",
              "• 4 Toppings – 120 LE",
              "• 5 Toppings – 130 LE"
            ]
          },
          {
            heading: "Note:",
            lines: ["Orders of 2 or more toppings must include at least 1 wet topping."]
          }
        ]
      },
      {
        title: "🛵 DELIVERY COVERAGE (TAUSIL)",
        blocks: [
          {
            heading: "Nearby Areas:",
            lines: [
              "• Tabbah, Asyir, Hay Tsamin, Hay Tasi', Rob'ah, Hay Sabi', and surroundings",
              "(Delivery fee follows standard courier rates)"
            ]
          },
          {
            heading: "Special Area (Darasah & Surroundings):",
            lines: [
              "• Delivery Fee: 30 LE",
              "• Minimum Order: 4 Portions",
              "• Must include a clear location landmark",
              "• Share location to assist the courier."
            ]
          }
        ]
      },
      {
        title: "💳 PAYMENT METHODS",
        blocks: [
          {
            heading: "✿ Cash:",
            lines: ["Pay directly to the courier upon delivery (please prepare exact change)."]
          },
          {
            heading: "✿ Bank Transfer / E-Wallet:",
            lines: ["• BNI", "• DANA", "• SeaBank", "(Note: QRIS is currently not available)"]
          }
        ]
      },
      {
        title: "🔥 STORAGE & REHEATING",
        blocks: [
          {
            heading: "Tips to keep it soft:",
            lines: [
              "• Store in an airtight container. Keeps 1 day at room temperature or 2–3 days in the fridge.",
              "• Reheat on a covered pan over very low heat for 2–3 minutes (no oil), or microwave for 20–30 seconds."
            ]
          }
        ]
      }
    ]
  },
  AR: {
    subtitle: "وجبات خفيفة، كاترينج وخدمات",
    open: "مفتوح",
    closed: "مغلق",
    location: "توصيل فقط • أوجونج عشير (قرب التبة)",
    reguler: "اطلب الآن (عادي)",
    po: "طلب مسبق (PO)",
    tabs: {
      MARTABAK: "قائمة المرتبك",
      JAJANAN: "وجبات خفيفة",
      CATERING: "كاترينج",
      JASA: "خدمات"
    },
    martabakGuideBtn: "إرشادات ومعلومات المرتبك الكاملة (التحضير، القائمة، التوصيل والدفع)",
    testimoniTitle: "آراء عملاء المرتبك",
    testimoniHint: "اسحب للمشاهدة • اضغط على الصورة للتكبير",
    testimoniEmpty: "لا توجد صور لآراء العملاء بعد. ارفع الصور في مجلد public/testimoni/ باسم 1.jpg، 2.jpg...",
    joinGroup: "انضم إلى مجموعة واتساب يوفي",
    loading: "جاري تحميل القائمة...",
    emptyMenu: "لا توجد عناصر متاحة في هذا القسم حالياً.",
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
    areaDarasah: "الدراسة وما حولها (الحد الأدنى 4 حصص، توصيل 30 جنيه)",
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
    sending: "جاري إرسال الطلب...",
    guideSections: [
      {
        title: "📌 إرشادات الطلب",
        blocks: [
          {
            heading: "➡ يُخبز طازجاً (± ساعة):",
            lines: [
              "يُحضّر المرتبك فور وصول الطلب.",
              "وقت التحضير حوالي ساعة واحدة (لا يشمل وقت طريق المندوب).",
              "شكراً جزيلاً لصبركم وانتظاركم!"
            ]
          },
          {
            heading: "➡ تعديل الطلب:",
            lines: [
              "يمكن تعديل القائمة/الإضافات فقط قبل بدء مرحلة وضع الإضافات.",
              "إذا بدأت مرحلة الإضافات، لا يمكن تعديل الطلب."
            ]
          },
          {
            heading: "➡ نظام الشراء:",
            lines: [
              "توصيل فقط (لا يوجد استلام من المكان).",
              "موقع المطبخ: أوجونج عشير (قرب التبة)."
            ]
          }
        ]
      },
      {
        title: "🍫 القائمة وشروط الإضافات",
        blocks: [
          {
            heading: "خيارات الإضافات:",
            lines: ["• رطبة: شوكولاتة وحليب", "• جافة: جبن، فول سوداني وأوريو"]
          },
          {
            heading: "الباقات:",
            lines: [
              "• إضافة واحدة – 95 جنيه (شوكولاتة فقط)",
              "• إضافتان – 100 جنيه",
              "• 3 إضافات – 110 جنيه",
              "• 4 إضافات – 120 جنيه",
              "• 5 إضافات – 130 جنيه"
            ]
          },
          {
            heading: "ملاحظة:",
            lines: ["عند طلب إضافتين أو أكثر، يجب اختيار إضافة رطبة واحدة على الأقل."]
          }
        ]
      },
      {
        title: "🛵 نطاق التوصيل",
        blocks: [
          {
            heading: "المناطق المجاورة:",
            lines: [
              "• التبة، العاشر، الحي الثامن، الحي التاسع، رابعة، الحي السابع وما حولها",
              "(رسوم التوصيل حسب تسعيرة المندوب)"
            ]
          },
          {
            heading: "منطقة الدراسة وما حولها:",
            lines: [
              "• رسوم التوصيل: 30 جنيه",
              "• الحد الأدنى للطلب: 4 حصص",
              "• يجب ذكر علامة مكان واضحة",
              "• إرسال الموقع لتسهيل وصول المندوب."
            ]
          }
        ]
      },
      {
        title: "💳 طرق الدفع",
        blocks: [
          {
            heading: "✿ نقداً (كاش):",
            lines: ["الدفع للمندوب عند الاستلام (يرجى تجهيز المبلغ بالضبط)."]
          },
          {
            heading: "✿ تحويل بنكي / محفظة:",
            lines: ["• BNI", "• DANA", "• SeaBank", "(ملاحظة: لا يتوفر QRIS حالياً)"]
          }
        ]
      },
      {
        title: "🔥 الحفظ والتسخين",
        blocks: [
          {
            heading: "نصائح للحفاظ على الطراوة:",
            lines: [
              "• يحفظ في علبة محكمة الغلق لمدة يوم في حرارة الغرفة أو 2-3 أيام في الثلاجة.",
              "• للتسخين: في مقلاة مغطاة على نار هادئة جداً لمدة 2-3 دقائق بدون زيت، أو في الميكروويف لمدة 20-30 ثانية."
            ]
          }
        ]
      }
    ]
  }
};

function getItemGroup(item: MenuItem): MainTab {
  const cat = String(item.Kategori || "").toLowerCase();
  const tipe = String(item.Tipe_Produk || "").toUpperCase();

  if (cat.includes("martabak") || tipe === "MARTABAK_PAKET") return "MARTABAK";
  if (cat.includes("catering")) return "CATERING";
  if (cat.includes("jasa") || cat.includes("kucing") || cat.includes("foto") || tipe === "JASA_WA") {
    return "JASA";
  }
  return "JAJANAN";
}

export default function YoufeePage() {
  const [lang, setLang] = useState<Lang>("ID");
  const [orderMode, setOrderMode] = useState<OrderMode>("REGULER");
  const [activeTab, setActiveTab] = useState<MainTab>("MARTABAK");
  const [showMartabakGuide, setShowMartabakGuide] = useState<boolean>(false);

  const [settings, setSettings] = useState<Settings>({});
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [toppings, setToppings] = useState<ToppingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [logoError, setLogoError] = useState<boolean>(false);

  // Testimoni state
  const [failedTesti, setFailedTesti] = useState<Record<string, boolean>>({});
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // Modals
  const [toppingModalItem, setToppingModalItem] = useState<MenuItem | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<ToppingItem[]>([]);
  const [detailModalItem, setDetailModalItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  // Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerWa, setCustomerWa] = useState("");
  const [area, setArea] = useState<"NASR" | "DARASAH">("NASR");
  const [address, setAddress] = useState("");
  const [shareloc, setShareloc] = useState("");
  const [poSchedule, setPoSchedule] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Tunai / Cash (Siapkan Uang Pas)");
  const [submitting, setSubmitting] = useState(false);

  const t = TEXT[lang];
  const isRtl = lang === "AR";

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
  const waAdmin = String(settings.wa_admin || "6282124859504").replace(/[^0-9]/g, "");

  const canOrderFood = orderMode === "PO" ? isPoEnabled : isStoreOpen;

  const visibleTestimonials = useMemo(
    () => TESTIMONI_IMAGES.filter((src) => !failedTesti[src]),
    [failedTesti]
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

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => getItemGroup(item) === activeTab);
  }, [menu, activeTab]);

  const availableToppings = useMemo(
    () => toppings.filter((top) => String(top.Tersedia || "YA").toUpperCase() === "YA"),
    [toppings]
  );

  // Cart calculations
  const totalQty = cart.reduce((sum, c) => sum + c.qty, 0);
  const subtotalLE = cart.reduce((sum, c) => sum + c.priceLE * c.qty, 0);
  const shippingLE = area === "DARASAH" ? 30 : 0;
  const totalLE = subtotalLE + shippingLE;
  const estIDR = totalLE * kursIdr;
  const darasahInvalid = area === "DARASAH" && totalQty < 4;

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
    const price = Number(item.Harga_LE) || 0;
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

  const handleBookServiceWA = (item: MenuItem) => {
    const name = getItemName(item);
    const msg =
      lang === "EN"
        ? `Hello Youfee Admin, I would like to inquire/book: *${name}* (${item.Kategori}). Could you share more details?`
        : lang === "AR"
        ? `مرحباً إدارة يوفي، أود الاستفسار أو الحجز لخدمة: *${name}* (${item.Kategori}). هل يمكن تزويدي بالتفاصيل؟`
        : `Halo Admin Youfee, saya ingin tanya/booking untuk: *${name}* (${item.Kategori}). Boleh minta info rincian & ketersediaannya?`;

    window.open(`https://wa.me/${waAdmin}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || darasahInvalid) return;
    if (!customerName.trim() || !customerWa.trim() || !address.trim()) return;
    if (orderMode === "PO" && !poSchedule.trim()) return;

    setSubmitting(true);

    const itemLines = cart.map((c, idx) => {
      const topText =
        c.toppings.length > 0 ? ` (${c.toppings.map((tp) => tp.Nama_ID).join(", ")})` : "";
      return `${idx + 1}. ${c.item.Nama_ID}${topText} x${c.qty} = ${c.priceLE * c.qty} LE`;
    });

    const areaText =
      area === "DARASAH" ? "Darasah (Ongkir 30 LE)" : "Wilayah Sekitar (Nasr City)";

    const payload = {
      tipe_order: orderMode,
      jadwal_antar_po: orderMode === "PO" ? poSchedule : "-",
      nama_pemesan: customerName,
      no_wa: customerWa,
      wilayah: areaText,
      detail_alamat_patokan: address,
      link_shareloc: shareloc || "-",
      item_pesanan: itemLines.join("\n"),
      catatan: notes || "-",
      metode_bayar: paymentMethod,
      subtotal_le: subtotalLE,
      ongkir_le: shippingLE,
      total_le: totalLE,
      kurs_dipakai: kursIdr,
      estimasi_idr: estIDR
    };

    try {
      if (SCRIPT_URL) {
        await fetch(SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
    } catch (err) {
      console.error("Log order error:", err);
    }

    const waMessage = [
      `*PESANAN BARU YOUFEE (${orderMode})*`,
      orderMode === "PO" ? `📅 Jadwal PO: ${poSchedule}` : "",
      `👤 Nama: ${customerName}`,
      `📱 No WA: ${customerWa}`,
      `📍 Wilayah: ${areaText}`,
      `🏠 Alamat & Patokan: ${address}`,
      shareloc ? `🗺️ Shareloc: ${shareloc}` : "",
      "",
      `*Daftar Pesanan:*`,
      ...itemLines,
      "",
      `📝 Catatan: ${notes || "-"}`,
      `💳 Bayar: ${paymentMethod}`,
      `Subtotal: ${subtotalLE} LE`,
      `Ongkir: ${shippingLE} LE`,
      `*Total: ${totalLE} LE* (≈ Rp ${estIDR.toLocaleString("id-ID")})`
    ]
      .filter(Boolean)
      .join("\n");

    setSubmitting(false);
    setCart([]);
    setCartOpen(false);
    window.open(`https://wa.me/${waAdmin}?text=${encodeURIComponent(waMessage)}`, "_blank");
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-[#FFFEEC] text-[#231F20] pb-28 font-sans"
    >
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

        {/* MODE ORDER TOGGLE */}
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

        {/* 4 MAIN CATEGORY TABS */}
        <nav className="flex border-b border-[#A88AED]/25 gap-5 overflow-x-auto no-scrollbar">
          {(["MARTABAK", "JAJANAN", "CATERING", "JASA"] as MainTab[]).map((tabKey) => (
            <button
              key={tabKey}
              onClick={() => setActiveTab(tabKey)}
              className={`pb-2.5 text-sm font-bold border-b-2 whitespace-nowrap transition ${
                activeTab === tabKey
                  ? "border-[#6B4EFF] text-[#6B4EFF]"
                  : "border-transparent text-gray-500 hover:text-[#231F20]"
              }`}
            >
              {t.tabs[tabKey]}
            </button>
          ))}
        </nav>

        {/* PANDUAN & INFO LENGKAP KHUSUS MARTABAK */}
        {activeTab === "MARTABAK" && (
          <div className="bg-white rounded-2xl border border-[#A88AED]/30 overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowMartabakGuide((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#6B4EFF] hover:bg-[#A88AED]/5 transition"
            >
              <span>ℹ️ {t.martabakGuideBtn}</span>
              <span className="text-sm shrink-0">{showMartabakGuide ? "▲" : "▼"}</span>
            </button>
            {showMartabakGuide && (
              <div className="px-4 pb-5 pt-3 border-t border-[#A88AED]/15 space-y-5">
                {t.guideSections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 pb-4 border-b border-[#A88AED]/15 last:border-b-0 last:pb-0"
                  >
                    <h3 className="text-xs font-extrabold tracking-wide text-[#6B4EFF]">
                      {sec.title}
                    </h3>
                    <div className="space-y-2.5">
                      {sec.blocks.map((blk, bIdx) => (
                        <div key={bIdx} className="space-y-1">
                          <p className="text-xs font-bold text-[#231F20]">{blk.heading}</p>
                          <div className="space-y-0.5 ps-2 text-xs text-gray-700 leading-relaxed">
                            {blk.lines.map((line, lIdx) => (
                              <p key={lIdx}>{line}</p>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MENU / SERVICE LIST */}
        {loading ? (
          <div className="text-center py-12 text-sm text-gray-500">{t.loading}</div>
        ) : filteredMenu.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-500">{t.emptyMenu}</div>
        ) : (
          <div className="space-y-3">
            {filteredMenu.map((item) => {
              const available = String(item.Tersedia || "YA").toUpperCase() === "YA";
              const tipe = String(item.Tipe_Produk || "BIASA").toUpperCase();
              const price = Number(item.Harga_LE) || 0;
              const isService =
                tipe === "JASA_WA" || activeTab === "CATERING" || activeTab === "JASA";
              const isMartabak = tipe === "MARTABAK_PAKET" || activeTab === "MARTABAK";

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
                            <p className="font-extrabold text-sm text-[#231F20]">{price} LE</p>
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

        {/* GALERI SCREENSHOT TESTIMONI (Selalu tampil di dalam tab Menu Martabak) */}
        {activeTab === "MARTABAK" && (
          <section className="pt-4 space-y-2.5">
            <div>
              <h2 className="font-extrabold text-sm text-[#231F20]">⭐ {t.testimoniTitle}</h2>
              <p className="text-[11px] text-gray-500">{t.testimoniHint}</p>
            </div>
            {visibleTestimonials.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
                {visibleTestimonials.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setZoomImage(src)}
                    className="snap-start shrink-0 w-44 h-64 rounded-2xl overflow-hidden border border-[#A88AED]/25 bg-white shadow-sm"
                  >
                    <img
                      src={src}
                      alt="Testimoni Pelanggan Youfee"
                      className="w-full h-full object-cover"
                      onError={() =>
                        setFailedTesti((prev) => ({
                          ...prev,
                          [src]: true
                        }))
                      }
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-[#A88AED]/40 p-4 text-center text-xs text-gray-500">
                {t.testimoniEmpty}
              </div>
            )}
          </section>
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

      {/* ZOOM TESTIMONI MODAL */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="relative max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setZoomImage(null)}
              className="absolute -top-10 end-0 text-white text-sm font-bold bg-white/20 px-3 py-1 rounded-full"
            >
              ✕ {t.close}
            </button>
            <img
              src={zoomImage}
              alt="Detail Testimoni"
              className="w-full max-h-[82vh] object-contain rounded-2xl bg-black"
            />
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
                onClick={() => handleBookServiceWA(detailModalItem)}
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

            {/* Cart Items */}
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

            {/* Checkout Form */}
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
                  onChange={(e) => setArea(e.target.value as "NASR" | "DARASAH")}
                  className="w-full rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="NASR">{t.areaNasr}</option>
                  <option value="DARASAH">{t.areaDarasah}</option>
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

              {/* Totals */}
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
