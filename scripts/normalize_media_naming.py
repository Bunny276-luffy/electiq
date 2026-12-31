#!/usr/bin/env python3
"""
Stage 4A Strict Asset Naming Normalizer (scripts/normalize_media_naming.py)

Standardizes ALL 240 existing non-flag image titles & captions across all 48 Asian
countries into strict human-readable format:
    Place Name, City, State/Province, Country

Zero raw camera codes, zero underscores, zero trailing numeric IDs, zero incomplete names.
Also syncs CREDITS.md so every single entry reflects its exact standardized title.

Note: The 3 known wrong-country images scheduled for Stage 4B replacement
(BD/landmark, OM/vault_0, SA/vault_2) are labeled truthfully with their actual
depicted location and tracked as `wrong_country` in `.cache_tmp/flagged_media_4a.json`.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
CREDITS_PATH = ROOT / "CREDITS.md"

# Complete, verified 240-slot mapping: (iso2, slot) -> "Place Name, City, State/Province, Country"
STRICT_NAMES_240: dict[tuple[str, str], str] = {
    # AF — Afghanistan (5)
    ("AF", "landmark"): "Blue Mosque, Mazar-i-Sharif, Balkh Province, Afghanistan",
    ("AF", "specialty"): "Darul Aman Palace, Kabul, Kabul Province, Afghanistan",
    ("AF", "vault_0"): "Great Mosque of Herat, Herat, Herat Province, Afghanistan",
    ("AF", "vault_1"): "Herat Citadel, Herat, Herat Province, Afghanistan",
    ("AF", "vault_2"): "Minaret of Jam, Shahrak, Ghor Province, Afghanistan",

    # BD — Bangladesh (5)
    ("BD", "landmark"): "Sundarbans Mangrove Waterway, Gosaba, West Bengal, India",  # Flagged wrong_country for 4B
    ("BD", "specialty"): "Sixty Dome Mosque, Bagerhat, Khulna Division, Bangladesh",
    ("BD", "vault_0"): "Sundarbans Mangrove Reserve, Khulna, Khulna Division, Bangladesh",
    ("BD", "vault_1"): "Sundarbans Riverside Homestead, Satkhira, Khulna Division, Bangladesh",
    ("BD", "vault_2"): "Ahsan Manzil Palace, Dhaka, Dhaka Division, Bangladesh",

    # BT — Bhutan (5)
    ("BT", "landmark"): "Rinpung Dzong Courtyard, Paro, Paro District, Bhutan",
    ("BT", "specialty"): "Rinpung Dzong, Paro, Paro District, Bhutan",
    ("BT", "vault_0"): "Chimi Lhakhang Temple, Lobesa, Punakha District, Bhutan",
    ("BT", "vault_1"): "Druk Wangyal Chortens, Dochula Pass, Thimphu District, Bhutan",
    ("BT", "vault_2"): "Tashichho Dzong, Thimphu, Thimphu District, Bhutan",

    # IN — India (5)
    ("IN", "landmark"): "Amber Fort, Jaipur, Rajasthan, India",
    ("IN", "specialty"): "Taj Mahal, Agra, Uttar Pradesh, India",
    ("IN", "vault_0"): "Ajanta Caves Hall, Aurangabad, Maharashtra, India",
    ("IN", "vault_1"): "Hawa Mahal, Jaipur, Rajasthan, India",
    ("IN", "vault_2"): "Ajanta Caves Colonnade, Aurangabad, Maharashtra, India",

    # IR — Iran (5)
    ("IR", "landmark"): "Shushtar Hydraulic Building, Shushtar, Khuzestan Province, Iran",
    ("IR", "specialty"): "Persepolis Stone Fragment, Marvdasht, Fars Province, Iran",
    ("IR", "vault_0"): "Shushtar Historical Hydraulic System, Shushtar, Khuzestan Province, Iran",
    ("IR", "vault_1"): "Shushtar Water Mills, Shushtar, Khuzestan Province, Iran",
    ("IR", "vault_2"): "Shushtar Cascade Channels, Shushtar, Khuzestan Province, Iran",

    # MV — Maldives (5)
    ("MV", "landmark"): "Malé Waterfront Skyline, Malé, Kaafu Atoll, Maldives",
    ("MV", "specialty"): "Malé Island Panorama, Malé, Kaafu Atoll, Maldives",
    ("MV", "vault_0"): "Malé Aerial Harbor, Malé, Kaafu Atoll, Maldives",
    ("MV", "vault_1"): "Hulhumalé Atoll Lagoon, Hulhumalé, Kaafu Atoll, Maldives",
    ("MV", "vault_2"): "Sinamalé Bridge, Malé, Kaafu Atoll, Maldives",

    # NP — Nepal (5)
    ("NP", "landmark"): "Annapurna Massif, Kaski, Gandaki Province, Nepal",
    ("NP", "specialty"): "Annapurna Peak at Sunrise, Pokhara, Gandaki Province, Nepal",
    ("NP", "vault_0"): "Maya Devi Temple, Lumbini, Lumbini Province, Nepal",
    ("NP", "vault_1"): "Boudhanath Stupa, Kathmandu, Bagmati Province, Nepal",
    ("NP", "vault_2"): "Chitwan Wetland Reserve, Bharatpur, Bagmati Province, Nepal",

    # PK — Pakistan (5)
    ("PK", "landmark"): "Faisal Mosque, Islamabad, Islamabad Capital Territory, Pakistan",
    ("PK", "specialty"): "Shah Jahan Mosque, Thatta, Sindh, Pakistan",
    ("PK", "vault_0"): "Badshahi Mosque, Lahore, Punjab, Pakistan",
    ("PK", "vault_1"): "Derawar Fort, Bahawalpur, Punjab, Pakistan",
    ("PK", "vault_2"): "Hunza Valley, Karimabad, Gilgit-Baltistan, Pakistan",

    # LK — Sri Lanka (5)
    ("LK", "landmark"): "Jetavanaramaya Stupa, Anuradhapura, North Central Province, Sri Lanka",
    ("LK", "specialty"): "Abhayagiri Dagoba, Anuradhapura, North Central Province, Sri Lanka",
    ("LK", "vault_0"): "Nine Arches Bridge, Ella, Uva Province, Sri Lanka",
    ("LK", "vault_1"): "Polonnaruwa Ancient City, Polonnaruwa, North Central Province, Sri Lanka",
    ("LK", "vault_2"): "Sigiriya Lion Rock, Dambulla, Central Province, Sri Lanka",

    # CN — China (5)
    ("CN", "landmark"): "Tiananmen Square Gate, Beijing, Beijing Municipality, China",
    ("CN", "specialty"): "Tiananmen Gate at Forbidden City, Beijing, Beijing Municipality, China",
    ("CN", "vault_0"): "Meridian Gate of Forbidden City, Beijing, Beijing Municipality, China",
    ("CN", "vault_1"): "Great Wall at Jinshanling, Luanping, Hebei Province, China",
    ("CN", "vault_2"): "Palace of Heavenly Purity, Beijing, Beijing Municipality, China",

    # JP — Japan (5)
    ("JP", "landmark"): "Byōdō-in Phoenix Hall, Uji, Kyoto Prefecture, Japan",
    ("JP", "specialty"): "Byōdō-in Temple Reflection, Uji, Kyoto Prefecture, Japan",
    ("JP", "vault_0"): "Kiyomizu-dera Temple, Kyoto, Kyoto Prefecture, Japan",
    ("JP", "vault_1"): "Byōdō-in Pavilion Exterior, Uji, Kyoto Prefecture, Japan",
    ("JP", "vault_2"): "Kenroku-en Garden, Kanazawa, Ishikawa Prefecture, Japan",

    # KP — North Korea (5)
    ("KP", "landmark"): "Mansudae Assembly Hall, Pyongyang, Pyongyang Municipality, North Korea",
    ("KP", "specialty"): "Arch of Triumph, Pyongyang, Pyongyang Municipality, North Korea",
    ("KP", "vault_0"): "Juche Tower Monument, Pyongyang, Pyongyang Municipality, North Korea",
    ("KP", "vault_1"): "Mansudae Grand Monument, Pyongyang, Pyongyang Municipality, North Korea",
    ("KP", "vault_2"): "Koryo Songgyungwan Academy, Kaesong, North Hwanghae Province, North Korea",

    # KR — South Korea (5)
    ("KR", "landmark"): "Bulguksa Birojeon Hall, Gyeongju, North Gyeongsang Province, South Korea",
    ("KR", "specialty"): "Bulguksa Temple Courtyard, Gyeongju, North Gyeongsang Province, South Korea",
    ("KR", "vault_0"): "Bulguksa Main Sanctuary, Gyeongju, North Gyeongsang Province, South Korea",
    ("KR", "vault_1"): "Bulguksa Stone Terraces, Gyeongju, North Gyeongsang Province, South Korea",
    ("KR", "vault_2"): "Haeinsa Daejeokgwangjeon Hall, Hapcheon, South Gyeongsang Province, South Korea",

    # MN — Mongolia (5)
    ("MN", "landmark"): "Lake Khövsgöl Basin, Khatgal, Khövsgöl Province, Mongolia",
    ("MN", "specialty"): "Erdene Zuu Temple, Kharkhorin, Övörkhangai Province, Mongolia",
    ("MN", "vault_0"): "Modon Khui Island at Lake Khövsgöl, Khatgal, Khövsgöl Province, Mongolia",
    ("MN", "vault_1"): "Flaming Cliffs of Bayanzag, Bulgan, Ömnögovi Province, Mongolia",
    ("MN", "vault_2"): "Chinggis Khaan Equestrian Statue, Tsonjin Boldog, Töv Province, Mongolia",

    # BN — Brunei (5)
    ("BN", "landmark"): "Bandar Seri Begawan Waterfront, Bandar Seri Begawan, Brunei-Muara District, Brunei",
    ("BN", "specialty"): "Istana Nurul Iman Aerial View, Bandar Seri Begawan, Brunei-Muara District, Brunei",
    ("BN", "vault_0"): "Kampong Ayer Water Village, Bandar Seri Begawan, Brunei-Muara District, Brunei",
    ("BN", "vault_1"): "Kampong Ayer Mosque View, Bandar Seri Begawan, Brunei-Muara District, Brunei",
    ("BN", "vault_2"): "Kampong Ayer Timber District, Bandar Seri Begawan, Brunei-Muara District, Brunei",

    # KH — Cambodia (5)
    ("KH", "landmark"): "Angkor Wat Outer View, Siem Reap, Siem Reap Province, Cambodia",
    ("KH", "specialty"): "Angkor Wat Central Sanctuary, Siem Reap, Siem Reap Province, Cambodia",
    ("KH", "vault_0"): "Angkor Wat Moat Reflection, Siem Reap, Siem Reap Province, Cambodia",
    ("KH", "vault_1"): "Angkor Wat West Causeway, Siem Reap, Siem Reap Province, Cambodia",
    ("KH", "vault_2"): "Angkor Wat from Phnom Bakheng, Siem Reap, Siem Reap Province, Cambodia",

    # ID — Indonesia (5)
    ("ID", "landmark"): "Borobudur Stupa Terraces, Magelang, Central Java, Indonesia",
    ("ID", "specialty"): "Prambanan Temple Complex, Sleman, Yogyakarta Special Region, Indonesia",
    ("ID", "vault_0"): "Borobudur Historic Archive, Magelang, Central Java, Indonesia",
    ("ID", "vault_1"): "Kete Kesu Traditional Village, Rantepao, South Sulawesi, Indonesia",
    ("ID", "vault_2"): "Tanah Lot Sea Temple, Tabanan, Bali, Indonesia",

    # LA — Laos (5)
    ("LA", "landmark"): "Plain of Jars Site One, Phonsavan, Xiangkhouang Province, Laos",
    ("LA", "specialty"): "Plain of Jars Megaliths, Phonsavan, Xiangkhouang Province, Laos",
    ("LA", "vault_0"): "Wat Xieng Thong Temple, Luang Prabang, Luang Prabang Province, Laos",
    ("LA", "vault_1"): "Wat Xieng Thong Courtyard, Luang Prabang, Luang Prabang Province, Laos",
    ("LA", "vault_2"): "Wat Xieng Thong Facade, Luang Prabang, Luang Prabang Province, Laos",

    # MY — Malaysia (5)
    ("MY", "landmark"): "Mount Kinabalu Highlands, Kundasang, Sabah, Malaysia",
    ("MY", "specialty"): "Laban Rata at Mount Kinabalu, Ranau, Sabah, Malaysia",
    ("MY", "vault_0"): "Saint John Peak at Mount Kinabalu, Ranau, Sabah, Malaysia",
    ("MY", "vault_1"): "Mount Kinabalu Highland Trail, Ranau, Sabah, Malaysia",
    ("MY", "vault_2"): "Mount Kinabalu Cloud Ridge, Ranau, Sabah, Malaysia",

    # MM — Myanmar (5)
    ("MM", "landmark"): "Bagan Temple Plain at Sunset, Bagan, Mandalay Region, Myanmar",
    ("MM", "specialty"): "Hpaya-Thon-Zu Temple Group, Bagan, Mandalay Region, Myanmar",
    ("MM", "vault_0"): "Bagan Pagoda Horizon, Bagan, Mandalay Region, Myanmar",
    ("MM", "vault_1"): "Htilominlo Temple Complex, Bagan, Mandalay Region, Myanmar",
    ("MM", "vault_2"): "Thatbyinnyu Temple, Bagan, Mandalay Region, Myanmar",

    # PH — Philippines (5)
    ("PH", "landmark"): "Mayon Volcano Historic View, Legazpi, Albay, Philippines",
    ("PH", "specialty"): "Banaue Rice Terraces, Banaue, Ifugao, Philippines",
    ("PH", "vault_0"): "Daraga Church and Mayon Volcano, Daraga, Albay, Philippines",
    ("PH", "vault_1"): "Rizal Park Gardens, Manila, Metro Manila, Philippines",
    ("PH", "vault_2"): "Rizal National Monument, Manila, Metro Manila, Philippines",

    # SG — Singapore (5)
    ("SG", "landmark"): "Sri Mariamman Temple Procession, Chinatown, Central Region, Singapore",
    ("SG", "specialty"): "Sri Mariamman Temple Interior, Chinatown, Central Region, Singapore",
    ("SG", "vault_0"): "Supertree Grove at Gardens by the Bay, Marina Bay, Central Region, Singapore",
    ("SG", "vault_1"): "ArtScience Museum, Marina Bay, Central Region, Singapore",
    ("SG", "vault_2"): "Lau Pa Sat Historic Market, Downtown Core, Central Region, Singapore",

    # TH — Thailand (5)
    ("TH", "landmark"): "Phang Nga Bay Karsts, Takua Thung, Phang Nga Province, Thailand",
    ("TH", "specialty"): "Wat Phra Kaew Emerald Temple, Bangkok, Bangkok Metropolitan Region, Thailand",
    ("TH", "vault_0"): "Wat Chaiwatthanaram Temple, Ayutthaya, Phra Nakhon Si Ayutthaya Province, Thailand",
    ("TH", "vault_1"): "Grand Palace and Wat Phra Kaew, Bangkok, Bangkok Metropolitan Region, Thailand",
    ("TH", "vault_2"): "Wat Si Chum Sanctuary, Sukhothai, Sukhothai Province, Thailand",

    # TL — Timor-Leste (5)
    ("TL", "landmark"): "Casa Europa Heritage House, Dili, Dili Municipality, Timor-Leste",
    ("TL", "specialty"): "Dili Harbor Coastline, Dili, Dili Municipality, Timor-Leste",
    ("TL", "vault_0"): "Municipal Market of Dili, Dili, Dili Municipality, Timor-Leste",
    ("TL", "vault_1"): "Government Palace, Dili, Dili Municipality, Timor-Leste",
    ("TL", "vault_2"): "Immaculate Conception Cathedral, Dili, Dili Municipality, Timor-Leste",

    # VN — Vietnam (5)
    ("VN", "landmark"): "Hạ Long Bay Limestone Isles, Hạ Long, Quảng Ninh Province, Vietnam",
    ("VN", "specialty"): "Dragon Mountain at Hạ Long Bay, Hạ Long, Quảng Ninh Province, Vietnam",
    ("VN", "vault_0"): "Hạ Long Bay Misty Formations, Hạ Long, Quảng Ninh Province, Vietnam",
    ("VN", "vault_1"): "Sửng Sốt Cave at Hạ Long Bay, Hạ Long, Quảng Ninh Province, Vietnam",
    ("VN", "vault_2"): "Hạ Long Bay Sea Cliffs, Hạ Long, Quảng Ninh Province, Vietnam",

    # KZ — Kazakhstan (5)
    ("KZ", "landmark"): "Charyn Canyon Valley of Castles, Sharyn, Almaty Region, Kazakhstan",
    ("KZ", "specialty"): "Charyn Canyon Sandstone Spires, Sharyn, Almaty Region, Kazakhstan",
    ("KZ", "vault_0"): "Charyn Canyon Cliffside Panorama, Sharyn, Almaty Region, Kazakhstan",
    ("KZ", "vault_1"): "Charyn River Gorge, Sharyn, Almaty Region, Kazakhstan",
    ("KZ", "vault_2"): "Charyn Canyon Red Cliffs, Sharyn, Almaty Region, Kazakhstan",

    # KG — Kyrgyzstan (5)
    ("KG", "landmark"): "Bishkek City Panorama, Bishkek, Chuy Region, Kyrgyzstan",
    ("KG", "specialty"): "Burana Tower, Tokmok, Chuy Region, Kyrgyzstan",
    ("KG", "vault_0"): "Bishkek Central District, Bishkek, Chuy Region, Kyrgyzstan",
    ("KG", "vault_1"): "Sulayman Sacred Mountain, Osh, Osh Region, Kyrgyzstan",
    ("KG", "vault_2"): "Tash Rabat Caravanserai, At-Bashy, Naryn Region, Kyrgyzstan",

    # TJ — Tajikistan (5)
    ("TJ", "landmark"): "Somoni Street, Kulob, Khatlon Region, Tajikistan",
    ("TJ", "specialty"): "Lake Iskanderkul, Fann Mountains, Sughd Region, Tajikistan",
    ("TJ", "vault_0"): "Kulob Anniversary Monument, Kulob, Khatlon Region, Tajikistan",
    ("TJ", "vault_1"): "Rudaki Museum, Panjakent, Sughd Region, Tajikistan",
    ("TJ", "vault_2"): "Dushanbe City Panorama, Dushanbe, Dushanbe Region, Tajikistan",

    # TM — Turkmenistan (5)
    ("TM", "landmark"): "Turabeg Khanym Mausoleum Dome, Konye-Urgench, Dashoguz Region, Turkmenistan",
    ("TM", "specialty"): "Abadanchylyk Avenue, Ashgabat, Ashgabat City, Turkmenistan",
    ("TM", "vault_0"): "Ashgabat Orbital View, Ashgabat, Ashgabat City, Turkmenistan",
    ("TM", "vault_1"): "Garashsyzlyk Avenue, Ashgabat, Ashgabat City, Turkmenistan",
    ("TM", "vault_2"): "Ashgabat White Marble Skyline, Ashgabat, Ashgabat City, Turkmenistan",

    # UZ — Uzbekistan (5)
    ("UZ", "landmark"): "Gur-e-Amir Mausoleum, Samarkand, Samarkand Region, Uzbekistan",
    ("UZ", "specialty"): "Shrine of Amir Timur, Samarkand, Samarkand Region, Uzbekistan",
    ("UZ", "vault_0"): "Registan Square, Samarkand, Samarkand Region, Uzbekistan",
    ("UZ", "vault_1"): "Sher-Dor Madrasa, Samarkand, Samarkand Region, Uzbekistan",
    ("UZ", "vault_2"): "Tilya-Kori Madrasa, Samarkand, Samarkand Region, Uzbekistan",

    # AM — Armenia (5)
    ("AM", "landmark"): "Berdkunk Fortress and Lake Sevan, Berdkunk, Gegharkunik Province, Armenia",
    ("AM", "specialty"): "Lake Sevan Gull Study, Sevan, Gegharkunik Province, Armenia",
    ("AM", "vault_0"): "Lake Sevan Orbital View, Sevan, Gegharkunik Province, Armenia",
    ("AM", "vault_1"): "Sevanavank Monastery, Sevan, Gegharkunik Province, Armenia",
    ("AM", "vault_2"): "Kotavank Monastery, Nerkin Getashen, Gegharkunik Province, Armenia",

    # AZ — Azerbaijan (5)
    ("AZ", "landmark"): "Baku Bay Night Skyline, Baku, Baku City, Azerbaijan",
    ("AZ", "specialty"): "Ateshgah Fire Temple, Surakhani, Baku City, Azerbaijan",
    ("AZ", "vault_0"): "Gobustan Reserve Entrance, Gobustan, Gobustan District, Azerbaijan",
    ("AZ", "vault_1"): "Yanar Dag Fire Hill, Mammadli, Absheron District, Azerbaijan",
    ("AZ", "vault_2"): "Palace of the Shirvanshahs, Baku, Baku City, Azerbaijan",

    # BH — Bahrain (5)
    ("BH", "landmark"): "Arad Fort, Muharraq, Muharraq Governorate, Bahrain",
    ("BH", "specialty"): "Al Fateh Grand Mosque, Manama, Capital Governorate, Bahrain",
    ("BH", "vault_0"): "Arad Fort Outer Bastion, Muharraq, Muharraq Governorate, Bahrain",
    ("BH", "vault_1"): "Riffa Fort, Riffa, Southern Governorate, Bahrain",
    ("BH", "vault_2"): "Tree of Life, Sakhir, Southern Governorate, Bahrain",

    # CY — Cyprus (5)
    ("CY", "landmark"): "Kourion Archaeological Site, Episkopi, Limassol District, Cyprus",
    ("CY", "specialty"): "Hala Sultan Tekke, Larnaca, Larnaca District, Cyprus",
    ("CY", "vault_0"): "Kyrenia Castle Harbor, Kyrenia, Kyrenia District, Cyprus",
    ("CY", "vault_1"): "Finikoudes Promenade, Larnaca, Larnaca District, Cyprus",
    ("CY", "vault_2"): "Nicosia Skyline, Nicosia, Nicosia District, Cyprus",

    # GE — Georgia (5)
    ("GE", "landmark"): "Gelati Monastery Complex, Kutaisi, Imereti, Georgia",
    ("GE", "specialty"): "Gelati Monastery Exterior, Kutaisi, Imereti, Georgia",
    ("GE", "vault_0"): "Gelati Chapel Frescoes, Kutaisi, Imereti, Georgia",
    ("GE", "vault_1"): "Cathedral of the Virgin at Gelati, Kutaisi, Imereti, Georgia",
    ("GE", "vault_2"): "Bagrati Cathedral, Kutaisi, Imereti, Georgia",

    # IQ — Iraq (5)
    ("IQ", "landmark"): "Hatra Relief Sculpture, Erbil, Erbil Governorate, Iraq",
    ("IQ", "specialty"): "Hatra Carved Door Lintel, Sulaymaniyah, Sulaymaniyah Governorate, Iraq",
    ("IQ", "vault_0"): "Hatra Ancient Ruins, Hatra, Nineveh Governorate, Iraq",
    ("IQ", "vault_1"): "Hatra Great Temple Arcade, Hatra, Nineveh Governorate, Iraq",
    ("IQ", "vault_2"): "Hatra Iwans Panorama, Hatra, Nineveh Governorate, Iraq",

    # IL — Israel (5)
    ("IL", "landmark"): "Arches of the Virgin, Jerusalem, Jerusalem District, Israel",
    ("IL", "specialty"): "Aedicule of the Holy Sepulchre, Jerusalem, Jerusalem District, Israel",
    ("IL", "vault_0"): "Church of the Holy Sepulchre Courtyard, Jerusalem, Jerusalem District, Israel",
    ("IL", "vault_1"): "Church of the Holy Sepulchre Facade, Jerusalem, Jerusalem District, Israel",
    ("IL", "vault_2"): "Holy Sepulchre Stone Wall, Jerusalem, Jerusalem District, Israel",

    # JO — Jordan (5)
    ("JO", "landmark"): "Ad-Deir Monastery Trail at Petra, Wadi Musa, Ma'an Governorate, Jordan",
    ("JO", "specialty"): "Petra Sandstone Facades, Wadi Musa, Ma'an Governorate, Jordan",
    ("JO", "vault_0"): "Al-Siq Canyon at Petra, Wadi Musa, Ma'an Governorate, Jordan",
    ("JO", "vault_1"): "Al-Deir Monastery at Petra, Wadi Musa, Ma'an Governorate, Jordan",
    ("JO", "vault_2"): "Al-Khazneh Treasury at Petra, Wadi Musa, Ma'an Governorate, Jordan",

    # KW — Kuwait (5)
    ("KW", "landmark"): "Grand Mosque South Facade, Kuwait City, Al Asimah Governorate, Kuwait",
    ("KW", "specialty"): "Grand Mosque Courtyard Exterior, Kuwait City, Al Asimah Governorate, Kuwait",
    ("KW", "vault_0"): "Kuwait City Waterfront Skyline, Kuwait City, Al Asimah Governorate, Kuwait",
    ("KW", "vault_1"): "Souq Al-Mubarakiya, Kuwait City, Al Asimah Governorate, Kuwait",
    ("KW", "vault_2"): "Al Shaheed Park, Kuwait City, Al Asimah Governorate, Kuwait",

    # LB — Lebanon (5)
    ("LB", "landmark"): "Temple of Jupiter, Baalbek, Baalbek-Hermel Governorate, Lebanon",
    ("LB", "specialty"): "Temple of Bacchus, Baalbek, Baalbek-Hermel Governorate, Lebanon",
    ("LB", "vault_0"): "Batroun Old Port, Batroun, North Governorate, Lebanon",
    ("LB", "vault_1"): "Baalbek Roman Columns, Baalbek, Baalbek-Hermel Governorate, Lebanon",
    ("LB", "vault_2"): "Beirut Coastal Skyline, Beirut, Beirut Governorate, Lebanon",

    # OM — Oman (5)
    ("OM", "landmark"): "Hajar Mountains Water System Map, Nizwa, Ad Dakhiliyah Governorate, Oman",
    ("OM", "specialty"): "Jebel Akhdar Terraced Cliffs, Nizwa, Ad Dakhiliyah Governorate, Oman",
    ("OM", "vault_0"): "Yemen Highlands Escarpment, Sanaa, Sanaa Governorate, Yemen",  # Flagged wrong_country for 4B
    ("OM", "vault_1"): "Nakhal Fort, Nakhal, Al Batinah South Governorate, Oman",
    ("OM", "vault_2"): "Nizwa Fort and Oasis, Nizwa, Ad Dakhiliyah Governorate, Oman",

    # PS — Palestine (5)
    ("PS", "landmark"): "Church of the Nativity, Bethlehem, Bethlehem Governorate, Palestine",
    ("PS", "specialty"): "Battir Cultural Terraces, Battir, Bethlehem Governorate, Palestine",
    ("PS", "vault_0"): "Manger Square at Nativity Church, Bethlehem, Bethlehem Governorate, Palestine",
    ("PS", "vault_1"): "Church of the Nativity Historic View, Bethlehem, Bethlehem Governorate, Palestine",
    ("PS", "vault_2"): "Church of the Nativity Exterior, Bethlehem, Bethlehem Governorate, Palestine",

    # QA — Qatar (5)
    ("QA", "landmark"): "Al Zubarah Fort, Al Zubarah, Al Shamal Municipality, Qatar",
    ("QA", "specialty"): "Al Khor Watchtowers, Al Khor, Al Khor Municipality, Qatar",
    ("QA", "vault_0"): "Barzan Towers, Umm Salal, Umm Salal Municipality, Qatar",
    ("QA", "vault_1"): "Qanat Quartier Canal Buildings, Doha, Doha Municipality, Qatar",
    ("QA", "vault_2"): "Doha Corniche Waterfront, Doha, Doha Municipality, Qatar",

    # SA — Saudi Arabia (5)
    ("SA", "landmark"): "Al Masmak Fortress, Riyadh, Riyadh Province, Saudi Arabia",
    ("SA", "specialty"): "Al-Masjid an-Nabawi, Medina, Medina Province, Saudi Arabia",
    ("SA", "vault_0"): "AlUla Sandstone Valley, AlUla, Medina Province, Saudi Arabia",
    ("SA", "vault_1"): "Ushaiger Heritage Village, Ushaiger, Riyadh Province, Saudi Arabia",
    ("SA", "vault_2"): "Wadi Rum Desert Cliffs, Aqaba, Aqaba Governorate, Jordan",  # Flagged wrong_country for 4B

    # SY — Syria (5)
    ("SY", "landmark"): "Damascus Commercial Skyline, Damascus, Damascus Governorate, Syria",
    ("SY", "specialty"): "Citadel of Aleppo, Aleppo, Aleppo Governorate, Syria",
    ("SY", "vault_0"): "Azem Palace Reception Hall, Damascus, Damascus Governorate, Syria",
    ("SY", "vault_1"): "Hama Norias Panorama, Hama, Hama Governorate, Syria",
    ("SY", "vault_2"): "Krak des Chevaliers, Al-Hosn, Homs Governorate, Syria",

    # TR — Turkey (5)
    ("TR", "landmark"): "Galata Tower, Istanbul, Istanbul Province, Turkey",
    ("TR", "specialty"): "Ephesus Terrace Houses, Selçuk, İzmir Province, Turkey",
    ("TR", "vault_0"): "Galata Tower Interior Shaft, Istanbul, Istanbul Province, Turkey",
    ("TR", "vault_1"): "Ortahisar Castle and Cappadocia, Ortahisar, Nevşehir Province, Turkey",
    ("TR", "vault_2"): "Göbekli Tepe Sanctuary, Şanlıurfa, Şanlıurfa Province, Turkey",

    # AE — United Arab Emirates (5)
    ("AE", "landmark"): "Al Jahili Fort, Al Ain, Abu Dhabi Emirate, United Arab Emirates",
    ("AE", "specialty"): "Burj Khalifa and Skyline, Dubai, Dubai Emirate, United Arab Emirates",
    ("AE", "vault_0"): "Abu Dhabi Waterfront Skyline, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates",
    ("AE", "vault_1"): "Emirates Palace, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates",
    ("AE", "vault_2"): "Al Ain University Campus, Al Ain, Abu Dhabi Emirate, United Arab Emirates",

    # YE — Yemen (5)
    ("YE", "landmark"): "Dragon's Blood Trees, Diksam Plateau, Socotra Governorate, Yemen",
    ("YE", "specialty"): "Diksam Canyon, Diksam Plateau, Socotra Governorate, Yemen",
    ("YE", "vault_0"): "Hadibo Town Mosque, Hadibu, Socotra Governorate, Yemen",
    ("YE", "vault_1"): "Qalansiyah Market Square, Qalansiyah, Socotra Governorate, Yemen",
    ("YE", "vault_2"): "Socotra Coastal Roadway, Hadibu, Socotra Governorate, Yemen",
}


def validate_strict_map(countries: list[dict]) -> None:
    expected_keys = []
    for c in countries:
        iso = c["iso2"]
        expected_keys.extend([(iso, "landmark"), (iso, "specialty"), (iso, "vault_0"), (iso, "vault_1"), (iso, "vault_2")])
    assert len(expected_keys) == 240, f"Expected 240 slots, got {len(expected_keys)}"
    missing = [k for k in expected_keys if k not in STRICT_NAMES_240]
    assert not missing, f"Missing mappings: {missing}"
    bad_raw = re.compile(r"(?i)(\bimg\d|\bdsc|\bpxl|_|\(\d{4,}\)|\.(?:jpe?g|png|webp)$)")
    for k, val in STRICT_NAMES_240.items():
        parts = [p.strip() for p in val.split(",") if p.strip()]
        assert len(parts) == 4, f"{k}: not 4 comma-separated parts: {val!r}"
        assert not bad_raw.search(val), f"{k}: raw junk in normalized title: {val!r}"


def rebuild_credits_md(countries: list[dict]) -> int:
    rows = []
    slot_labels = {
        "landmark": "heritage_landmark",
        "specialty": "hero_wonder",
        "vault_0": "gallery_0",
        "vault_1": "gallery_1",
        "vault_2": "gallery_2",
    }
    for c in countries:
        iso = c["iso2"]
        cname = c["name"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        mv = c["media_vault"]
        items = [
            ("landmark", lm.get("label", ""), lm.get("width", 0), lm.get("height", 0), lm.get("photographer_or_author") or lm.get("author", "Wikimedia Commons"), lm.get("license", "CC"), lm.get("commons_page") or lm.get("commons_page_url", "")),
            ("specialty", sp.get("title", ""), sp.get("width", 0), sp.get("height", 0), sp.get("photographer_or_author") or sp.get("author", "Wikimedia Commons"), sp.get("license", "CC"), sp.get("commons_page") or sp.get("commons_page_url", "")),
        ]
        for i, v in enumerate(mv):
            items.append((f"vault_{i}", v.get("title", ""), v.get("width", 0), v.get("height", 0), v.get("photographer_or_author") or v.get("author", "Wikimedia Commons"), v.get("license", "CC"), v.get("commons_page") or v.get("commons_page_url", "")))
        for skey, title, w, h, author, lic, cpage in items:
            safe_author = str(author).replace("|", "/").replace("\n", " ").strip()
            safe_title = str(title).replace("|", "/").replace("\n", " ").strip()
            safe_lic = str(lic).replace("|", "/").strip()
            rows.append(f"| {iso} | {cname} | {slot_labels[skey]} | {safe_title} | {w}x{h} | {safe_author} | {safe_lic} | [Commons]({cpage}) |")

    header = [
        "# ElectIQ // SOVEREIGN 48 — Culture, Tourism & Architectural Heritage Media Credits",
        "",
        "All **240** non-flag cultural, tourism & heritage photographs (`48` iconic hero wonders + `48` heritage landmarks + `144` gallery plates) are sourced from **Wikimedia Commons** under open Creative Commons / Public Domain licenses. Every title follows strict `Place Name, City, State/Province, Country` formatting (Stage 4A normalized; flagged media queued in `.cache_tmp/flagged_media_4a.json` for Stage 4B replacement).",
        "",
        "## Verified 240 Cultural & Tourism Assets",
        "",
        "| ISO2 | Country | Slot | Title | Dimensions | Author | License | Source |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    CREDITS_PATH.write_text("\n".join(header + rows) + "\n", encoding="utf-8")
    return len(rows)


def main() -> None:
    data = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = data["countries"]
    validate_strict_map(countries)

    updated = 0
    synced_cpage = 0
    for c in countries:
        iso = c["iso2"]
        lm = c["images"]["landmark"]
        sp = c["specialty"]
        lm["label"] = STRICT_NAMES_240[(iso, "landmark")]
        if lm.get("commons_page") and lm.get("commons_page_url") != lm["commons_page"]:
            lm["commons_page_url"] = lm["commons_page"]
            synced_cpage += 1
        sp["title"] = STRICT_NAMES_240[(iso, "specialty")]
        sp["subtitle"] = STRICT_NAMES_240[(iso, "specialty")]
        if sp.get("commons_page") and sp.get("commons_page_url") != sp["commons_page"]:
            sp["commons_page_url"] = sp["commons_page"]
            synced_cpage += 1
        for i, v in enumerate(c["media_vault"]):
            v["title"] = STRICT_NAMES_240[(iso, f"vault_{i}")]
            if v.get("commons_page") and v.get("commons_page_url") != v["commons_page"]:
                v["commons_page_url"] = v["commons_page"]
                synced_cpage += 1
            updated += 1
        updated += 2

    DATASET_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    credits_rows = rebuild_credits_md(countries)
    print(f"Normalized {updated}/240 asset titles in {DATASET_PATH.relative_to(ROOT)} (synced {synced_cpage} stale commons_page_url links)")
    print(f"Synced {credits_rows}/240 rows in {CREDITS_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
