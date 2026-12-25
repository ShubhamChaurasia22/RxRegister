import type { Locale, ProductCategory, SiteCustomCopy } from "./types";

export interface StorefrontCopy {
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
  qtyCol: string;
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
  navHome: string;
  navLicences: string;
  navPharmacists: string;
  navMedicines: string;
  navContact: string;
  faqHeading: string;
}

const EN_CATEGORY_LABELS: Record<ProductCategory | "all", string> = {
  all: "All items",
  medicine: "Medicines",
  medical_device: "Medical devices",
  surgical_consumable: "Surgical consumables",
  nutraceutical: "Nutraceuticals",
};

const HI_CATEGORY_LABELS: Record<ProductCategory | "all", string> = {
  all: "सभी वस्तुएं",
  medicine: "दवाइयां",
  medical_device: "चिकित्सा उपकरण",
  surgical_consumable: "सर्जिकल सामग्री",
  nutraceutical: "न्यूट्रास्यूटिकल्स",
};

const MR_CATEGORY_LABELS: Record<ProductCategory | "all", string> = {
  all: "सर्व वस्तू",
  medicine: "औषधे",
  medical_device: "वैद्यकीय उपकरणे",
  surgical_consumable: "सर्जिकल साहित्य",
  nutraceutical: "न्यूट्रास्युटिकल्स",
};

export const CATEGORY_LABELS: Record<string, Record<ProductCategory | "all", string>> = {
  en: EN_CATEGORY_LABELS,
  hi: HI_CATEGORY_LABELS,
  mr: MR_CATEGORY_LABELS,
  gu: { all: "બધી વસ્તુઓ", medicine: "દવાઓ", medical_device: "તબીબી ઉપકરણો", surgical_consumable: "સર્જિકલ સામગ્રી", nutraceutical: "ન્યુટ્રાસ્યુટિકલ્સ" },
  bn: { all: "সকল পণ্য", medicine: "ওষুধ", medical_device: "চিকিৎসা সরঞ্জাম", surgical_consumable: "সার্জিক্যাল সামগ্রী", nutraceutical: "নিউট্রাসিউটিক্যালস" },
  ta: { all: "அனைத்தும்", medicine: "மருந்துகள்", medical_device: "மருத்துவ சாதனங்கள்", surgical_consumable: "அறுவை சிகிச்சை பொருட்கள்", nutraceutical: "ஊட்டச்சத்து பொருட்கள்" },
  te: { all: "అన్నీ", medicine: "మందులు", medical_device: "వైద్య పరికరాలు", surgical_consumable: "సర్జికల్ వస్తువులు", nutraceutical: "న్యూట్రాస్యూటికల్స్" },
  kn: { all: "ಎಲ್ಲಾ ವಸ್ತುಗಳು", medicine: "ಔಷಧಿಗಳು", medical_device: "ವೈದ್ಯಕೀಯ ಉಪಕರಣಗಳು", surgical_consumable: "ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಸಾಮಗ್ರಿ", nutraceutical: "ನ್ಯೂಟ್ರಾಸ್ಯುಟಿಕಲ್ಸ್" },
  ml: { all: "എല്ലാം", medicine: "മരുന്നുകൾ", medical_device: "മെഡിക്കൽ ഉപകരണങ്ങൾ", surgical_consumable: "സർജിക്കൽ സാമഗ്രികൾ", nutraceutical: "ന്യൂട്രാസ്യൂട്ടിക്കൽസ്" },
  pa: { all: "ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ", medicine: "ਦਵਾਈਆਂ", medical_device: "ਮੈਡੀਕਲ ਉਪਕਰਣ", surgical_consumable: "ਸਰਜੀਕਲ ਸਮੱਗਰੀ", nutraceutical: "ਨਿਊਟ੍ਰਾਸਿਊਟੀਕਲਸ" },
  or: { all: "ସମସ୍ତ ସାମଗ୍ରୀ", medicine: "ଔଷଧ", medical_device: "ଚିକିତ୍ସା ଉପକରଣ", surgical_consumable: "ସର୍ଜିକାଲ୍ ସାମଗ୍ରୀ", nutraceutical: "ନ୍ୟୁଟ୍ରାସ୍ୟୁଟିକାଲ୍ସ" },
};

