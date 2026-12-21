import type { Locale, ProductCategory } from "./types";

export const CATEGORY_LABELS: Record<Locale, Record<ProductCategory | "all", string>> = {
  en: {
    all: "All items",
    medicine: "Medicines",
    medical_device: "Medical devices",
    surgical_consumable: "Surgical consumables",
    nutraceutical: "Nutraceuticals",
  },
  hi: {
    all: "सभी वस्तुएं",
    medicine: "दवाइयां",
    medical_device: "चिकित्सा उपकरण",
    surgical_consumable: "सर्जिकल सामग्री",
    nutraceutical: "न्यूट्रास्यूटिकल्स",
  },
};

export const STOREFRONT_COPY: Record<
  Locale,
  {
    regulatoryCitation: string;
    licenceLabel: string;
    addressLabel: string;
    hoursLabel: string;
    pharmacistHeading: string;
    onDutyStamp: string;
    primaryStamp: string;
    upspcLabel: string;
    lastUpdatedLabel: string;
    stockFreshStamp: string;
    stockWarnStamp: string;
    stockOverdueStamp: string;
    searchPlaceholder: string;
    noResults: string;
    clearFilters: string;
    genericSaltCol: string;
    brandCol: string;
    mfgCol: string;
    ptrCol: string;
    ptrTag: string;
    ptcCol: string;
    mrpCol: string;
    spreadCol: string;
    statusCol: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    askWhatsapp: string;
    hospitalDisclaimer: string;
    batchesToggle: string;
    findSubstitutes: string;
    liveSyncLabel: string;
    retailPrivacyNote: string;
    helplineNote: string;
  }
> = {
  en: {
    regulatoryCitation: "UP FSDA Circular FSDA/OC/2026-27/3208",
    licenceLabel: "Drug licence numbers",
    addressLabel: "Licensed premises",
    hoursLabel: "Hours",
    pharmacistHeading: "Registered pharmacist",
    onDutyStamp: "On duty",
    primaryStamp: "Appointed",
    upspcLabel: "UPSPC Reg. No.",
    lastUpdatedLabel: "Last stock updated",
    stockFreshStamp: "Updated within 7 days",
    stockWarnStamp: "Update due soon",
    stockOverdueStamp: "Update overdue (7+ days)",
    searchPlaceholder: "Search brand, generic salt, or manufacturer",
    noResults: "No items match this search.",
    clearFilters: "Clear filters",
    genericSaltCol: "Generic salt / formula",
    brandCol: "Brand & pack",
    mfgCol: "Manufacturer",
    ptrCol: "Net landed PTR",
    ptrTag: "Incl. GST",
    ptcCol: "PTC (billed)",
    mrpCol: "MRP",
    spreadCol: "Spread",
    statusCol: "Stock status",
    inStock: "In stock",
    lowStock: "Low stock",
    outOfStock: "Out of stock",
    askWhatsapp: "Ask on WhatsApp",
    hospitalDisclaimer:
      "The difference between Net Landed PTR (Incl. GST and free scheme adjustments) and PTC covers cold-chain storage, staffing, expiry wastage, and operating overheads. It does not represent net profit.",
    batchesToggle: "Active batches",
    findSubstitutes: "Compare same salt",
    liveSyncLabel: "Live updates active",
    retailPrivacyNote:
      "Retail pharmacy disclosure: Form 20/21 licence details, registered pharmacist profile, and live stock availability. Purchase pricing is hidden in retail mode.",
    helplineNote: "Adverse Drug Reaction Helpline (PvPI): 1800-180-3024",
  },
  hi: {
    regulatoryCitation: "यूपी एफएसडीए परिपत्र FSDA/OC/2026-27/3208",
    licenceLabel: "ड्रग लाइसेंस संख्या",
    addressLabel: "लाइसेंस प्राप्त परिसर",
    hoursLabel: "खुलने का समय",
    pharmacistHeading: "पंजीकृत फार्मासिस्ट",
    onDutyStamp: "ड्यूटी पर",
    primaryStamp: "नियुक्त",
    upspcLabel: "UPSPC पंजीकरण सं.",
    lastUpdatedLabel: "स्टॉक अंतिम अपडेट",
    stockFreshStamp: "7 दिन में अपडेट किया गया",
    stockWarnStamp: "अपडेट शीघ्र आवश्यक",
    stockOverdueStamp: "अपडेट लंबित (7+ दिन)",
    searchPlaceholder: "ब्रांड, जेनेरिक सॉल्ट या कंपनी खोजें",
    noResults: "इस खोज से कोई वस्तु मेल नहीं खाती।",
    clearFilters: "फ़िल्टर हटाएं",
    genericSaltCol: "जेनेरिक सॉल्ट / फॉर्मूला",
    brandCol: "ब्रांड और पैक",
    mfgCol: "निर्माता कंपनी",
    ptrCol: "नेट लैंडेड PTR",
    ptrTag: "GST सहित",
    ptcCol: "PTC (बिक्री मूल्य)",
    mrpCol: "MRP",
    spreadCol: "अंतर",
    statusCol: "स्टॉक स्थिति",
    inStock: "उपलब्ध",
    lowStock: "कम स्टॉक",
    outOfStock: "स्टॉक समाप्त",
    askWhatsapp: "व्हाट्सऐप पर पूछें",
    hospitalDisclaimer:
      "नेट लैंडेड PTR (GST और स्कीम समायोजन सहित) और PTC के बीच के अंतर में कोल्ड-चेन, स्टाफ, एक्सपायरी नुकसान और संचालन खर्च शामिल हैं। यह शुद्ध लाभ नहीं है।",
    batchesToggle: "सक्रिय बैच",
    findSubstitutes: "समान सॉल्ट देखें",
    liveSyncLabel: "लाइव अपडेट चालू",
    retailPrivacyNote:
      "खुदरा मेडिकल स्टोर प्रकटीकरण: फॉर्म 20/21 लाइसेंस, पंजीकृत फार्मासिस्ट विवरण और स्टॉक स्थिति। खुदरा मोड में खरीद मूल्य प्रदर्शित नहीं किया जाता।",
    helplineNote: "दवा दुष्प्रभाव हेल्पलाइन (PvPI): 1800-180-3024",
  },
};

export const FORM_TYPE_LABELS: Record<string, string> = {
  form_20: "Form 20",
  form_21: "Form 21",
  form_20b: "Form 20B",
  form_21b: "Form 21B",
};
