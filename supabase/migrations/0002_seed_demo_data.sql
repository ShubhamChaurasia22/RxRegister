-- UP FSDA Pharmacy Compliance SaaS
-- Migration 0002: Curated Master Medicine DB & Demo UP Storefronts
-- Demo slugs:
--   Hospital: /swaroop-hospital-kanpur  (4 categories, Net Landed PTR Incl. GST, multi-batch)
--   Retail:   /aminabad-medicos-lucknow (all PTR/PTC/MRP stripped by DB RPC)

-- ============================================================================
-- 1. MASTER MEDICINES & CONSUMABLES SEED (All 4 Categories)
-- ============================================================================
INSERT INTO master_medicines (category, brand_name, generic_salt, dosage_form, pack_size, manufacturer_name, marketer_name, hsn_code, gst_slab, drug_schedule) VALUES
  -- MEDICINES
  ('medicine', 'Dolo 650', 'Paracetamol 650mg', 'Tablet', 'Strip of 15 Tabs', 'Micro Labs Ltd', 'Micro Labs Ltd', '30049099', 12, 'otc'),
  ('medicine', 'Crocin Advance 500', 'Paracetamol 500mg', 'Tablet', 'Strip of 20 Tabs', 'Haleon India', 'Haleon India', '30049099', 12, 'otc'),
  ('medicine', 'Augmentin 625 Duo', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'GlaxoSmithKline Pharmaceuticals', 'GSK', '30041090', 12, 'h'),
  ('medicine', 'Moxikind-CV 625', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'Mankind Pharma Ltd', 'Mankind Pharma Ltd', '30041090', 12, 'h'),
  ('medicine', 'Clavam 625', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30041090', 12, 'h'),
  ('medicine', 'Azithral 500', 'Azithromycin 500mg', 'Tablet', 'Strip of 5 Tabs', 'Alembic Pharmaceuticals Ltd', 'Alembic Pharmaceuticals Ltd', '30042064', 12, 'h1'),
  ('medicine', 'Azee 500', 'Azithromycin 500mg', 'Tablet', 'Strip of 5 Tabs', 'Cipla Ltd', 'Cipla Ltd', '30042064', 12, 'h1'),
  ('medicine', 'Pan-D', 'Pantoprazole 40mg + Domperidone 30mg', 'Capsule PR', 'Strip of 15 Caps', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30049039', 12, 'h'),
  ('medicine', 'Pantocid DSR', 'Pantoprazole 40mg + Domperidone 30mg', 'Capsule SR', 'Strip of 15 Caps', 'Sun Pharmaceutical Industries', 'Sun Pharma', '30049039', 12, 'h'),
  ('medicine', 'Pan 40', 'Pantoprazole 40mg', 'Tablet', 'Strip of 15 Tabs', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30049039', 12, 'h'),
  ('medicine', 'Meronem 1g', 'Meropenem 1g', 'Injection Vial', 'Vial of 1g', 'Pfizer Ltd', 'Pfizer Ltd', '30041090', 12, 'h1'),
  ('medicine', 'Meroplan 1g', 'Meropenem 1g', 'Injection Vial', 'Vial of 1g', 'Cipla Ltd', 'Cipla Ltd', '30041090', 12, 'h1'),
  ('medicine', 'Monocef 1g', 'Ceftriaxone 1g', 'Injection Vial', 'Vial of 1g', 'Aristo Pharmaceuticals', 'Aristo Pharmaceuticals', '30042019', 12, 'h1'),
  ('medicine', 'Monocef-SB 1.5g', 'Ceftriaxone 1g + Sulbactam 500mg', 'Injection Vial', 'Vial of 1.5g', 'Aristo Pharmaceuticals', 'Aristo Pharmaceuticals', '30042019', 12, 'h1'),
  ('medicine', 'Taxim-O 200', 'Cefixime 200mg', 'Tablet', 'Strip of 10 Tabs', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30042019', 12, 'h1'),
  ('medicine', 'Zifi 200', 'Cefixime 200mg', 'Tablet', 'Strip of 10 Tabs', 'FDC Ltd', 'FDC Ltd', '30042019', 12, 'h1'),
  ('medicine', 'Montair LC', 'Montelukast 10mg + Levocetirizine 5mg', 'Tablet', 'Strip of 15 Tabs', 'Cipla Ltd', 'Cipla Ltd', '30049099', 12, 'h'),
  ('medicine', 'Telma 40', 'Telmisartan 40mg', 'Tablet', 'Strip of 15 Tabs', 'Glenmark Pharmaceuticals', 'Glenmark Pharmaceuticals', '30049099', 12, 'h'),
  ('medicine', 'Glycomet-GP 1', 'Glimepiride 1mg + Metformin 500mg', 'Tablet', 'Strip of 15 Tabs', 'USV Pvt Ltd', 'USV Pvt Ltd', '30049099', 12, 'h'),
  ('medicine', 'Ecosprin 75', 'Aspirin 75mg', 'Tablet', 'Strip of 14 Tabs', 'USV Pvt Ltd', 'USV Pvt Ltd', '30049099', 12, 'h'),
  ('medicine', 'Atorva 10', 'Atorvastatin 10mg', 'Tablet', 'Strip of 15 Tabs', 'Zydus Cadila', 'Zydus Healthcare', '30049099', 12, 'h'),
  ('medicine', 'Thyronorm 50mcg', 'Thyroxine Sodium 50mcg', 'Tablet', 'Bottle of 120 Tabs', 'Abbott India Ltd', 'Abbott India Ltd', '30043919', 12, 'h'),
  ('medicine', 'Allegra 120', 'Fexofenadine 120mg', 'Tablet', 'Strip of 10 Tabs', 'Sanofi India Ltd', 'Sanofi Consumer', '30049099', 12, 'h'),
  ('medicine', 'Zerodol-SP', 'Aceclofenac 100mg + Paracetamol 325mg + Serratiopeptidase 15mg', 'Tablet', 'Strip of 10 Tabs', 'Ipca Laboratories Ltd', 'Ipca Laboratories Ltd', '30049069', 12, 'h'),
  ('medicine', 'Zerodol-P', 'Aceclofenac 100mg + Paracetamol 325mg', 'Tablet', 'Strip of 10 Tabs', 'Ipca Laboratories Ltd', 'Ipca Laboratories Ltd', '30049069', 12, 'h'),
  ('medicine', 'Ondem 4', 'Ondansetron 4mg', 'Tablet', 'Strip of 10 Tabs', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30049099', 12, 'h'),
  ('medicine', 'Emeset 4mg Injection', 'Ondansetron 2mg/ml', 'Injection Ampoule', 'Ampoule of 2ml', 'Cipla Ltd', 'Cipla Ltd', '30049099', 12, 'h'),
  ('medicine', 'Piperacillin Tazobactam 4.5g (Piptaz)', 'Piperacillin 4g + Tazobactam 500mg', 'Injection Vial', 'Vial of 4.5g', 'Cipla Ltd', 'Cipla Ltd', '30041090', 12, 'h1'),
  ('medicine', 'Tazloc 40', 'Telmisartan 40mg', 'Tablet', 'Strip of 15 Tabs', 'USV Pvt Ltd', 'USV Pvt Ltd', '30049099', 12, 'h'),
  ('medicine', 'Metrogyl 400', 'Metronidazole 400mg', 'Tablet', 'Strip of 15 Tabs', 'JB Chemicals & Pharmaceuticals', 'JB Chemicals', '30049099', 12, 'h'),
  ('medicine', 'Omez 20', 'Omeprazole 20mg', 'Capsule', 'Strip of 20 Caps', 'Dr Reddys Laboratories', 'Dr Reddys', '30049039', 12, 'h'),
  ('medicine', 'Rantac 150', 'Ranitidine 150mg', 'Tablet', 'Strip of 30 Tabs', 'JB Chemicals & Pharmaceuticals', 'JB Chemicals', '30049039', 12, 'h'),
  ('medicine', 'Avil 25', 'Pheniramine Maleate 25mg', 'Tablet', 'Strip of 15 Tabs', 'Sanofi India Ltd', 'Sanofi India Ltd', '30049099', 12, 'h'),
  ('medicine', 'Betadine 10% Solution', 'Povidone Iodine 10% w/v', 'Solution', 'Bottle of 100ml', 'Win-Medicare Pvt Ltd', 'Win-Medicare', '30049099', 12, 'otc'),
  ('medicine', 'NS 0.9% 500ml IV', 'Sodium Chloride 0.9% w/v', 'IV Infusion', 'Bottle of 500ml', 'Otsuka Pharmaceutical India', 'Otsuka India', '30049099', 12, 'h'),
  ('medicine', 'RL 500ml IV', 'Ringer Lactate Solution', 'IV Infusion', 'Bottle of 500ml', 'Fresenius Kabi India', 'Fresenius Kabi', '30049099', 12, 'h'),
  ('medicine', 'Human Actrapid 40 IU', 'Human Insulin Regular 40 IU/ml', 'Injection Vial', 'Vial of 10ml', 'Novo Nordisk India', 'Novo Nordisk', '30043110', 5, 'c_c1'),
  ('medicine', 'Deriphyllin Retard 150', 'Etofylline 115mg + Theophylline 35mg', 'Tablet', 'Strip of 30 Tabs', 'Zydus Cadila', 'Zydus Healthcare', '30049099', 12, 'h'),
  ('medicine', 'Asthalin Inhaler', 'Salbutamol 100mcg', 'Inhaler', '200 MDIs', 'Cipla Ltd', 'Cipla Ltd', '30049099', 12, 'h'),
  ('medicine', 'Budecort 0.5mg Respules', 'Budesonide 0.5mg/2ml', 'Respule', 'Pack of 5 Respules', 'Cipla Ltd', 'Cipla Ltd', '30043200', 12, 'h'),
  ('medicine', 'Clexane 40mg', 'Enoxaparin Sodium 40mg/0.4ml', 'Prefilled Syringe', 'PFS 0.4ml', 'Sanofi India Ltd', 'Sanofi India Ltd', '30049099', 12, 'h'),
  ('medicine', 'Calpol 500', 'Paracetamol 500mg', 'Tablet', 'Strip of 15 Tabs', 'GlaxoSmithKline Pharmaceuticals', 'GSK', '30049099', 12, 'otc'),
  ('medicine', 'Combiflam', 'Ibuprofen 400mg + Paracetamol 325mg', 'Tablet', 'Strip of 20 Tabs', 'Sanofi Consumer Healthcare', 'Sanofi Consumer', '30049069', 12, 'otc'),
  ('medicine', 'Ciplox 500', 'Ciprofloxacin 500mg', 'Tablet', 'Strip of 10 Tabs', 'Cipla Ltd', 'Cipla Ltd', '30042034', 12, 'h1'),
  ('medicine', 'Levomac 500', 'Levofloxacin 500mg', 'Tablet', 'Strip of 5 Tabs', 'Macleods Pharmaceuticals', 'Macleods', '30042034', 12, 'h1'),
  -- MEDICAL DEVICES
  ('medical_device', 'Accu-Chek Active Strips', 'Blood Glucose Test Strips', 'Diagnostic Strip', 'Pack of 50 Strips', 'Roche Diabetes Care', 'Roche India', '38220090', 12, 'otc'),
  ('medical_device', 'Omron HEM-7120 BP Monitor', 'Automatic Digital Blood Pressure Monitor', 'Device', '1 Unit', 'Omron Healthcare', 'Omron India', '90189099', 12, 'otc'),
  ('medical_device', 'BD Venflon Pro Safety 20G', 'IV Cannula with Safety Mechanism 20G', 'Cannula', '1 Piece', 'Becton Dickinson India', 'BD India', '90183990', 12, 'otc'),
  ('medical_device', 'Poly Medicure IV Cannula 22G', 'IV Cannula with Injection Port 22G', 'Cannula', '1 Piece', 'Poly Medicure Ltd', 'Polymed', '90183990', 12, 'otc'),
  ('medical_device', 'Foley Balloon Catheter 16Fr', 'Silicone Coated Latex Urinary Catheter 16Fr', 'Catheter', '1 Piece', 'Romsons Scientific & Surgical', 'Romsons', '90183910', 12, 'otc'),
  ('medical_device', 'Dr Morepen Pulse Oximeter', 'Fingertip SpO2 Pulse Oximeter', 'Device', '1 Unit', 'Morepen Laboratories', 'Morepen', '90181990', 12, 'otc'),
  ('medical_device', 'Nebulizer Mask Adult', 'Aerosol Oxygen Nebulizer Mask Kit', 'Mask Kit', '1 Set', 'Romsons Scientific & Surgical', 'Romsons', '90192090', 12, 'otc'),
  ('medical_device', 'Resolute Onyx Coronary Stent', 'Zotarolimus-Eluting Coronary Stent System', 'Implant', '1 Unit', 'Medtronic India', 'Medtronic', '90219090', 5, 'otc'),
  -- SURGICAL CONSUMABLES
  ('surgical_consumable', 'Romsons Sterile IV Set', 'Disposable Macro Drip IV Infusion Set', 'Infusion Set', '1 Piece', 'Romsons Scientific & Surgical', 'Romsons', '90183990', 12, 'otc'),
  ('surgical_consumable', 'Dispovan 5ml Syringe', 'Sterile Single-Use Syringe with Needle 5ml', 'Syringe', '1 Piece', 'Hindustan Syringes & Medical Devices', 'HMD', '90183100', 12, 'otc'),
  ('surgical_consumable', 'Dispovan 10ml Syringe', 'Sterile Single-Use Syringe with Needle 10ml', 'Syringe', '1 Piece', 'Hindustan Syringes & Medical Devices', 'HMD', '90183100', 12, 'otc'),
  ('surgical_consumable', 'Surgical Latex Gloves 7.0', 'Sterile Powdered Latex Examination/Surgical Gloves', 'Gloves', '1 Pair', 'MRK Healthcare Pvt Ltd', 'Nulife', '40151200', 12, 'otc'),
  ('surgical_consumable', 'Micropore Surgical Tape 1 Inch', 'Hypoallergenic Paper Surgical Tape 2.5cm x 9.1m', 'Tape', '1 Roll', '3M India Ltd', '3M Healthcare', '30051090', 12, 'otc'),
  ('surgical_consumable', 'Sterile Gauze Swabs 10x10cm', 'Absorbent Cotton Gauze Swabs 12-Ply', 'Dressing', 'Pack of 10', 'Johnson & Johnson Medical', 'J&J', '30059040', 12, 'otc'),
  ('surgical_consumable', 'Ethicon Vicryl 3-0 Suture', 'Polyglactin 910 Absorbable Surgical Suture', 'Suture', '1 Foil', 'Johnson & Johnson Pvt Ltd', 'Ethicon', '30061010', 12, 'otc'),
  ('surgical_consumable', 'Urobag 2000ml', 'Closed Drainage Urine Collection Bag', 'Bag', '1 Piece', 'Romsons Scientific & Surgical', 'Romsons', '90183990', 12, 'otc'),
  -- NUTRACEUTICALS
  ('nutraceutical', 'Shelcal 500', 'Elemental Calcium 500mg + Vitamin D3 250 IU', 'Tablet', 'Strip of 15 Tabs', 'Torrent Pharmaceuticals', 'Torrent Pharma', '21069099', 18, 'otc'),
  ('nutraceutical', 'Neurobion Forte', 'Vitamin B1 + B2 + B3 + B5 + B6 + B12', 'Tablet', 'Strip of 30 Tabs', 'Procter & Gamble Health', 'P&G Health', '21069099', 18, 'otc'),
  ('nutraceutical', 'Becosules Capsules', 'B-Complex Forte + Vitamin C', 'Capsule', 'Strip of 20 Caps', 'Pfizer Ltd', 'Pfizer Ltd', '21069099', 18, 'otc'),
  ('nutraceutical', 'Limcee 500', 'Ascorbic Acid (Vitamin C) 500mg', 'Chewable Tablet', 'Strip of 15 Tabs', 'Abbott Healthcare', 'Abbott', '21069099', 18, 'otc'),
  ('nutraceutical', 'Evion 400', 'Tocopheryl Acetate (Vitamin E) 400mg', 'Capsule', 'Strip of 20 Caps', 'Procter & Gamble Health', 'P&G Health', '21069099', 18, 'otc'),
  ('nutraceutical', 'Ensure Vanilla 400g', 'Balanced Nutritional Supplement Powder', 'Powder', 'Tin of 400g', 'Abbott Healthcare', 'Abbott Nutrition', '21069099', 18, 'otc'),
  ('nutraceutical', 'Protinex Original 400g', 'Hydrolysed Protein + Vitamins & Minerals', 'Powder', 'Tin of 400g', 'Danone India', 'Nutricia', '21069099', 18, 'otc'),
  ('nutraceutical', 'ORS Electral Powder', 'Sodium Chloride + Potassium Chloride + Sodium Citrate + Dextrose', 'Sachet', 'Sachet of 21.8g', 'FDC Ltd', 'FDC Ltd', '30049099', 12, 'otc')
ON CONFLICT (brand_name, pack_size) DO NOTHING;

-- ============================================================================
-- 2. DEMO UP PHARMACIES (1 Hospital + 1 Retail)
-- Uses deterministic UUIDs so repeated runs are idempotent.
-- ============================================================================
DO $$
DECLARE
  v_demo_user UUID := '00000000-0000-4000-8000-000000000101';
  v_hosp_org  UUID := '00000000-0000-4000-8000-000000000201';
  v_hosp_id   UUID := '00000000-0000-4000-8000-000000000301';
  v_ret_org   UUID := '00000000-0000-4000-8000-000000000202';
  v_ret_id    UUID := '00000000-0000-4000-8000-000000000302';
BEGIN
  -- Create a placeholder non-login auth user record if absent (required by FK on organizations.owner_user_id)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_demo_user) THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_demo_user,
      'authenticated',
      'authenticated',
      'demo-seed@example.invalid',
      '',
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"demo":true}'::jsonb,
      now(),
      now()
    );
  END IF;

  INSERT INTO organizations (id, legal_name, gstin, owner_user_id) VALUES
    (v_hosp_org, 'Swaroop Nagar Care Hospital Pvt. Ltd.', '09AABCS1429B1Z5', v_demo_user),
    (v_ret_org,  'Aminabad Medicos', '09AABCA8821D1Z2', v_demo_user)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO tenants (
    id, organization_id, firm_legal_name, display_name_en, display_name_hi,
    pharmacy_type, slug, premises_address, district_code, pincode,
    contact_phone, whatsapp_number, enable_whatsapp_inquiry, operating_hours,
    plan_tier, last_stock_updated_at, compliance_state, is_public_active
  ) VALUES (
    v_hosp_id, v_hosp_org,
    'Swaroop Nagar Care Hospital Pharmacy (Sample Demo)',
    'Swaroop Nagar Care Hospital Pharmacy',
    'स्वरूप नगर केयर हॉस्पिटल फार्मेसी',
    'hospital',
    'swaroop-hospital-kanpur',
    '113/42, Swaroop Nagar, Near Motijheel Gate, Kanpur Nagar',
    'UP-KN', '208002',
    '9999990001', '9999990001', true,
    'Open 24 Hours (In-Patient & OPD)',
    'hospital', now() - interval '2 hours', 'COMPLIANT_GREEN', true
  ), (
    v_ret_id, v_ret_org,
    'Aminabad Medicos (Sample Demo)',
    'Aminabad Medicos',
    'अमीनाबाद मेडिकोज',
    'retail',
    'aminabad-medicos-lucknow',
    'Shop 14, Ground Floor, Nazirabad Road, Aminabad, Lucknow',
    'UP-LU', '226018',
    '9999990002', '9999990002', true,
    'Mon-Sat: 09:00-22:00, Sun: 10:00-19:00',
    'retail_pro', now() - interval '14 hours', 'COMPLIANT_GREEN', true
  ) ON CONFLICT (id) DO NOTHING;

  -- Demo Drug Licences (clearly labeled SAMPLE)
  INSERT INTO drug_licences (tenant_id, form_type, licence_number, licence_holder_name, issue_date, expiry_date, verification_status) VALUES
    (v_hosp_id, 'form_20', 'UP-KN-20-DEMO01', 'Swaroop Nagar Care Hospital Pvt. Ltd.', '2023-04-01', '2028-03-31', 'verified'),
    (v_hosp_id, 'form_21', 'UP-KN-21-DEMO01', 'Swaroop Nagar Care Hospital Pvt. Ltd.', '2023-04-01', '2028-03-31', 'verified'),
    (v_ret_id,  'form_20', 'UP-LU-20-DEMO02', 'Rajesh Kumar Verma (Sample)', '2022-07-01', '2027-06-30', 'verified'),
    (v_ret_id,  'form_21', 'UP-LU-21-DEMO02', 'Rajesh Kumar Verma (Sample)', '2022-07-01', '2027-06-30', 'verified')
  ON CONFLICT (tenant_id, form_type, licence_number) DO NOTHING;

  -- Demo Pharmacists
  INSERT INTO pharmacists (tenant_id, full_name, qualification, upspc_reg_no, upspc_valid_upto, mobile_number, otp_consent_verified_at, is_primary, is_on_duty, is_active) VALUES
    (v_hosp_id, 'Ananya Shukla (Sample)', 'B.Pharm', 'UPSPC-DEMO-10421', '2029-12-31', '9000000001', now(), true, true, true),
    (v_hosp_id, 'Vikas Tiwari (Sample)', 'D.Pharm', 'UPSPC-DEMO-10889', '2028-06-30', '9000000002', now(), false, false, true),
    (v_ret_id,  'Rajesh Kumar Verma (Sample)', 'D.Pharm', 'UPSPC-DEMO-20512', '2028-12-31', '9000000003', now(), true, true, true)
  ON CONFLICT (tenant_id, upspc_reg_no) DO NOTHING;

  -- Hospital Demo Inventory (All 4 Categories + Multi-Batch + Scheme 10+1 examples)
  INSERT INTO inventory_batches (
    tenant_id, category, brand_name, generic_salt, dosage_form, pack_size,
    manufacturer_name, marketer_name, hsn_code, drug_schedule,
    batch_no, expiry_date, invoice_ptr, gst_slab, trade_discount_pct,
    scheme_paid_qty, scheme_free_qty, ptc_price, mrp, quantity_available, low_stock_threshold, rack_location
  ) VALUES
    -- Medicines (multi-batch Meronem!)
    (v_hosp_id, 'medicine', 'Meronem 1g', 'Meropenem 1g', 'Injection Vial', 'Vial of 1g', 'Pfizer Ltd', 'Pfizer Ltd', '30041090', 'h1', 'MRN26A1', '2027-08-31', 620.00, 12, 0, 10, 1, 1180.00, 1450.00, 42, 10, 'COLD-A2'),
    (v_hosp_id, 'medicine', 'Meronem 1g', 'Meropenem 1g', 'Injection Vial', 'Vial of 1g', 'Pfizer Ltd', 'Pfizer Ltd', '30041090', 'h1', 'MRN26B4', '2028-02-28', 635.00, 12, 0, 1, 0, 1210.00, 1450.00, 60, 10, 'COLD-A2'),
    (v_hosp_id, 'medicine', 'Meroplan 1g', 'Meropenem 1g', 'Injection Vial', 'Vial of 1g', 'Cipla Ltd', 'Cipla Ltd', '30041090', 'h1', 'MPL9012', '2027-11-30', 310.00, 12, 5, 10, 2, 580.00, 1120.00, 35, 8, 'COLD-A3'),
    (v_hosp_id, 'medicine', 'Monocef-SB 1.5g', 'Ceftriaxone 1g + Sulbactam 500mg', 'Injection Vial', 'Vial of 1.5g', 'Aristo Pharmaceuticals', 'Aristo Pharmaceuticals', '30042019', 'h1', 'MCS4410', '2027-09-30', 68.00, 12, 2, 10, 1, 138.00, 179.00, 95, 20, 'INJ-B1'),
    (v_hosp_id, 'medicine', 'Augmentin 625 Duo', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'GlaxoSmithKline Pharmaceuticals', 'GSK', '30041090', 'h', 'AUG7781', '2027-10-31', 142.00, 12, 0, 1, 0, 198.00, 223.40, 120, 25, 'R-04'),
    (v_hosp_id, 'medicine', 'Moxikind-CV 625', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'Mankind Pharma Ltd', 'Mankind Pharma Ltd', '30041090', 'h', 'MKV2219', '2027-12-31', 105.00, 12, 3, 10, 1, 162.00, 201.50, 8, 15, 'R-04'),
    (v_hosp_id, 'medicine', 'Pan-D', 'Pantoprazole 40mg + Domperidone 30mg', 'Capsule PR', 'Strip of 15 Caps', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30049039', 'h', 'PND3301', '2028-01-31', 132.00, 12, 0, 10, 1, 190.00, 209.00, 140, 20, 'R-02'),
    (v_hosp_id, 'medicine', 'Dolo 650', 'Paracetamol 650mg', 'Tablet', 'Strip of 15 Tabs', 'Micro Labs Ltd', 'Micro Labs Ltd', '30049099', 'otc', 'DLO6601', '2028-04-30', 22.80, 12, 0, 1, 0, 32.50, 35.10, 250, 40, 'R-01'),
    (v_hosp_id, 'medicine', 'NS 0.9% 500ml IV', 'Sodium Chloride 0.9% w/v', 'IV Infusion', 'Bottle of 500ml', 'Otsuka Pharmaceutical India', 'Otsuka India', '30049099', 'h', 'NS8812', '2027-07-31', 19.50, 12, 0, 10, 2, 42.00, 58.00, 180, 30, 'IV-01'),
    -- Medical Devices
    (v_hosp_id, 'medical_device', 'BD Venflon Pro Safety 20G', 'IV Cannula with Safety Mechanism 20G', 'Cannula', '1 Piece', 'Becton Dickinson India', 'BD India', '90183990', 'otc', 'BDV2091', '2029-03-31', 64.00, 12, 0, 1, 0, 145.00, 198.00, 110, 25, 'DEV-01'),
    (v_hosp_id, 'medical_device', 'Poly Medicure IV Cannula 22G', 'IV Cannula with Injection Port 22G', 'Cannula', '1 Piece', 'Poly Medicure Ltd', 'Polymed', '90183990', 'otc', 'PMC2214', '2028-11-30', 29.00, 12, 5, 1, 0, 88.00, 130.00, 95, 20, 'DEV-01'),
    (v_hosp_id, 'medical_device', 'Foley Balloon Catheter 16Fr', 'Silicone Coated Latex Urinary Catheter 16Fr', 'Catheter', '1 Piece', 'Romsons Scientific & Surgical', 'Romsons', '90183910', 'otc', 'FBC1682', '2028-09-30', 78.00, 12, 0, 1, 0, 195.00, 260.00, 40, 10, 'DEV-03'),
    (v_hosp_id, 'medical_device', 'Accu-Chek Active Strips', 'Blood Glucose Test Strips', 'Diagnostic Strip', 'Pack of 50 Strips', 'Roche Diabetes Care', 'Roche India', '38220090', 'otc', 'ACK5012', '2027-06-30', 790.00, 12, 0, 1, 0, 1049.00, 1125.00, 16, 5, 'DEV-05'),
    -- Surgical Consumables
    (v_hosp_id, 'surgical_consumable', 'Romsons Sterile IV Set', 'Disposable Macro Drip IV Infusion Set', 'Infusion Set', '1 Piece', 'Romsons Scientific & Surgical', 'Romsons', '90183990', 'otc', 'RIV9011', '2028-10-31', 18.00, 12, 0, 10, 1, 68.00, 115.00, 220, 40, 'SRG-01'),
    (v_hosp_id, 'surgical_consumable', 'Dispovan 5ml Syringe', 'Sterile Single-Use Syringe with Needle 5ml', 'Syringe', '1 Piece', 'Hindustan Syringes & Medical Devices', 'HMD', '90183100', 'otc', 'DSP5029', '2029-01-31', 4.20, 12, 0, 1, 0, 12.00, 16.00, 500, 100, 'SRG-02'),
    (v_hosp_id, 'surgical_consumable', 'Surgical Latex Gloves 7.0', 'Sterile Powdered Latex Surgical Gloves', 'Gloves', '1 Pair', 'MRK Healthcare Pvt Ltd', 'Nulife', '40151200', 'otc', 'GLV7019', '2028-05-31', 21.00, 12, 0, 1, 0, 58.00, 85.00, 160, 30, 'SRG-03'),
    (v_hosp_id, 'surgical_consumable', 'Ethicon Vicryl 3-0 Suture', 'Polyglactin 910 Absorbable Surgical Suture', 'Suture', '1 Foil', 'Johnson & Johnson Pvt Ltd', 'Ethicon', '30061010', 'otc', 'VCR3011', '2028-08-31', 340.00, 12, 0, 1, 0, 590.00, 745.00, 0, 10, 'SRG-06'),
    -- Nutraceuticals
    (v_hosp_id, 'nutraceutical', 'Shelcal 500', 'Elemental Calcium 500mg + Vitamin D3 250 IU', 'Tablet', 'Strip of 15 Tabs', 'Torrent Pharmaceuticals', 'Torrent Pharma', '21069099', 'otc', 'SHC5018', '2027-12-31', 96.00, 18, 0, 1, 0, 138.00, 148.00, 75, 15, 'NUT-01'),
    (v_hosp_id, 'nutraceutical', 'Ensure Vanilla 400g', 'Balanced Nutritional Supplement Powder', 'Powder', 'Tin of 400g', 'Abbott Healthcare', 'Abbott Nutrition', '21069099', 'otc', 'ENS4012', '2027-09-30', 540.00, 18, 0, 1, 0, 710.00, 760.00, 12, 5, 'NUT-02'),
    (v_hosp_id, 'nutraceutical', 'Neurobion Forte', 'Vitamin B1 + B2 + B3 + B5 + B6 + B12', 'Tablet', 'Strip of 30 Tabs', 'Procter & Gamble Health', 'P&G Health', '21069099', 'otc', 'NRB3091', '2028-02-28', 29.00, 18, 0, 1, 0, 42.00, 45.20, 90, 20, 'NUT-01'),

    -- Retail Demo Inventory (NEVER exposed with pricing publicly!)
    (v_ret_id, 'medicine', 'Dolo 650', 'Paracetamol 650mg', 'Tablet', 'Strip of 15 Tabs', 'Micro Labs Ltd', 'Micro Labs Ltd', '30049099', 'otc', 'RDLO11', '2028-03-31', 22.80, 12, 0, 1, 0, 32.00, 35.10, 180, 20, 'A-1'),
    (v_ret_id, 'medicine', 'Augmentin 625 Duo', 'Amoxycillin 500mg + Clavulanic Acid 125mg', 'Tablet', 'Strip of 10 Tabs', 'GlaxoSmithKline Pharmaceuticals', 'GSK', '30041090', 'h', 'RAUG22', '2027-11-30', 142.00, 12, 0, 1, 0, 202.00, 223.40, 45, 10, 'A-4'),
    (v_ret_id, 'medicine', 'Azithral 500', 'Azithromycin 500mg', 'Tablet', 'Strip of 5 Tabs', 'Alembic Pharmaceuticals Ltd', 'Alembic Pharmaceuticals Ltd', '30042064', 'h1', 'RAZI08', '2027-10-31', 88.00, 12, 0, 1, 0, 126.00, 134.50, 7, 10, 'A-6'),
    (v_ret_id, 'medicine', 'Pan-D', 'Pantoprazole 40mg + Domperidone 30mg', 'Capsule PR', 'Strip of 15 Caps', 'Alkem Laboratories Ltd', 'Alkem Laboratories Ltd', '30049039', 'h', 'RPND19', '2028-01-31', 132.00, 12, 0, 1, 0, 192.00, 209.00, 62, 15, 'B-2'),
    (v_ret_id, 'medicine', 'Telma 40', 'Telmisartan 40mg', 'Tablet', 'Strip of 15 Tabs', 'Glenmark Pharmaceuticals', 'Glenmark Pharmaceuticals', '30049099', 'h', 'RTEL55', '2028-02-28', 175.00, 12, 0, 1, 0, 240.00, 268.00, 30, 10, 'C-1'),
    (v_ret_id, 'medicine', 'Glycomet-GP 1', 'Glimepiride 1mg + Metformin 500mg', 'Tablet', 'Strip of 15 Tabs', 'USV Pvt Ltd', 'USV Pvt Ltd', '30049099', 'h', 'RGLY77', '2027-12-31', 84.00, 12, 0, 1, 0, 124.00, 139.00, 0, 10, 'C-3'),
    (v_ret_id, 'medicine', 'Montair LC', 'Montelukast 10mg + Levocetirizine 5mg', 'Tablet', 'Strip of 15 Tabs', 'Cipla Ltd', 'Cipla Ltd', '30049099', 'h', 'RMNT90', '2028-03-31', 196.00, 12, 0, 1, 0, 265.00, 298.00, 24, 10, 'B-5'),
    (v_ret_id, 'medicine', 'Ecosprin 75', 'Aspirin 75mg', 'Tablet', 'Strip of 14 Tabs', 'USV Pvt Ltd', 'USV Pvt Ltd', '30049099', 'h', 'RECO44', '2028-06-30', 3.40, 12, 0, 1, 0, 5.20, 5.80, 120, 25, 'C-2'),
    (v_ret_id, 'nutraceutical', 'Shelcal 500', 'Elemental Calcium 500mg + Vitamin D3 250 IU', 'Tablet', 'Strip of 15 Tabs', 'Torrent Pharmaceuticals', 'Torrent Pharma', '21069099', 'otc', 'RSHC14', '2027-11-30', 96.00, 18, 0, 1, 0, 136.00, 148.00, 50, 10, 'D-1'),
    (v_ret_id, 'nutraceutical', 'ORS Electral Powder', 'Sodium Chloride + Potassium Chloride + Sodium Citrate + Dextrose', 'Sachet', 'Sachet of 21.8g', 'FDC Ltd', 'FDC Ltd', '30049099', 'otc', 'RORS61', '2028-04-30', 15.80, 12, 0, 1, 0, 21.50, 22.90, 85, 20, 'D-3')
  ON CONFLICT (tenant_id, brand_name, pack_size, batch_no) DO NOTHING;

  INSERT INTO compliance_audit_logs (tenant_id, event_type, sku_count_published, metadata) VALUES
    (v_hosp_id, 'LICENCE_VERIFIED', NULL, '{"note":"Seeded demo hospital pharmacy Form 20/21 verified"}'::jsonb),
    (v_hosp_id, 'STOCK_SYNC_EXCEL', 20, '{"filename":"marg_demo_hospital_export.xlsx","erp_preset":"marg_erp"}'::jsonb),
    (v_ret_id,  'LICENCE_VERIFIED', NULL, '{"note":"Seeded demo retail chemist Form 20/21 verified"}'::jsonb),
    (v_ret_id,  'STOCK_SYNC_EXCEL', 10, '{"filename":"busy_demo_retail_export.xlsx","erp_preset":"busy"}'::jsonb);
END $$;