const EN_COPY: StorefrontCopy = {
  regulatoryCitation: "State Drug Authority Compliance",
  licenceLabel: "Drug licence numbers",
  addressLabel: "Licensed premises",
  hoursLabel: "Hours",
  pharmacistHeading: "Registered pharmacist",
  onDutyStamp: "On duty",
  primaryStamp: "Appointed",
  upspcLabel: "Reg. No.",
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
  qtyCol: "Qty",
  statusCol: "Stock status",
  inStock: "In stock",
  lowStock: "Limited stock",
  outOfStock: "Out of stock",
  askWhatsapp: "Ask on WhatsApp",
  hospitalDisclaimer:
    "The difference between Net Landed PTR (Incl. GST and free scheme adjustments) and PTC covers cold-chain storage, staffing, expiry wastage, and operating overheads. It does not represent net profit.",
  batchesToggle: "Active batches",
  findSubstitutes: "Compare same salt",
  liveSyncLabel: "Real-time stock sync active",
  retailPrivacyNote:
    "Retail pharmacy disclosure: Form 20/21 licence details, registered pharmacist profile, and live stock availability. Purchase pricing is hidden in retail mode.",
  helplineNote: "Adverse Drug Reaction Helpline (PvPI): 1800-180-3024",
  navHome: "Home",
  navLicences: "License Details",
  navPharmacists: "Registered Pharmacists",
  navMedicines: "Medicines",
  navContact: "Contact",
  faqHeading: "Pharmacy & Compliance FAQs",
};

const HI_COPY: StorefrontCopy = {
  regulatoryCitation: "राज्य औषधि प्रशासन अनुपालन",
  licenceLabel: "ड्रग लाइसेंस संख्या",
  addressLabel: "लाइसेंस प्राप्त परिसर",
  hoursLabel: "खुलने का समय",
  pharmacistHeading: "पंजीकृत फार्मासिस्ट",
  onDutyStamp: "ड्यूटी पर",
  primaryStamp: "नियुक्त",
  upspcLabel: "पंजीकरण सं.",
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
  qtyCol: "मात्रा",
  statusCol: "उपलब्धता",
  inStock: "स्टॉक में उपलब्ध",
  lowStock: "सीमित स्टॉक",
  outOfStock: "स्टॉक समाप्त",
  askWhatsapp: "व्हाट्सऐप पर पूछें",
  hospitalDisclaimer:
    "नेट लैंडेड PTR (GST व स्कीम समायोजन सहित) और PTC के बीच का अंतर कोल्ड-चेन, स्टाफ, एक्सपायरी नुकसान और संचालन खर्च को दर्शाता है, शुद्ध लाभ को नहीं।",
  batchesToggle: "सक्रिय बैच",
  findSubstitutes: "समान सॉल्ट देखें",
  liveSyncLabel: "लाइव स्टॉक सिंक सक्रिय",
  retailPrivacyNote:
    "रिटेल फार्मेसी प्रकटीकरण: फॉर्म 20/21 लाइसेंस विवरण, पंजीकृत फार्मासिस्ट प्रोफाइल और लाइव स्टॉक उपलब्धता। रिटेल मोड में खरीद मूल्य छिपा रहता है।",
  helplineNote: "औषधि प्रतिकूल प्रभाव हेल्पलाइन (PvPI): 1800-180-3024",
  navHome: "होम",
  navLicences: "लाइसेंस विवरण",
  navPharmacists: "पंजीकृत फार्मासिस्ट",
  navMedicines: "दवाइयां",
  navContact: "संपर्क",
  faqHeading: "सामान्य प्रश्न (FAQs)",
};

const MR_COPY: StorefrontCopy = {
  ...EN_COPY,
  regulatoryCitation: "राज्य अन्न व औषध प्रशासन अनुपालन",
  licenceLabel: "औषध परवाना क्रमांक",
  addressLabel: "परवानाधारक पत्ता",
  hoursLabel: "वेळ",
  pharmacistHeading: "नोंदणीकृत फार्मासिस्ट",
  onDutyStamp: "ड्युटीवर",
  primaryStamp: "नियुक्त",
  upspcLabel: "नोंदणी क्र.",
  lastUpdatedLabel: "शेवटचा स्टॉक अपडेट",
  stockFreshStamp: "७ दिवसांत अपडेट केले",
  stockWarnStamp: "लवकरच अपडेट आवश्यक",
  stockOverdueStamp: "अपडेट प्रलंबित (७+ दिवस)",
  searchPlaceholder: "ब्रँड, जेनेरिक सॉल्ट किंवा कंपनी शोधा",
  noResults: "या शोधाशी कोणतीही वस्तू जुळत नाही.",
  clearFilters: "फिल्टर काढा",
  genericSaltCol: "जेनेरिक सॉल्ट / फॉर्म्युला",
  brandCol: "ब्रँड आणि पॅक",
  mfgCol: "निर्माता",
  qtyCol: "प्रमाण",
  statusCol: "स्टॉक स्थिती",
  inStock: "स्टॉकमध्ये उपलब्ध",
  lowStock: "मर्यादित स्टॉक",
  outOfStock: "स्टॉक संपला",
  askWhatsapp: "व्हॉट्सअॅपवर विचारा",
  liveSyncLabel: "रिअल-टाइम स्टॉक सिंक सक्रिय",
  navHome: "मुख्यपृष्ठ",
  navLicences: "परवाना तपशील",
  navPharmacists: "नोंदणीकृत फार्मासिस्ट",
  navMedicines: "औषधे",
  navContact: "संपर्क",
  faqHeading: "नेहमी विचारले जाणारे प्रश्न",
};

