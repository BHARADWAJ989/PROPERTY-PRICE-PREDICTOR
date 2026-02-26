import pandas as pd
import numpy as np
import os

def generate_data():
    np.random.seed(42)

    # ─────────────────────────────────────────────────────────────────────────────
    # Base prices (₹/sq.ft) sourced from 99acres, Housing.com, MagicBricks,
    # NoBroker & CMDA guideline values (2024-2025).
    # Format: 'Location_Street': base_price_per_sqft
    # ─────────────────────────────────────────────────────────────────────────────
    locations = {

        # ── Central Chennai (Ultra Premium) ──────────────────────────────────────
        'T_Nagar_Usman_Road': 22000,
        'T_Nagar_GN_Chetty_Road': 20500,
        'T_Nagar_Pondy_Bazaar': 21500,
        'T_Nagar_Panagal_Park': 23500,
        'T_Nagar_Venkatanarayana_Road': 19500,
        'T_Nagar_Uthamar_Gandhi_Salai': 22500,
        'Nungambakkam_College_Road': 24000,
        'Nungambakkam_Haddows_Road': 25000,
        'Nungambakkam_Sterling_Road': 22500,
        'Nungambakkam_Valluvar_Kottam': 20000,
        'Alwarpet_Cenotaph_Road': 26000,
        'Alwarpet_CP_Ramaswamy_Road': 23000,
        'Alwarpet_Eldams_Road': 21500,
        'Mylapore_Kutchery_Road': 18000,
        'Mylapore_East_Mada_Street': 19500,
        'Mylapore_Luz_Corner': 21000,
        'Mylapore_Santhome_High_Road': 19000,
        'Gopalapuram_Avvai_Shanmugam_Salai': 22500,
        'Gopalapuram_Lloyds_Road': 21000,
        'Royapettah_Whites_Road': 18500,
        'Royapettah_Peters_Road': 16500,

        # ── Kodambakkam (₹16,400 – ₹22,200/sqft per 99acres 2025) ────────────────
        'Kodambakkam_Arcot_Road': 19000,
        'Kodambakkam_Kodambakkam_High_Road': 18500,
        'Kodambakkam_Bazaar_Road': 17500,
        'Kodambakkam_Gangadeeswarar_Colony': 16500,
        'Kodambakkam_Pillaiar_Kovil_Street': 18000,
        'Kodambakkam_100_Feet_Road': 20000,

        # ── Virugambakkam (₹10,780 avg, ₹5465–₹19,712 per housing.com 2025) ─────
        'Virugambakkam_Main_Road': 11500,
        'Virugambakkam_Arcot_Road': 13000,
        'Virugambakkam_Raghavendra_Nagar': 10500,
        'Virugambakkam_Bharathi_Nagar': 9800,
        'Virugambakkam_P_H_Road': 12000,
        'Virugambakkam_Gangai_Amman_Koil_Street': 10200,

        # ── KK Nagar (₹17,600 – ₹22,400/sqft per 99acres 2025) ──────────────────
        'KK_Nagar_Anna_Salai_Link': 20000,
        'KK_Nagar_Double_Road': 19500,
        'KK_Nagar_Ramaswamy_Salai': 18000,
        'KK_Nagar_7th_Avenue': 21000,
        'KK_Nagar_Ashok_Nagar_Link': 19000,
        'KK_Nagar_West_Main_Road': 17800,

        # ── Koyambedu (₹8,250 – ₹15,350/sqft per 99acres, +22.9% YoY) ──────────
        'Koyambedu_Market_Road': 12000,
        'Koyambedu_CMBT_Road': 13500,
        'Koyambedu_Jawaharlal_Nehru_Salai': 11500,
        'Koyambedu_Poonamallee_High_Road': 10500,
        'Koyambedu_Nerkundram_Main_Road': 14000,
        'Koyambedu_Trunk_Road': 10000,

        # ── Ramapuram (₹7,900 – ₹15,000/sqft, avg ₹10,502 per housing.com 2025) ─
        'Ramapuram_Mount_Poonamallee_Road': 10500,
        'Ramapuram_Arcot_Road': 11500,
        'Ramapuram_Ramapuram_Main_Road': 9500,
        'Ramapuram_Arunachalam_Road': 10000,
        'Ramapuram_Jagannathan_Road': 9200,
        'Ramapuram_Sathy_Nagar_Colony': 8600,

        # ── Washermanpet (₹11,300 – ₹14,100/sqft per 99acres 2024) ──────────────
        'Washermanpet_High_Road': 12500,
        'Washermanpet_Mint_Street': 13000,
        'Washermanpet_Basin_Bridge_Road': 11500,
        'Washermanpet_Govindappa_Naicken_Street': 12000,
        'Washermanpet_Mannady_Main_Road': 11800,
        'Washermanpet_Thambu_Chetty_Street': 13500,

        # ── Guindy (₹4,950 – ₹79,150 wide range; avg ₹17,850/sqft per 99acres) ──
        'Guindy_GST_Road': 18000,
        'Guindy_Mount_Road_Industrial_Estate': 19500,
        'Guindy_Race_Course_Road': 21000,
        'Guindy_Sardar_Patel_Road': 22000,
        'Guindy_Kathipara_Junction': 17000,
        'Guindy_Inner_Ring_Road': 16500,

        # ── Pallavaram (₹5,750 – ₹12,200/sqft, +57.5% in 3Y per 99acres) ────────
        'Pallavaram_Pallavaram_Main_Road': 8500,
        'Pallavaram_Sanatorium_Road': 7800,
        'Pallavaram_Nagalkeni_Road': 7200,
        'Pallavaram_GST_Road': 7500,
        'Pallavaram_Airport_Road': 9000,
        'Pallavaram_Benhur_Nagar_Street': 6800,

        # ── Madhavaram (₹3,100 – ₹7,800, avg ₹7,754 per housing.com Q1-2025) ────
        'Madhavaram_High_Road': 7800,
        'Madhavaram_Milk_Colony_Road': 7200,
        'Madhavaram_Redhills_Road': 6500,
        'Madhavaram_MKB_Nagar_Main_Road': 6000,
        'Madhavaram_Periyar_Nagar': 5500,
        'Madhavaram_Anna_Nagar_East_Link': 8200,

        # ── Potheri / Kattankulathur (₹1,750 – ₹3,000 land avg per nobroker 2025) 
        'Potheri_GST_Road': 3200,
        'Potheri_SRM_University_Road': 4200,
        'Potheri_Maraimalai_Nagar_Link': 3500,
        'Potheri_Guduvanchery_Road': 3000,
        'Kattankulathur_Main_Road': 3800,
        'Kattankulathur_SRM_Campus_Road': 5000,
        'Kattankulathur_Kelambakkam_Road': 4000,
        'Kattankulathur_Old_Mahabalipuram_Road': 3500,

        # ── South Chennai ─────────────────────────────────────────────────────────
        'Adyar_Sardar_Patel_Road': 19000,
        'Adyar_Gandhi_Nagar': 20000,
        'Adyar_LB_Road': 16500,
        'Adyar_Besant_Avenue': 24000,
        'Besant_Nagar_4th_Main_Road': 21000,
        'Velachery_Main_Road': 11000,
        'Velachery_Inner_Ring_Road': 10500,
        'Velachery_100_Feet_Road': 10500,
        'OMR_Perungudi_High_Road': 9500,
        'OMR_Sholinganallur_IT_Park': 9000,
        'OMR_Navalur_Hiranandani': 6500,
        'OMR_Siruseri_SIPCOT': 5500,
        'OMR_Karapakkam_Main_Road': 7200,
        'OMR_Kottivakkam_Beach_Road': 15000,
        'ECR_Thiruvanmiyur_South_Mada_Street': 16500,
        'ECR_Neelankarai_Beach_Road': 16000,
        'ECR_Injambakkam_Prarthana': 13000,
        'Medavakkam_Main_Road': 6500,
        'Tambaram_West_GST_Road': 5200,
        'Tambaram_East_Selaiyur': 5800,
        'Maraimalai_Nagar_GST_Road': 3200,
        'Egattur_OMR_Toll': 12500,

        # ── West Chennai ──────────────────────────────────────────────────────────
        'Porur_Mount_Poonamallee_Road': 8500,
        'Porur_DLF_IT_Park': 9800,
        'Vadapalani_Arcot_Road': 14500,
        'Vadapalani_100_Feet_Road': 15500,
        'Mogappair_East_Collector_Nagar': 9200,
        'Mogappair_West_Bus_Terminus': 8200,
        'Ambattur_Industrial_Estate_Road': 8000,
        'Ambattur_OT_Bus_Stand': 6200,
        'Valasaravakkam_Arcot_Road': 10500,
        'Kattupakkam_Mount_Poonamallee_High_Road': 8100,

        # ── North Chennai ─────────────────────────────────────────────────────────
        'Anna_Nagar_Shanti_Colony': 18500,
        'Anna_Nagar_6th_Avenue': 21000,
        'Anna_Nagar_Blue_Star': 19500,
        'Anna_Nagar_West_Bus_Terminus': 14500,
        'Kolathur_Retteri_Junction': 7000,
        'Kolathur_Paper_Mills_Road': 8200,
        'Perambur_Railway_Station_Road': 8200,
        'Perambur_Paper_Mills_Road': 8500,
        'Tondiarpet_High_Road': 7200,
        'Sowcarpet_Mint_Street': 20500,
        'Parrys_Broadway_Main_Road': 18500,
        'Royapuram_Main_Road': 8500,
    }

    data = []
    # 8000 samples for richer model training
    for _ in range(8000):
        loc = np.random.choice(list(locations.keys()))
        base_price = locations[loc]

        sqft = np.random.randint(300, 10000)
        bhk  = np.random.randint(1, 8)
        age  = np.random.randint(0, 45)

        # Realistic pricing factors
        noise = np.random.normal(0, 0.025 * (sqft * base_price))
        price = (sqft * base_price) * (1 + bhk * 0.045) * (1 - age * 0.004) + noise
        price = max(price, 50000)   # floor price

        data.append([loc, sqft, bhk, age, round(price, 2)])

    df = pd.DataFrame(data, columns=['Location', 'Sqft', 'BHK', 'Age', 'Price'])

    if not os.path.exists('data'):
        os.makedirs('data')

    df.to_csv('data/land_prices_chennai_elite.csv', index=False)
    total_areas = len(locations)
    print(f"✅ Elite Chennai Dataset generated: {len(df)} samples across {total_areas} areas/streets!")
    print(f"   New areas added: Potheri, Kattankulathur, Washermanpet, Virugambakkam,")
    print(f"   KK Nagar, Ramapuram, Pallavaram, Madhavaram, Kodambakkam, Guindy, Koyambedu")

if __name__ == "__main__":
    generate_data()
