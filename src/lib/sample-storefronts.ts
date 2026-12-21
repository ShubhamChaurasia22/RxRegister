import { calculatePtrTiers } from "./pricing";
import type { PublicStorefrontPayload } from "./types";

function makeHospitalItem(input: {
  category: "medicine" | "medical_device" | "surgical_consumable" | "nutraceutical";
  brand_name: string;
  generic_salt: string;
  dosage_form: string;
  pack_size: string;
  manufacturer_name: string;
  marketer_name: string;
  batches: Array<{
    batch_no: string;
    expiry_date: string;
    invoice_ptr: number;
    gst_slab: number;
    trade_discount_pct: number;
    scheme_paid_qty: number;
    scheme_free_qty: number;
    ptc_price: number;
    mrp: number;
    stock_status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  }>;
}) {
  const computedBatches = input.batches.map((b) => {
    const tiers = calculatePtrTiers({
      invoicePtr: b.invoice_ptr,
      gstSlab: b.gst_slab,
      tradeDiscountPct: b.trade_discount_pct,
      schemePaidQty: b.scheme_paid_qty,
      schemeFreeQty: b.scheme_free_qty,
    });
    return {
      ...b,
      gst_inclusive_ptr: tiers.gstInclusivePtr,
      net_effective_ptr: tiers.netEffectivePtr,
    };
  });
  const primary = computedBatches[0];
  const spreadAmount = Math.round((primary.ptc_price - primary.net_effective_ptr) * 100) / 100;
  const spreadPct =
    primary.net_effective_ptr > 0
      ? Math.round((spreadAmount / primary.net_effective_ptr) * 1000) / 10
      : 0;

  return {
    category: input.category,
    brand_name: input.brand_name,
    generic_salt: input.generic_salt,
    dosage_form: input.dosage_form,
    pack_size: input.pack_size,
    manufacturer_name: input.manufacturer_name,
    marketer_name: input.marketer_name,
    stock_status: primary.stock_status,
    net_effective_ptr: primary.net_effective_ptr,
    ptc_price: primary.ptc_price,
    mrp: primary.mrp,
    gst_slab: primary.gst_slab,
    spread_amount: spreadAmount,
    spread_pct: spreadPct,
    active_batch_count: computedBatches.length,
    batches: computedBatches,
  };
}