const REGIONAL_OVERRIDES: Partial<Record<Locale, Partial<StorefrontCopy>>> = {
  gu: {
    licenceLabel: "ડ્રગ લાઇસન્સ નંબર",
    pharmacistHeading: "રજિસ્ટર્ડ ફાર્માસિસ્ટ",
    searchPlaceholder: "દવા, જેનેરિક સોલ્ટ અથવા કંપની શોધો",
    inStock: "સ્ટોકમાં છે",
    lowStock: "મર્યાદિત સ્ટોક",
    outOfStock: "સ્ટોક નથી",
    navHome: "હોમ",
    navLicences: "લાઇસન્સ વિગતો",
    navPharmacists: "ફાર્માસિસ્ટ",
    navMedicines: "દવાઓ",
    navContact: "સંપર્ક",
  },
  bn: {
    licenceLabel: "ড্রাগ লাইসেন্স নম্বর",
    pharmacistHeading: "নিবন্ধিত ফার্মাসিস্ট",
    searchPlaceholder: "ওষুধ, জেনেরিক সল্ট বা কোম্পানি খুঁজুন",
    inStock: "স্টকে আছে",
    lowStock: "সীমিত স্টক",
    outOfStock: "স্টক শেষ",
    navHome: "হোম",
    navLicences: "লাইসেন্স তথ্য",
    navPharmacists: "ফার্মাসিস্ট",
    navMedicines: "ওষুধ",
    navContact: "যোগাযোগ",
  },
  ta: {
    licenceLabel: "மருந்து உரிம எண்",
    pharmacistHeading: "பதிவு செய்யப்பட்ட மருந்தாளர்",
    searchPlaceholder: "மருந்து, ஜெனரிக் சால்ட் அல்லது நிறுவனம் தேடுக",
    inStock: "கையிருப்பில் உள்ளது",
    lowStock: "குறைந்த கையிருப்பு",
    outOfStock: "கையிருப்பு இல்லை",
    navHome: "முகப்பு",
    navLicences: "உரிம விவரம்",
    navPharmacists: "மருந்தாளர்கள்",
    navMedicines: "மருந்துகள்",
    navContact: "தொடர்பு",
  },
  te: {
    licenceLabel: "డ్రగ్ లైసెన్స్ నంబర్",
    pharmacistHeading: "నమోదిత ఫార్మసిస్ట్",
    searchPlaceholder: "మందు, జెనరిక్ సాల్ట్ లేదా కంపెనీ వెతకండి",
    inStock: "స్టాక్‌లో ఉంది",
    lowStock: "పరిమిత స్టాక్",
    outOfStock: "స్టాక్ లేదు",
    navHome: "హోమ్",
    navLicences: "లైసెన్స్ వివరాలు",
    navPharmacists: "ఫార్మసిస్టులు",
    navMedicines: "మందులు",
    navContact: "సంప్రదించండి",
  },
  kn: {
    licenceLabel: "ಔಷಧ ಪರವಾನಗಿ ಸಂಖ್ಯೆ",
    pharmacistHeading: "ನೋಂದಾಯಿತ ಫಾರ್ಮಸಿಸ್ಟ್",
    searchPlaceholder: "ಔಷಧಿ, ಜೆನೆರಿಕ್ ಸಾಲ್ಟ್ ಅಥವಾ ಕಂಪನಿ ಹುಡುಕಿ",
    inStock: "ಲಭ್ಯವಿದೆ",
    lowStock: "ಸೀಮಿತ ಸ್ಟಾಕ್",
    outOfStock: "ಸ್ಟಾಕ್ ಇಲ್ಲ",
    navHome: "ಮುಖಪುಟ",
    navLicences: "ಪರವಾನಗಿ ವಿವರ",
    navPharmacists: "ಫಾರ್ಮಸಿಸ್ಟ್‌ಗಳು",
    navMedicines: "ಔಷಧಿಗಳು",
    navContact: "ಸಂಪರ್ಕ",
  },
  ml: {
    licenceLabel: "ഡ്രഗ് ലൈസൻസ് നമ്പർ",
    pharmacistHeading: "രജിസ്റ്റർ ചെയ്ത ഫാർമസിസ്റ്റ്",
    searchPlaceholder: "മരുന്ന്, ജനറിക് സാൾട്ട് അല്ലെങ്കിൽ കമ്പനി തിരയുക",
    inStock: "സ്റ്റോക്കുണ്ട്",
    lowStock: "പരിമിതമായ സ്റ്റോക്ക്",
    outOfStock: "സ്റ്റോക്കില്ല",
    navHome: "ഹോം",
    navLicences: "ലൈസൻസ് വിവരങ്ങൾ",
    navPharmacists: "ഫാർമസിസ്റ്റുകൾ",
    navMedicines: "മരുന്നുകൾ",
    navContact: "ബന്ധപ്പെടുക",
  },
  pa: {
    licenceLabel: "ਡਰੱਗ ਲਾਇਸੈਂਸ ਨੰਬਰ",
    pharmacistHeading: "ਰਜਿਸਟਰਡ ਫਾਰਮਾਸਿਸਟ",
    searchPlaceholder: "ਦਵਾਈ, ਜੈਨਰਿਕ ਸਾਲਟ ਜਾਂ ਕੰਪਨੀ ਲੱਭੋ",
    inStock: "ਸਟਾਕ ਵਿੱਚ ਹੈ",
    lowStock: "ਸੀਮਤ ਸਟਾਕ",
    outOfStock: "ਸਟਾਕ ਖਤਮ",
    navHome: "ਹੋਮ",
    navLicences: "ਲਾਇਸੈਂਸ ਵੇਰਵਾ",
    navPharmacists: "ਫਾਰਮਾਸਿਸਟ",
    navMedicines: "ਦਵਾਈਆਂ",
    navContact: "ਸੰਪਰਕ",
  },
  or: {
    licenceLabel: "ଡ୍ରଗ୍ ଲାଇସେନ୍ସ ନମ୍ବର",
    pharmacistHeading: "ପଞ୍ଜୀକୃତ ଫାର୍ମାସିଷ୍ଟ",
    searchPlaceholder: "ଔଷଧ, ଜେନେରିକ୍ ସଲ୍ଟ କିମ୍ବା କମ୍ପାନୀ ଖୋଜନ୍ତୁ",
    inStock: "ଷ୍ଟକ୍ ଅଛି",
    lowStock: "ସୀମିତ ଷ୍ଟକ୍",
    outOfStock: "ଷ୍ଟକ୍ ନାହିଁ",
    navHome: "ହୋମ୍",
    navLicences: "ଲାଇସେନ୍ସ ବିବରଣୀ",
    navPharmacists: "ଫାର୍ମାସିଷ୍ଟ",
    navMedicines: "ଔଷଧ",
    navContact: "ଯୋଗାଯୋଗ",
  },
};

