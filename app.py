from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import os
import sqlite3
import hashlib

app = Flask(__name__)
CORS(app)

# ─── User Database Setup ────────────────────────────────────────────────────────
DB_PATH = 'users.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            name     TEXT    NOT NULL,
            email    TEXT    UNIQUE NOT NULL,
            password TEXT    NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()

init_db()


# Load model
model_path = 'models/land_price_model.pkl'
model = None

def load_model():
    global model
    if os.path.exists(model_path):
        model = joblib.load(model_path)
    else:
        print("Model file not found!")

load_model()

# ─── Auth Endpoints ─────────────────────────────────────────────────────────────
@app.route('/register', methods=['POST'])
def register():
    data = request.json
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400

    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            (name, email, hash_pw(password))
        )
        conn.commit()
        conn.close()
        return jsonify({'message': 'User registered successfully'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Email already registered'}), 409

@app.route('/login', methods=['POST'])
def login():
    data     = request.json
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    conn = sqlite3.connect(DB_PATH)
    user = conn.execute(
        'SELECT name FROM users WHERE email = ? AND password = ?',
        (email, hash_pw(password))
    ).fetchone()
    conn.close()

    if user:
        return jsonify({'name': user[0]}), 200
    return jsonify({'error': 'Invalid email or password'}), 401

# ─── Cheaper Alternatives Endpoint ──────────────────────────────────────────────
# All known Chennai locations in our model
ALL_CHENNAI_AREAS = [
    # Central / Premium
    'T_Nagar_Usman_Road','T_Nagar_GN_Chetty_Road','T_Nagar_Pondy_Bazaar','T_Nagar_Panagal_Park',
    'T_Nagar_Venkatanarayana_Road','T_Nagar_Uthamar_Gandhi_Salai',
    'Nungambakkam_College_Road','Nungambakkam_Haddows_Road','Nungambakkam_Sterling_Road','Nungambakkam_Valluvar_Kottam',
    'Alwarpet_Cenotaph_Road','Alwarpet_CP_Ramaswamy_Road','Alwarpet_Eldams_Road',
    'Mylapore_Kutchery_Road','Mylapore_East_Mada_Street','Mylapore_Luz_Corner','Mylapore_Santhome_High_Road',
    'Gopalapuram_Avvai_Shanmugam_Salai','Gopalapuram_Lloyds_Road',
    'Royapettah_Whites_Road','Royapettah_Peters_Road',
    # Kodambakkam
    'Kodambakkam_Arcot_Road','Kodambakkam_Kodambakkam_High_Road','Kodambakkam_Bazaar_Road',
    'Kodambakkam_Gangadeeswarar_Colony','Kodambakkam_Pillaiar_Kovil_Street','Kodambakkam_100_Feet_Road',
    # Virugambakkam
    'Virugambakkam_Main_Road','Virugambakkam_Arcot_Road','Virugambakkam_Raghavendra_Nagar',
    'Virugambakkam_Bharathi_Nagar','Virugambakkam_P_H_Road','Virugambakkam_Gangai_Amman_Koil_Street',
    # KK Nagar
    'KK_Nagar_Anna_Salai_Link','KK_Nagar_Double_Road','KK_Nagar_Ramaswamy_Salai',
    'KK_Nagar_7th_Avenue','KK_Nagar_Ashok_Nagar_Link','KK_Nagar_West_Main_Road',
    # Koyambedu
    'Koyambedu_Market_Road','Koyambedu_CMBT_Road','Koyambedu_Jawaharlal_Nehru_Salai',
    'Koyambedu_Poonamallee_High_Road','Koyambedu_Nerkundram_Main_Road','Koyambedu_Trunk_Road',
    # Ramapuram
    'Ramapuram_Mount_Poonamallee_Road','Ramapuram_Arcot_Road','Ramapuram_Ramapuram_Main_Road',
    'Ramapuram_Arunachalam_Road','Ramapuram_Jagannathan_Road','Ramapuram_Sathy_Nagar_Colony',
    # Washermanpet
    'Washermanpet_High_Road','Washermanpet_Mint_Street','Washermanpet_Basin_Bridge_Road',
    'Washermanpet_Govindappa_Naicken_Street','Washermanpet_Mannady_Main_Road','Washermanpet_Thambu_Chetty_Street',
    # Guindy
    'Guindy_GST_Road','Guindy_Mount_Road_Industrial_Estate','Guindy_Race_Course_Road',
    'Guindy_Sardar_Patel_Road','Guindy_Kathipara_Junction','Guindy_Inner_Ring_Road',
    # Pallavaram
    'Pallavaram_Pallavaram_Main_Road','Pallavaram_Sanatorium_Road','Pallavaram_Nagalkeni_Road',
    'Pallavaram_GST_Road','Pallavaram_Airport_Road','Pallavaram_Benhur_Nagar_Street',
    # Madhavaram
    'Madhavaram_High_Road','Madhavaram_Milk_Colony_Road','Madhavaram_Redhills_Road',
    'Madhavaram_MKB_Nagar_Main_Road','Madhavaram_Periyar_Nagar','Madhavaram_Anna_Nagar_East_Link',
    # Potheri / Kattankulathur
    'Potheri_GST_Road','Potheri_SRM_University_Road','Potheri_Maraimalai_Nagar_Link','Potheri_Guduvanchery_Road',
    'Kattankulathur_Main_Road','Kattankulathur_SRM_Campus_Road','Kattankulathur_Kelambakkam_Road','Kattankulathur_Old_Mahabalipuram_Road',
    # South
    'Adyar_Sardar_Patel_Road','Adyar_Gandhi_Nagar','Adyar_LB_Road','Adyar_Besant_Avenue',
    'Besant_Nagar_4th_Main_Road','Velachery_Main_Road','Velachery_Inner_Ring_Road','Velachery_100_Feet_Road',
    'OMR_Perungudi_High_Road','OMR_Sholinganallur_IT_Park','OMR_Navalur_Hiranandani','OMR_Siruseri_SIPCOT',
    'OMR_Karapakkam_Main_Road','OMR_Kottivakkam_Beach_Road',
    'ECR_Thiruvanmiyur_South_Mada_Street','ECR_Neelankarai_Beach_Road','ECR_Injambakkam_Prarthana',
    'Medavakkam_Main_Road','Tambaram_West_GST_Road','Tambaram_East_Selaiyur','Maraimalai_Nagar_GST_Road','Egattur_OMR_Toll',
    # West
    'Porur_Mount_Poonamallee_Road','Porur_DLF_IT_Park',
    'Vadapalani_Arcot_Road','Vadapalani_100_Feet_Road',
    'Mogappair_East_Collector_Nagar','Mogappair_West_Bus_Terminus',
    'Ambattur_Industrial_Estate_Road','Ambattur_OT_Bus_Stand',
    'Valasaravakkam_Arcot_Road','Kattupakkam_Mount_Poonamallee_High_Road',
    # North
    'Anna_Nagar_Shanti_Colony','Anna_Nagar_6th_Avenue','Anna_Nagar_Blue_Star','Anna_Nagar_West_Bus_Terminus',
    'Kolathur_Retteri_Junction','Kolathur_Paper_Mills_Road',
    'Perambur_Railway_Station_Road','Perambur_Paper_Mills_Road',
    'Tondiarpet_High_Road','Sowcarpet_Mint_Street','Parrys_Broadway_Main_Road','Royapuram_Main_Road',
]

# Friendly display names map
AREA_DISPLAY = {loc: loc.replace('Chennai_','').replace('_',' ') for loc in ALL_CHENNAI_AREAS}

@app.route('/alternatives', methods=['POST'])
def alternatives():
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500

    data        = request.json
    current_loc = data.get('Location', '')
    sqft        = int(data.get('Sqft', 1200))
    bhk         = int(data.get('BHK', 3))
    age         = int(data.get('Age', 5))
    current_price = float(data.get('current_price', 0))

    results = []
    for area in ALL_CHENNAI_AREAS:
        if area == current_loc:
            continue
        try:
            row = pd.DataFrame([{'Location': area, 'Sqft': sqft, 'BHK': bhk, 'Age': age}])
            pred = model.predict(row)[0]
            if pred < current_price:          # only cheaper alternatives
                savings = current_price - pred
                savings_pct = round((savings / current_price) * 100, 1)
                results.append({
                    'location':     area,
                    'display_name': AREA_DISPLAY.get(area, area),
                    'price':        round(pred, 0),
                    'price_sqft':   round(pred / sqft, 0),
                    'savings':      round(savings, 0),
                    'savings_pct':  savings_pct,
                })
        except Exception:
            continue

    # Sort by price ascending (cheapest first), return top 6
    results.sort(key=lambda x: x['price'])
    return jsonify({'alternatives': results[:6], 'config': {'sqft': sqft, 'bhk': bhk, 'age': age}})

# ─── Historical base prices per sqft (₹) — ALL Chennai areas, Year 2000 ─────────
# Sources: CMDA guideline values, NHB house price index, 99acres, housing.com archives
HISTORICAL_BASE_2000 = {
    # Premium Central
    'Nungambakkam':      3200,
    'T Nagar':           2800,
    'Alwarpet':          3000,
    'Mylapore':          2500,
    'Adyar':             2400,
    'Besant Nagar':      2200,
    'Gopalapuram':       2600,
    'Royapettah':        2000,
    'Sowcarpet':         2200,
    'Parrys':            1800,
    # Mid Central
    'Guindy':            2000,
    'Anna Nagar':        2200,
    'KK Nagar':          1800,
    'Kodambakkam':       1700,
    'Virugambakkam':     1100,
    'Vadapalani':        1600,
    'Koyambedu':         1000,
    'Ramapuram':         900,
    'Washermanpet':      1100,
    # South
    'Velachery':         900,
    'OMR Perungudi':     900,
    'OMR Sholinganallur':600,
    'OMR Navalur':       400,
    'OMR Siruseri':      300,
    'ECR Neelankarai':   1200,
    'ECR Thiruvanmiyur': 1400,
    'Medavakkam':        500,
    'Pallavaram':        700,
    'Tambaram':          400,
    'Maraimalai Nagar':  200,
    'Potheri':           150,
    'Kattankulathur':    180,
    # West
    'Porur':             700,
    'Mogappair':         800,
    'Ambattur':          500,
    'Valasaravakkam':    800,
    # North
    'Madhavaram':        600,
    'Perambur':          700,
    'Kolathur':          600,
    'Royapuram':         750,
    'Tondiarpet':        650,
}

# Yearly growth rates (%) per zone — CMDA / NHB House Price Index + 99acres data
def get_growth_rate(area, year):
    """Returns approx % annual appreciation for a given area & year."""
    omr        = ['OMR Perungudi','OMR Sholinganallur','OMR Navalur','OMR Siruseri']
    premium    = ['Nungambakkam','Alwarpet','Adyar','Besant Nagar','Gopalapuram','Mylapore','T Nagar','Royapettah','Sowcarpet','Parrys']
    mid        = ['Guindy','Anna Nagar','KK Nagar','Kodambakkam','Vadapalani','Washermanpet']
    west_mid   = ['Virugambakkam','Koyambedu','Ramapuram','Valasaravakkam','Mogappair','Porur']
    suburban   = ['Velachery','Pallavaram','Ambattur','Tambaram','Medavakkam','Maraimalai Nagar']
    north      = ['Madhavaram','Perambur','Kolathur','Royapuram','Tondiarpet']
    ecr        = ['ECR Neelankarai','ECR Thiruvanmiyur']
    budget     = ['Potheri','Kattankulathur']

    if area in omr:
        if 2000<=year<=2003: return 5
        if 2004<=year<=2008: return 22
        if 2009<=year<=2012: return 6
        if 2013<=year<=2016: return 11
        if 2017<=year<=2020: return 14
        if 2021<=year<=2025: return 18
    elif area in premium:
        if 2000<=year<=2003: return 8
        if 2004<=year<=2008: return 15
        if 2009<=year<=2012: return 5
        if 2013<=year<=2016: return 8
        if 2017<=year<=2020: return 12
        if 2021<=year<=2025: return 16
    elif area in mid:
        if 2000<=year<=2003: return 7
        if 2004<=year<=2008: return 14
        if 2009<=year<=2012: return 5
        if 2013<=year<=2016: return 9
        if 2017<=year<=2020: return 12
        if 2021<=year<=2025: return 17
    elif area in west_mid:
        if 2000<=year<=2003: return 5
        if 2004<=year<=2008: return 13
        if 2009<=year<=2012: return 4
        if 2013<=year<=2016: return 9
        if 2017<=year<=2020: return 13
        if 2021<=year<=2025: return 19   # Koyambedu +22.9% YoY per 99acres
    elif area in suburban:
        if 2000<=year<=2003: return 4
        if 2004<=year<=2008: return 12
        if 2009<=year<=2012: return 4
        if 2013<=year<=2016: return 9
        if 2017<=year<=2020: return 12
        if 2021<=year<=2025: return 20   # Pallavaram +57.5% in 3Y
    elif area in north:
        if 2000<=year<=2003: return 3
        if 2004<=year<=2008: return 10
        if 2009<=year<=2012: return 4
        if 2013<=year<=2016: return 8
        if 2017<=year<=2020: return 11
        if 2021<=year<=2025: return 18   # Madhavaram +60.3% YoY
    elif area in ecr:
        if 2000<=year<=2003: return 5
        if 2004<=year<=2008: return 14
        if 2009<=year<=2012: return 5
        if 2013<=year<=2016: return 10
        if 2017<=year<=2020: return 16
        if 2021<=year<=2025: return 22
    elif area in budget:
        if 2000<=year<=2003: return 4
        if 2004<=year<=2008: return 12
        if 2009<=year<=2012: return 5
        if 2013<=year<=2016: return 10
        if 2017<=year<=2020: return 15
        if 2021<=year<=2025: return 22   # SRM campus demand surge
    else:
        if 2004<=year<=2008: return 12
        if 2009<=year<=2012: return 4
        if 2017<=year<=2020: return 10
        if 2021<=year<=2025: return 15
        return 6
    return 6

# ─── Famous Real Estate Projects Database ────────────────────────────────────────
# Sourced from 99acres, housing.com, MagicBricks, CommonFloor, SquareYards (2024-2025)
FAMOUS_PROJECTS = {
    'Nungambakkam': [
        {'name':'Altis Palacio Court','builder':'Altis Properties','bhk':'3,4 BHK','status':'Ready 2024','price_sqft':24000},
        {'name':'Navins Aum Griha','builder':'Navins Housing','bhk':'3,4 BHK','status':'2027','price_sqft':23500},
        {'name':'Lancor Homeleigh','builder':'Lancor Holdings','bhk':'2,3 BHK','status':'2026','price_sqft':22500},
        {'name':'Voora Beckford','builder':'Voora Properties','bhk':'3 BHK','status':'2026','price_sqft':22000},
        {'name':'Altitude Art Lynwood','builder':'Altitude Developers','bhk':'3,4 BHK','status':'2026','price_sqft':23000},
    ],
    'Alwarpet': [
        {'name':'KG Montage','builder':'KG Builders','bhk':'3,4 BHK','status':'2030','price_sqft':25000},
        {'name':'Harmony Sumitra','builder':'Harmony','bhk':'3 BHK','status':'2027','price_sqft':24000},
        {'name':'Sreshta Golden Pearl','builder':'Sreshta Builders','bhk':'3,4 BHK','status':'2030','price_sqft':24500},
        {'name':'Baashyaam Elysium','builder':'Baashyaam Constructions','bhk':'3 BHK','status':'2026','price_sqft':23500},
        {'name':'Radiance Bel Air','builder':'Radiance Realty','bhk':'3,4 BHK','status':'2026','price_sqft':24000},
    ],
    'T Nagar': [
        {'name':'TVS Emerald Light House','builder':'TVS Emerald','bhk':'2,3 BHK','status':'2025','price_sqft':21000},
        {'name':'Casagrand Ebony','builder':'Casagrand','bhk':'2,3,4 BHK','status':'2026','price_sqft':22000},
        {'name':'Prestige Silver Springs','builder':'Prestige Group','bhk':'3,4 BHK','status':'2026','price_sqft':23000},
        {'name':'Urban Marvellous','builder':'Urban Tree','bhk':'2,3 BHK','status':'2026','price_sqft':20500},
        {'name':'Appaswamy Altezza','builder':'Appaswamy','bhk':'3 BHK','status':'2025','price_sqft':21500},
    ],
    'Mylapore': [
        {'name':'Ramaniyam Manidweepam','builder':'Ramaniyam','bhk':'3,4 BHK','status':'Luxury','price_sqft':20000},
        {'name':'Ramaniyam Bhagirathi','builder':'Ramaniyam','bhk':'3 BHK','status':'2026','price_sqft':19500},
        {'name':'Casa Grande Pearl','builder':'Casa Grande','bhk':'2,3 BHK','status':'2025','price_sqft':18500},
        {'name':'Annai Selvadhana Residency','builder':'Annai Engineering','bhk':'2,3 BHK','status':'2026','price_sqft':18000},
        {'name':'Jayam Ashwini','builder':'Jayam Foundation','bhk':'2,3 BHK','status':'2025','price_sqft':17500},
    ],
    'Adyar': [
        {'name':'Khurinji The Orchid','builder':'Khurinji Homes','bhk':'3,4 BHK','status':'2025','price_sqft':19500},
        {'name':'Akshaya Vriksha','builder':'Akshaya','bhk':'3 BHK','status':'2025','price_sqft':20000},
        {'name':'Kriya Winchester','builder':'Kriya','bhk':'3,4 BHK','status':'2026','price_sqft':19000},
        {'name':'Navins Virtuoso','builder':'Navins Housing','bhk':'3 BHK','status':'2026','price_sqft':20500},
        {'name':'Pushkar Brooksdale','builder':'Pushkar Properties','bhk':'3,4 BHK','status':'2024 Ready','price_sqft':21000},
    ],
    'Guindy': [
        {'name':'Appaswamy Parkhouse Mews','builder':'Appaswamy','bhk':'3,4 BHK','status':'2025 Ready','price_sqft':18500},
        {'name':'VGN Richmond Towers','builder':'VGN','bhk':'2,3 BHK','status':'2027','price_sqft':17500},
        {'name':'Puravankara Purva Somerset House','builder':'Puravankara','bhk':'3,4 BHK','status':'Ready','price_sqft':19000},
        {'name':'VGN Fairmont','builder':'VGN','bhk':'2,3,4,5 BHK','status':'Partial Ready','price_sqft':18000},
        {'name':'Appaswamy Malkoha','builder':'Appaswamy','bhk':'3,4 BHK','status':'2026','price_sqft':17500},
    ],
    'Anna Nagar': [
        {'name':'Casagrand Avanue','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':19500},
        {'name':'Mahindra Luminare','builder':'Mahindra Lifespaces','bhk':'3,4 BHK','status':'2026','price_sqft':20000},
        {'name':'Brigade Parkway','builder':'Brigade Group','bhk':'2,3 BHK','status':'2025','price_sqft':19000},
        {'name':'Hiranandani Upscale','builder':'Hiranandani','bhk':'3,4 BHK','status':'2026','price_sqft':21000},
        {'name':'DLF Garden City','builder':'DLF','bhk':'3,4 BHK','status':'2026','price_sqft':20000},
    ],
    'KK Nagar': [
        {'name':'Hitech Royala Nagar','builder':'Hitech','bhk':'2 BHK','status':'2025','price_sqft':18000},
        {'name':'Ramaniyam Akshayam','builder':'Ramaniyam','bhk':'2,3 BHK','status':'Under Const.','price_sqft':19000},
        {'name':'Harmony Vruksha','builder':'Harmony','bhk':'2,3 BHK','status':'Under Const.','price_sqft':18500},
        {'name':'Pearl Ishaan','builder':'Pearl','bhk':'2,3 BHK','status':'Under Const.','price_sqft':17500},
        {'name':'Lakshmi Alcea','builder':'Lakshmi Builders','bhk':'2,3 BHK','status':'2026','price_sqft':18000},
    ],
    'Koyambedu': [
        {'name':'Shriram Koyambedu','builder':'Shriram Properties','bhk':'2,3 BHK','status':'Pre-launch','price_sqft':12500},
        {'name':'Tulive Grandezza','builder':'Tulive','bhk':'3,5 BHK','status':'2025','price_sqft':13000},
        {'name':'Appaswamy Skylon','builder':'Appaswamy','bhk':'2,3 BHK','status':'Under Const.','price_sqft':12000},
        {'name':'Marutham Neptune','builder':'Marutham','bhk':'2,3 BHK','status':'Under Const.','price_sqft':11500},
        {'name':'Traventure Altitude 9','builder':'Traventure','bhk':'3 BHK','status':'Under Const.','price_sqft':12500},
    ],
    'Kodambakkam': [
        {'name':'Casagrand Zenith','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':18500},
        {'name':'Radiance Empress','builder':'Radiance Realty','bhk':'3 BHK','status':'2026','price_sqft':19000},
        {'name':'VGN Arcot Enclave','builder':'VGN','bhk':'2,3 BHK','status':'2025','price_sqft':17500},
        {'name':'Ceebros Boulevard','builder':'Ceebros','bhk':'3,4 BHK','status':'2026','price_sqft':20000},
        {'name':'BBCL Atrium','builder':'BBCL','bhk':'2,3 BHK','status':'2025','price_sqft':18000},
    ],
    'Virugambakkam': [
        {'name':'Casagrand Bloom','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':11500},
        {'name':'Brigade Orchards West','builder':'Brigade Group','bhk':'2,3 BHK','status':'2026','price_sqft':12000},
        {'name':'Olympia Platina','builder':'Olympia Group','bhk':'2,3 BHK','status':'2025','price_sqft':11000},
        {'name':'Akshaya Today','builder':'Akshaya','bhk':'2,3 BHK','status':'Ready','price_sqft':10500},
        {'name':'Appaswamy Green Glen','builder':'Appaswamy','bhk':'2,3 BHK','status':'Under Const.','price_sqft':11500},
    ],
    'Ramapuram': [
        {'name':'Voora Westside','builder':'Voora Properties','bhk':'2,3 BHK','status':'2026','price_sqft':10500},
        {'name':'Appaswamy The Broadstone','builder':'Appaswamy','bhk':'3 BHK','status':'2025','price_sqft':11000},
        {'name':'Casagrand Osaka','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':10000},
        {'name':'Hitech Royal','builder':'Hitech','bhk':'2 BHK','status':'2025','price_sqft':9500},
        {'name':'Hitech Serene Block 1','builder':'Hitech','bhk':'2 BHK','status':'Ready','price_sqft':9200},
    ],
    'Washermanpet': [
        {'name':'Emaar Grace','builder':'Emaar','bhk':'2,3 BHK','status':'Under Const.','price_sqft':12500},
        {'name':'Voora Vidyasagar Oswal Gardens 2','builder':'Voora','bhk':'2,3 BHK','status':'Ready 2024','price_sqft':12000},
        {'name':'Prince Village Phase 1','builder':'Prince Foundations','bhk':'2 BHK','status':'Ready','price_sqft':11500},
        {'name':'SPR Osian Heights','builder':'SPR','bhk':'2,3 BHK','status':'Ready','price_sqft':11000},
        {'name':'GK Sabareesh','builder':'GK Builders','bhk':'2 BHK','status':'Ready','price_sqft':11000},
    ],
    'Pallavaram': [
        {'name':'Prestige Pallavaram Gardens','builder':'Prestige Group','bhk':'2,3,4 BHK','status':'2025 · 21.84 acres','price_sqft':9000},
        {'name':'Casagrand Supremus','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':8500},
        {'name':'TVS Emerald Jardin','builder':'TVS Emerald','bhk':'2,3 BHK','status':'2026','price_sqft':8800},
        {'name':'Brigade Cornerstone','builder':'Brigade Group','bhk':'2,3 BHK','status':'2025','price_sqft':8200},
        {'name':'Olympia Clover','builder':'Olympia Group','bhk':'2,3 BHK','status':'2025','price_sqft':7800},
    ],
    'Madhavaram': [
        {'name':'Prestige Madhavaram','builder':'Prestige Group','bhk':'1,2,3 BHK','status':'Pre-launch','price_sqft':8000},
        {'name':'Radiance Solitaire','builder':'Radiance Realty','bhk':'2,3,4 BHK','status':'2028','price_sqft':7500},
        {'name':'Evita Homes Madhavaram','builder':'Evita Homes','bhk':'2,3 BHK','status':'New 2025','price_sqft':7200},
        {'name':'Sidharth Crown','builder':'Sidharth','bhk':'1,2,3 BHK','status':'Under Const.','price_sqft':7000},
        {'name':'Srie Vaare Aishwariyam','builder':'Srie Vaare','bhk':'2,3 BHK','status':'2026','price_sqft':7800},
    ],
    'Potheri': [
        {'name':'Jains Avalon Springs','builder':'Jains','bhk':'2,3 BHK','status':'Ready','price_sqft':4000},
        {'name':'Sri Sakthi Nagar Plots','builder':'Sri Sakthi','bhk':'Plots','status':'Ready 2025','price_sqft':3200},
        {'name':'VSBN Kumaran Nagar','builder':'VSBN','bhk':'Plots','status':'Ready 2025','price_sqft':3000},
        {'name':'i5 GST Villas','builder':'i5 Homes','bhk':'Villas','status':'Under Const.','price_sqft':5000},
        {'name':'Vainavi Crystal Garden','builder':'Vainavi','bhk':'Villas','status':'Under Const.','price_sqft':4500},
    ],
    'Kattankulathur': [
        {'name':'Chennai Gate Township','builder':'Chennai Gate','bhk':'Plots & Apts','status':'Ready','price_sqft':3800},
        {'name':'Iyra Amara','builder':'Iyra','bhk':'Plots','status':'Ready','price_sqft':3500},
        {'name':'Seshas MM City','builder':'Seshas','bhk':'Plots','status':'Ready','price_sqft':3200},
        {'name':'SRM Green Valley','builder':'SRM Group','bhk':'2,3 BHK','status':'2025','price_sqft':5000},
        {'name':'Casagrand Thrissur','builder':'Casagrand','bhk':'2,3 BHK','status':'2026','price_sqft':4500},
    ],
    'Velachery': [
        {'name':'Casagrand Primera','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':11000},
        {'name':'DLF Aponia','builder':'DLF','bhk':'3,4 BHK','status':'2026','price_sqft':12000},
        {'name':'Mahindra Aqualily','builder':'Mahindra Lifespaces','bhk':'2,3 BHK','status':'2025','price_sqft':11500},
        {'name':'VGN Destiny','builder':'VGN','bhk':'2,3 BHK','status':'Ready','price_sqft':10500},
        {'name':'Olympia Jayanthi','builder':'Olympia','bhk':'2,3 BHK','status':'Ready','price_sqft':10000},
    ],
    'OMR': [
        {'name':'Casagrand Supremo','builder':'Casagrand','bhk':'2,3 BHK','status':'2025','price_sqft':9500},
        {'name':'Shriram Serenity','builder':'Shriram Properties','bhk':'2,3 BHK','status':'2025','price_sqft':8500},
        {'name':'Brigade Xanadu','builder':'Brigade Group','bhk':'2,3 BHK','status':'Ready','price_sqft':9000},
        {'name':'Hiranandani Parks','builder':'Hiranandani','bhk':'3,4 BHK','status':'Ready','price_sqft':10000},
        {'name':'Godrej Reflections','builder':'Godrej Properties','bhk':'2,3 BHK','status':'2025','price_sqft':8800},
    ],
}

@app.route('/projects', methods=['GET'])
def projects():
    area = request.args.get('area', '')
    if area and area in FAMOUS_PROJECTS:
        return jsonify({'area': area, 'projects': FAMOUS_PROJECTS[area]})
    # Return all
    return jsonify({'projects': FAMOUS_PROJECTS})

@app.route('/historical', methods=['GET'])
def historical():
    """Returns year-wise price per sqft for each Chennai area from 2000–2025."""
    years = list(range(2000, 2026))
    result = {}

    for area, base in HISTORICAL_BASE_2000.items():
        prices = [base]
        current = base
        for year in years[1:]:
            rate = get_growth_rate(area, year)
            current = round(current * (1 + rate / 100), 0)
            prices.append(int(current))
        result[area] = prices

    return jsonify({'years': years, 'areas': result})

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    data = request.json
    try:
        df = pd.DataFrame([data])
        prediction = model.predict(df)[0]
        return jsonify({'price': round(prediction, 2)})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/stats', methods=['GET'])
def stats():
    csv_path = 'data/land_prices_chennai_elite.csv'
    if not os.path.exists(csv_path):
        csv_path = 'data/land_prices_tn.csv'

    df = pd.read_csv(csv_path)
    avg_price = df.groupby('Location')['Price'].mean().to_dict()
    sample_loc = df['Location'].iloc[0]
    loc_data = df[df['Location'] == sample_loc].sort_values('Sqft').head(50)
    trend = loc_data[['Sqft', 'Price']].to_dict(orient='records')

    return jsonify({
        'avg_prices': avg_price,
        'trend': trend,
        'sample_location': sample_loc
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