export const SAMPLE_HOSPITAL_STOREFRONT: PublicStorefrontPayload = {
  version: 1,
  tenant: {
    firm_legal_name: "Swaroop Nagar Care Hospital Pharmacy (Sample Demo)",
    display_name_en: "Swaroop Nagar Care Hospital Pharmacy",
    display_name_hi: "स्वरूप नगर केयर हॉस्पिटल फार्मेसी",
    pharmacy_type: "hospital",
    slug: "swaroop-hospital-kanpur",
    premises_address: "113/42, Swaroop Nagar, Near Motijheel Gate",
    district_code: "UP-KN",
    district_name_en: "Kanpur Nagar",
    district_name_hi: "कानपुर नगर",
    pincode: "208002",
    operating_hours: "Open 24 Hours (In-Patient & OPD)",
    logo_url: null,
    last_stock_updated_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    compliance_state: "COMPLIANT_GREEN",
    whatsapp_number: null,
    enable_whatsapp_inquiry: false,
  },
  licences: [
    {
      form_type: "form_20",
      licence_number: "UP-KN-20-DEMO01",
      licence_holder_name: "Swaroop Nagar Care Hospital Pvt. Ltd.",
      issue_date: "2023-04-01",
      expiry_date: "2028-03-31",
      verification_status: "verified",
    },
    {
      form_type: "form_21",
      licence_number: "UP-KN-21-DEMO01",
      licence_holder_name: "Swaroop Nagar Care Hospital Pvt. Ltd.",
      issue_date: "2023-04-01",
      expiry_date: "2028-03-31",
      verification_status: "verified",
    },
  ],
  on_duty_pharmacist: {
    full_name: "Ananya Shukla (Sample)",
    qualification: "B.Pharm",
    upspc_reg_no: "UPSPC-DEMO-10421",
    upspc_valid_upto: "2029-12-31",
    photo_url: null,
    is_on_duty: true,
    otp_verified: true,
  },
  catalog: [
    makeHospitalItem({
      category: "medicine",
      brand_name: "Meronem 1g",
      generic_salt: "Meropenem 1g",
      dosage_form: "Injection Vial",
      pack_size: "Vial of 1g",
      manufacturer_name: "Pfizer Ltd",
      marketer_name: "Pfizer Ltd",
      batches: [
        {
          batch_no: "MRN26A1",
          expiry_date: "2027-08-31",
          invoice_ptr: 620,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 10,
          scheme_free_qty: 1,
          ptc_price: 1180,
          mrp: 1450,
          stock_status: "IN_STOCK",
        },
        {
          batch_no: "MRN26B4",
          expiry_date: "2028-02-28",
          invoice_ptr: 635,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 1210,
          mrp: 1450,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medicine",
      brand_name: "Meroplan 1g",
      generic_salt: "Meropenem 1g",
      dosage_form: "Injection Vial",
      pack_size: "Vial of 1g",
      manufacturer_name: "Cipla Ltd",
      marketer_name: "Cipla Ltd",
      batches: [
        {
          batch_no: "MPL9012",
          expiry_date: "2027-11-30",
          invoice_ptr: 310,
          gst_slab: 12,
          trade_discount_pct: 5,
          scheme_paid_qty: 10,
          scheme_free_qty: 2,
          ptc_price: 580,
          mrp: 1120,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medicine",
      brand_name: "Monocef-SB 1.5g",
      generic_salt: "Ceftriaxone 1g + Sulbactam 500mg",
      dosage_form: "Injection Vial",
      pack_size: "Vial of 1.5g",
      manufacturer_name: "Aristo Pharmaceuticals",
      marketer_name: "Aristo Pharmaceuticals",
      batches: [
        {
          batch_no: "MCS4410",
          expiry_date: "2027-09-30",
          invoice_ptr: 68,
          gst_slab: 12,
          trade_discount_pct: 2,
          scheme_paid_qty: 10,
          scheme_free_qty: 1,
          ptc_price: 138,
          mrp: 179,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medicine",
      brand_name: "Augmentin 625 Duo",
      generic_salt: "Amoxycillin 500mg + Clavulanic Acid 125mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 10 Tabs",
      manufacturer_name: "GlaxoSmithKline Pharmaceuticals",
      marketer_name: "GSK",
      batches: [
        {
          batch_no: "AUG7781",
          expiry_date: "2027-10-31",
          invoice_ptr: 142,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 198,
          mrp: 223.4,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medicine",
      brand_name: "Moxikind-CV 625",
      generic_salt: "Amoxycillin 500mg + Clavulanic Acid 125mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 10 Tabs",
      manufacturer_name: "Mankind Pharma Ltd",
      marketer_name: "Mankind Pharma Ltd",
      batches: [
        {
          batch_no: "MKV2219",
          expiry_date: "2027-12-31",
          invoice_ptr: 105,
          gst_slab: 12,
          trade_discount_pct: 3,
          scheme_paid_qty: 10,
          scheme_free_qty: 1,
          ptc_price: 162,
          mrp: 201.5,
          stock_status: "LOW_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medicine",
      brand_name: "Dolo 650",
      generic_salt: "Paracetamol 650mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "Micro Labs Ltd",
      marketer_name: "Micro Labs Ltd",
      batches: [
        {
          batch_no: "DLO6601",
          expiry_date: "2028-04-30",
          invoice_ptr: 22.8,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 32.5,
          mrp: 35.1,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medical_device",
      brand_name: "BD Venflon Pro Safety 20G",
      generic_salt: "IV Cannula with Safety Mechanism 20G",
      dosage_form: "Cannula",
      pack_size: "1 Piece",
      manufacturer_name: "Becton Dickinson India",
      marketer_name: "BD India",
      batches: [
        {
          batch_no: "BDV2091",
          expiry_date: "2029-03-31",
          invoice_ptr: 64,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 145,
          mrp: 198,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medical_device",
      brand_name: "Poly Medicure IV Cannula 22G",
      generic_salt: "IV Cannula with Injection Port 22G",
      dosage_form: "Cannula",
      pack_size: "1 Piece",
      manufacturer_name: "Poly Medicure Ltd",
      marketer_name: "Polymed",
      batches: [
        {
          batch_no: "PMC2214",
          expiry_date: "2028-11-30",
          invoice_ptr: 29,
          gst_slab: 12,
          trade_discount_pct: 5,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 88,
          mrp: 130,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "medical_device",
      brand_name: "Accu-Chek Active Strips",
      generic_salt: "Blood Glucose Test Strips",
      dosage_form: "Diagnostic Strip",
      pack_size: "Pack of 50 Strips",
      manufacturer_name: "Roche Diabetes Care",
      marketer_name: "Roche India",
      batches: [
        {
          batch_no: "ACK5012",
          expiry_date: "2027-06-30",
          invoice_ptr: 790,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 1049,
          mrp: 1125,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "surgical_consumable",
      brand_name: "Romsons Sterile IV Set",
      generic_salt: "Disposable Macro Drip IV Infusion Set",
      dosage_form: "Infusion Set",
      pack_size: "1 Piece",
      manufacturer_name: "Romsons Scientific & Surgical",
      marketer_name: "Romsons",
      batches: [
        {
          batch_no: "RIV9011",
          expiry_date: "2028-10-31",
          invoice_ptr: 18,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 10,
          scheme_free_qty: 1,
          ptc_price: 68,
          mrp: 115,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "surgical_consumable",
      brand_name: "Dispovan 5ml Syringe",
      generic_salt: "Sterile Single-Use Syringe with Needle 5ml",
      dosage_form: "Syringe",
      pack_size: "1 Piece",
      manufacturer_name: "Hindustan Syringes & Medical Devices",
      marketer_name: "HMD",
      batches: [
        {
          batch_no: "DSP5029",
          expiry_date: "2029-01-31",
          invoice_ptr: 4.2,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 12,
          mrp: 16,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "surgical_consumable",
      brand_name: "Ethicon Vicryl 3-0 Suture",
      generic_salt: "Polyglactin 910 Absorbable Surgical Suture",
      dosage_form: "Suture",
      pack_size: "1 Foil",
      manufacturer_name: "Johnson & Johnson Pvt Ltd",
      marketer_name: "Ethicon",
      batches: [
        {
          batch_no: "VCR3011",
          expiry_date: "2028-08-31",
          invoice_ptr: 340,
          gst_slab: 12,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 590,
          mrp: 745,
          stock_status: "OUT_OF_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "nutraceutical",
      brand_name: "Shelcal 500",
      generic_salt: "Elemental Calcium 500mg + Vitamin D3 250 IU",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "Torrent Pharmaceuticals",
      marketer_name: "Torrent Pharma",
      batches: [
        {
          batch_no: "SHC5018",
          expiry_date: "2027-12-31",
          invoice_ptr: 96,
          gst_slab: 18,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 138,
          mrp: 148,
          stock_status: "IN_STOCK",
        },
      ],
    }),
    makeHospitalItem({
      category: "nutraceutical",
      brand_name: "Ensure Vanilla 400g",
      generic_salt: "Balanced Nutritional Supplement Powder",
      dosage_form: "Powder",
      pack_size: "Tin of 400g",
      manufacturer_name: "Abbott Healthcare",
      marketer_name: "Abbott Nutrition",
      batches: [
        {
          batch_no: "ENS4012",
          expiry_date: "2027-09-30",
          invoice_ptr: 540,
          gst_slab: 18,
          trade_discount_pct: 0,
          scheme_paid_qty: 1,
          scheme_free_qty: 0,
          ptc_price: 710,
          mrp: 760,
          stock_status: "IN_STOCK",
        },
      ],
    }),
  ],
};

// Retail sample storefront intentionally omits ALL PTR, PTC, MRP, GST, scheme, and batch cost fields.
export const SAMPLE_RETAIL_STOREFRONT: PublicStorefrontPayload = {
  version: 1,
  tenant: {
    firm_legal_name: "Aminabad Medicos (Sample Demo)",
    display_name_en: "Aminabad Medicos",
    display_name_hi: "अमीनाबाद मेडिकोज",
    pharmacy_type: "retail",
    slug: "aminabad-medicos-lucknow",
    premises_address: "Shop 14, Ground Floor, Nazirabad Road, Aminabad",
    district_code: "UP-LU",
    district_name_en: "Lucknow",
    district_name_hi: "लखनऊ",
    pincode: "226018",
    operating_hours: "Mon-Sat: 09:00-22:00, Sun: 10:00-19:00",
    logo_url: null,
    last_stock_updated_at: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    compliance_state: "COMPLIANT_GREEN",
    whatsapp_number: null,
    enable_whatsapp_inquiry: false,
  },
  licences: [
    {
      form_type: "form_20",
      licence_number: "UP-LU-20-DEMO02",
      licence_holder_name: "Rajesh Kumar Verma (Sample)",
      issue_date: "2022-07-01",
      expiry_date: "2027-06-30",
      verification_status: "verified",
    },
    {
      form_type: "form_21",
      licence_number: "UP-LU-21-DEMO02",
      licence_holder_name: "Rajesh Kumar Verma (Sample)",
      issue_date: "2022-07-01",
      expiry_date: "2027-06-30",
      verification_status: "verified",
    },
  ],
  on_duty_pharmacist: {
    full_name: "Rajesh Kumar Verma (Sample)",
    qualification: "D.Pharm",
    upspc_reg_no: "UPSPC-DEMO-20512",
    upspc_valid_upto: "2028-12-31",
    photo_url: null,
    is_on_duty: true,
    otp_verified: true,
  },
  catalog: [
    {
      category: "medicine",
      brand_name: "Dolo 650",
      generic_salt: "Paracetamol 650mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "Micro Labs Ltd",
      stock_status: "IN_STOCK",
    },
    {
      category: "medicine",
      brand_name: "Augmentin 625 Duo",
      generic_salt: "Amoxycillin 500mg + Clavulanic Acid 125mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 10 Tabs",
      manufacturer_name: "GlaxoSmithKline Pharmaceuticals",
      stock_status: "IN_STOCK",
    },
    {
      category: "medicine",
      brand_name: "Azithral 500",
      generic_salt: "Azithromycin 500mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 5 Tabs",
      manufacturer_name: "Alembic Pharmaceuticals Ltd",
      stock_status: "LOW_STOCK",
    },
    {
      category: "medicine",
      brand_name: "Pan-D",
      generic_salt: "Pantoprazole 40mg + Domperidone 30mg",
      dosage_form: "Capsule PR",
      pack_size: "Strip of 15 Caps",
      manufacturer_name: "Alkem Laboratories Ltd",
      stock_status: "IN_STOCK",
    },
    {
      category: "medicine",
      brand_name: "Telma 40",
      generic_salt: "Telmisartan 40mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "Glenmark Pharmaceuticals",
      stock_status: "IN_STOCK",
    },
    {
      category: "medicine",
      brand_name: "Glycomet-GP 1",
      generic_salt: "Glimepiride 1mg + Metformin 500mg",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "USV Pvt Ltd",
      stock_status: "OUT_OF_STOCK",
    },
    {
      category: "nutraceutical",
      brand_name: "Shelcal 500",
      generic_salt: "Elemental Calcium 500mg + Vitamin D3 250 IU",
      dosage_form: "Tablet",
      pack_size: "Strip of 15 Tabs",
      manufacturer_name: "Torrent Pharmaceuticals",
      stock_status: "IN_STOCK",
    },
    {
      category: "nutraceutical",
      brand_name: "ORS Electral Powder",
      generic_salt: "Sodium Chloride + Potassium Chloride + Sodium Citrate + Dextrose",
      dosage_form: "Sachet",
      pack_size: "Sachet of 21.8g",
      manufacturer_name: "FDC Ltd",
      stock_status: "IN_STOCK",
    },
  ],
};

export function getSampleStorefrontBySlug(
  slug: string
): PublicStorefrontPayload | null {
  const key = slug.toLowerCase().trim();
  if (key === SAMPLE_HOSPITAL_STOREFRONT.tenant.slug) return SAMPLE_HOSPITAL_STOREFRONT;
  if (key === SAMPLE_RETAIL_STOREFRONT.tenant.slug) return SAMPLE_RETAIL_STOREFRONT;
  return null;
}