export const STOREFRONT_COPY: Record<Locale, StorefrontCopy> = {
  en: EN_COPY,
  hi: HI_COPY,
  mr: MR_COPY,
  gu: { ...EN_COPY, ...REGIONAL_OVERRIDES.gu },
  bn: { ...EN_COPY, ...REGIONAL_OVERRIDES.bn },
  ta: { ...EN_COPY, ...REGIONAL_OVERRIDES.ta },
  te: { ...EN_COPY, ...REGIONAL_OVERRIDES.te },
  kn: { ...EN_COPY, ...REGIONAL_OVERRIDES.kn },
  ml: { ...EN_COPY, ...REGIONAL_OVERRIDES.ml },
  pa: { ...EN_COPY, ...REGIONAL_OVERRIDES.pa },
  or: { ...EN_COPY, ...REGIONAL_OVERRIDES.or },
};

export const FORM_TYPE_LABELS: Record<string, string> = {
  form_20: "Form 20 (Retail)",
  form_21: "Form 21 (Schedule C/C1)",
  form_20b: "Form 20B (Wholesale)",
  form_21b: "Form 21B (Wholesale C/C1)",
};

export function getCategoryLabels(locale: Locale) {
  return CATEGORY_LABELS[locale] ?? EN_CATEGORY_LABELS;
}

export function getStorefrontCopy(
  locale: Locale,
  _customCopy?: SiteCustomCopy | null
): StorefrontCopy {
  return STOREFRONT_COPY[locale] ?? EN_COPY;
}
