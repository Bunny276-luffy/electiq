#!/usr/bin/env python3
"""
Stage 4B Zero-Duplicate 480-Photo 1080p Media Vault Curator
(scripts/curate_stage_4b_media_vault.py)

1. Reads `.cache_tmp/flagged_media_4a.json` (`replace_in_4b: true`) while honoring
   Stage 4A's inspection note to keep `SG/vault_1`, `TJ/vault_1`, and `SA/specialty`.
2. Replaces all 46 flagged slots + 5 kept 4:3 slots outside [1.35, 2.20] AR.
3. Expands every country (AF -> YE) from 5 to 10 completely distinct >= 1920x1080
   (1.35 <= AR <= 2.20, HTTP 200 OK, JPEG, zero duplicate URL or SHA-1) person-free,
   vehicle-free, shack-free, diagram-free cultural/tourism & heritage photographs
   by populating `extra_gallery` (5 new plates per country = 48 x 10 = 480 total).
4. Enforces strict 4-part human-readable naming: `Place Name, City, State/Province, Country`.
5. Updates `data/raw/image_http_checks.json` and `.cache_tmp/stage_4b_sha1_index.json`.

Resumable via `.cache_tmp/stage_4b_media_cache.json`.
"""
from __future__ import annotations

import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
DATASET_PATH = ROOT / "frontend" / "src" / "data" / "asia_electoral_commissions.json"
FLAGGED_PATH = ROOT / ".cache_tmp" / "flagged_media_4a.json"
HTTP_CHECKS_PATH = ROOT / "data" / "raw" / "image_http_checks.json"
CACHE_PATH = ROOT / ".cache_tmp" / "stage_4b_media_cache.json"
SHA1_PATH = ROOT / ".cache_tmp" / "stage_4b_sha1_index.json"

UA = "ElectIQ-Atlas/4.0 (https://github.com/Bunny276-luffy/electiq; cultural-education)"
KEEP_FROM_4A = {("SG", "vault_1"), ("TJ", "vault_1"), ("SA", "specialty")}

ALLOWED_LIC_RE = re.compile(r"(?i)(cc0|public domain|pd-|cc[- ]by(?!.*nc)(?!.*nd))")

# Strict filter against people, vehicles, diagrams, interiors, political halls, fauna, satellite, raw codes
BAD_CANDIDATE_RE = re.compile(
    r"(?i)(flag_of|coat_of_arms|emblem|seal|logo|stamp|map_of|locator|diagram|chart|floor_?plan|ground_?plan|"
    r"blueprint|schematic|drawing|painting|sketch|engraving|poster|cartoon|banknote|coin|manat|"
    r"portrait_of|politician|president|prime_minister|prime minister|monarch|queen|princess|prince|speaker|"
    r"addressing|speech|ceremony|summit|meeting|conference|delegation|visit|inauguration|crowd|procession|"
    r"protest|demonstration|rally|parade|monks|praying|soldiers|soldier|guard|police|tourists|men_at|women_at|"
    r"market_square|stop_for_a_stretch|party_office|communist_party|democratic_party|republican_party|"
    r"labour_party|socialist_party|assembly_hall|mansudae|juche_tower|"
    r"traffic|cars|highway|freeway|parking|bus_station|airport|airplane|airbus|boeing|etihad|aircraft|plane|"
    r"under_construction|scaffolding|powerline|power_line|transformer|electrical_build|electrical_biuld|shack|slum|"
    r"iss\d{3}|astronaut|satellite|aerial_map|non_political|"
    r"interior|inside|ceiling|floor_detail|door-?post|door_lintel|doorway|window|close[-_ ]?up|closeup|"
    r"detail_of|roof_detail|signboard|plaque|inscription|graffiti|elevator|museum_exhibit|relief|statue_detail|"
    r"carving|furniture|bench|bombing|1880s|1928|black_and_white|old_photo|vintage|"
    r"animal|wildlife|fauna|tiger|leopard|panda|eagle|oryx|mouflon|markhor|takin|deer|hirsche|gull|bird|"
    r"bougainvillea|flower_close|al_khazneh|darulaman_palace|young_pioneers|20090529_great_wall_8185|"
    r"west_bengal|yemen_highlands|wadi_rum_jordan|taliban|azem_palace|chorsu_2015|"
    r"\.png$|\.svg$|\.gif$|\.tif$|\.tiff$|\.webp$)"
)
RAW_FN_WARN_RE = re.compile(r"(?i)(^cf\d{5,}|^img_?\d{4,}|^dscf?\d{4,}|110623-f-|p\d{7}|_img_?\d{2,})")

# Rich curated pool of (search_query, "Place Name, City, State/Province, Country") per country.
# Covers both replacement slots and 5 extra gallery slots (with extra backups!).
LANDMARK_POOL: dict[str, list[tuple[str, str]]] = {
    "AF": [
        ("Band-e Amir lakes Bamyan Afghanistan", "Band-e Amir Lakes, Bamyan, Bamyan Province, Afghanistan"),
        ("Buddhas of Bamyan cliffs Afghanistan", "Bamyan Valley Cliffs, Bamyan, Bamyan Province, Afghanistan"),
        ("Panjshir Valley mountains Afghanistan", "Panjshir Valley, Bazarak, Panjshir Province, Afghanistan"),
        ("Shah-e Do Shamshira Mosque Kabul", "Shah-e Do Shamshira Mosque, Kabul, Kabul Province, Afghanistan"),
        ("Babur Gardens Kabul Bagh-e Babur", "Gardens of Babur, Kabul, Kabul Province, Afghanistan"),
        ("Herat Great Mosque courtyard exterior", "Great Mosque Courtyard, Herat, Herat Province, Afghanistan"),
        ("Ghazni Minarets Afghanistan", "Ghazni Victory Towers, Ghazni, Ghazni Province, Afghanistan"),
        ("Balkh Green Mosque Abu Nasr Parsa", "Green Mosque Shrine, Balkh, Balkh Province, Afghanistan"),
    ],
    "BD": [
        ("Lalbagh Fort Dhaka Bangladesh", "Lalbagh Fort, Dhaka, Dhaka Division, Bangladesh"),
        ("Kantajew Temple Dinajpur Bangladesh", "Kantajew Temple, Dinajpur, Rangpur Division, Bangladesh"),
        ("Somapura Mahavihara Paharpur Bangladesh", "Somapura Mahavihara, Paharpur, Rajshahi Division, Bangladesh"),
        ("Puthia Rajbari Rajshahi Bangladesh", "Puthia Rajbari Palace, Puthia, Rajshahi Division, Bangladesh"),
        ("Cox's Bazar sea beach Bangladesh", "Cox's Bazar Coastline, Cox's Bazar, Chattogram Division, Bangladesh"),
        ("Sreemangal tea garden Sylhet Bangladesh", "Sreemangal Tea Terraces, Sreemangal, Sylhet Division, Bangladesh"),
        ("Star Mosque Tara Masjid Dhaka", "Tara Masjid Mosque, Dhaka, Dhaka Division, Bangladesh"),
        ("Shat Gombuj Mosque Bagerhat exterior", "Shat Gombuj Mosque, Bagerhat, Khulna Division, Bangladesh"),
        ("Sonargaon Panam City Bangladesh", "Panam City Heritage, Sonargaon, Dhaka Division, Bangladesh"),
        ("Rangamati Kaptai Lake hills Bangladesh", "Kaptai Lake Hills, Rangamati, Chattogram Division, Bangladesh"),
    ],
    "BT": [
        ("Paro Taktsang Tiger's Nest Bhutan", "Paro Taktsang Monastery, Paro, Paro District, Bhutan"),
        ("Punakha Dzong Bhutan river", "Punakha Dzong, Punakha, Punakha District, Bhutan"),
        ("Trongsa Dzong Bhutan valley", "Trongsa Dzong, Trongsa, Trongsa District, Bhutan"),
        ("Jakar Dzong Bumthang Bhutan", "Jakar Dzong, Jakar, Bumthang District, Bhutan"),
        ("Buddha Dordenma Thimphu Bhutan", "Buddha Dordenma Sanctuary, Thimphu, Thimphu District, Bhutan"),
        ("Phobjikha Valley Bhutan landscape", "Phobjikha Valley, Gangtey, Wangdue Phodrang District, Bhutan"),
        ("Simtokha Dzong Thimphu Bhutan", "Simtokha Dzong, Thimphu, Thimphu District, Bhutan"),
    ],
    "IN": [
        ("Amber Fort Jaipur lake reflection", "Amber Fort Lake View, Jaipur, Rajasthan, India"),
        ("Hawa Mahal Jaipur facade exterior", "Hawa Mahal Palace, Jaipur, Rajasthan, India"),
        ("Qutub Minar Delhi sandstone", "Qutub Minar Complex, New Delhi, Delhi, India"),
        ("Humayun's Tomb Delhi garden", "Humayun's Tomb, New Delhi, Delhi, India"),
        ("Khajuraho Kandariya Mahadeva temple", "Kandariya Mahadeva Temple, Khajuraho, Madhya Pradesh, India"),
        ("Hampi Virupaksha Temple Karnataka", "Hampi Temple Complex, Hampi, Karnataka, India"),
        ("Mysore Palace exterior Karnataka", "Mysore Palace, Mysuru, Karnataka, India"),
        ("Konark Sun Temple Odisha", "Konark Sun Temple, Konark, Odisha, India"),
        ("Meenakshi Amman Temple Madurai", "Meenakshi Temple Towers, Madurai, Tamil Nadu, India"),
        ("City Palace Udaipur Lake Pichola", "City Palace Lakefront, Udaipur, Rajasthan, India"),
        ("Sanchi Stupa Madhya Pradesh", "Great Stupa of Sanchi, Sanchi, Madhya Pradesh, India"),
        ("Brihadeeswarar Temple Thanjavur", "Brihadeeswarar Temple, Thanjavur, Tamil Nadu, India"),
    ],
    "IR": [
        ("Naqsh-e Jahan Square Isfahan", "Naqsh-e Jahan Square, Isfahan, Isfahan Province, Iran"),
        ("Persepolis Apadana ruins Iran", "Persepolis Ancient Terrace, Marvdasht, Fars Province, Iran"),
        ("Nasir al-Mulk Mosque Shiraz exterior", "Nasir al-Mulk Mosque, Shiraz, Fars Province, Iran"),
        ("Si-o-se-pol bridge Isfahan evening", "Si-o-se-pol Bridge, Isfahan, Isfahan Province, Iran"),
        ("Azadi Tower Tehran exterior", "Azadi Tower, Tehran, Tehran Province, Iran"),
        ("Yazd windcatcher old city", "Yazd Historic Windcatchers, Yazd, Yazd Province, Iran"),
        ("Shah Mosque Isfahan exterior", "Shah Mosque Courtyard, Isfahan, Isfahan Province, Iran"),
        ("Pasargadae Tomb of Cyrus Iran", "Tomb of Cyrus, Pasargadae, Fars Province, Iran"),
        ("Khaju Bridge Isfahan sunset", "Khaju Bridge, Isfahan, Isfahan Province, Iran"),
        ("Eram Garden Shiraz pavilion", "Eram Garden Pavilion, Shiraz, Fars Province, Iran"),
    ],
    "MV": [
        ("Maldives atoll turquoise lagoon", "Baa Atoll Lagoon, Eydhafushi, Baa Atoll, Maldives"),
        ("Ari Atoll island reef Maldives", "Ari Atoll Reefs, Mahibadhoo, Alifu Dhaalu Atoll, Maldives"),
        ("Old Friday Mosque Male Maldives", "Old Friday Mosque, Malé, Kaafu Atoll, Maldives"),
        ("Islamic Centre Male Maldives", "Islamic Centre Mosque, Malé, Kaafu Atoll, Maldives"),
        ("Noonu Atoll Maldives sandbank", "Noonu Atoll Sandbank, Manadhoo, Noonu Atoll, Maldives"),
        ("Vaavu Atoll turquoise water Maldives", "Vaavu Atoll Lagoon, Felidhoo, Vaavu Atoll, Maldives"),
        ("Addu Atoll shoreline Maldives", "Addu Atoll Coastline, Hithadhoo, Addu City, Maldives"),
    ],
    "NP": [
        ("Swayambhunath Stupa Kathmandu Nepal", "Swayambhunath Stupa, Kathmandu, Bagmati Province, Nepal"),
        ("Patan Durbar Square Lalitpur Nepal", "Patan Durbar Square, Lalitpur, Bagmati Province, Nepal"),
        ("Bhaktapur Durbar Square Nepal", "Bhaktapur Durbar Square, Bhaktapur, Bagmati Province, Nepal"),
        ("Phewa Lake Pokhara Machapuchare", "Phewa Lake and Machapuchare, Pokhara, Gandaki Province, Nepal"),
        ("Mount Everest Sagarmatha Nepal", "Sagarmatha Mountain Range, Namche, Koshi Province, Nepal"),
        ("Pashupatinath Temple Kathmandu exterior", "Pashupatinath Temple, Kathmandu, Bagmati Province, Nepal"),
        ("Janaki Mandir Janakpur Nepal", "Janaki Mandir Palace, Janakpur, Madhesh Province, Nepal"),
    ],
    "PK": [
        ("Wazir Khan Mosque Lahore exterior", "Wazir Khan Mosque, Lahore, Punjab, Pakistan"),
        ("Lahore Fort Alamgiri Gate", "Lahore Fort, Lahore, Punjab, Pakistan"),
        ("Shalimar Gardens Lahore Pakistan", "Shalimar Gardens, Lahore, Punjab, Pakistan"),
        ("Rohtas Fort Jhelum Pakistan", "Rohtas Fort, Jhelum, Punjab, Pakistan"),
        ("Attabad Lake Hunza Gilgit-Baltistan", "Attabad Lake, Gojal, Gilgit-Baltistan, Pakistan"),
        ("Baltit Fort Karimabad Hunza", "Baltit Fort, Karimabad, Gilgit-Baltistan, Pakistan"),
        ("Mohenjo-daro ruins Sindh Pakistan", "Mohenjo-daro Ruins, Larkana, Sindh, Pakistan"),
        ("Nanga Parbat Fairy Meadows Pakistan", "Fairy Meadows and Nanga Parbat, Diamer, Gilgit-Baltistan, Pakistan"),
    ],
    "LK": [
        ("Temple of the Tooth Kandy Sri Lanka", "Temple of the Tooth, Kandy, Central Province, Sri Lanka"),
        ("Galle Fort lighthouse Sri Lanka", "Galle Dutch Fort, Galle, Southern Province, Sri Lanka"),
        ("Dambulla Golden Temple exterior", "Dambulla Rock Temple, Dambulla, Central Province, Sri Lanka"),
        ("Ruwanwelisaya Stupa Anuradhapura", "Ruwanwelisaya Stupa, Anuradhapura, North Central Province, Sri Lanka"),
        ("Nuwara Eliya tea plantations Sri Lanka", "Nuwara Eliya Tea Hills, Nuwara Eliya, Central Province, Sri Lanka"),
        ("Horton Plains World's End Sri Lanka", "Horton Plains Escarpment, Nuwara Eliya, Central Province, Sri Lanka"),
        ("Yapahuwa rock fortress Sri Lanka", "Yapahuwa Rock Fortress, Maho, North Western Province, Sri Lanka"),
    ],
    "CN": [
        ("Temple of Heaven Hall of Prayer Beijing", "Temple of Heaven, Beijing, Beijing Municipality, China"),
        ("Summer Palace Kunming Lake Beijing", "Summer Palace, Beijing, Beijing Municipality, China"),
        ("Li River Guilin karst mountains", "Li River Karst Peaks, Guilin, Guangxi, China"),
        ("West Lake Hangzhou pavilion China", "West Lake Pavilion, Hangzhou, Zhejiang Province, China"),
        ("Potala Palace Lhasa Tibet", "Potala Palace, Lhasa, Tibet Autonomous Region, China"),
        ("Zhangjiajie sandstone pillars China", "Zhangjiajie Sandstone Peaks, Zhangjiajie, Hunan Province, China"),
        ("Jiuzhaigou turquoise lake Sichuan", "Jiuzhaigou Alpine Lake, Jiuzhaigou, Sichuan Province, China"),
        ("Yellow Mountain Huangshan China", "Huangshan Granite Peaks, Huangshan, Anhui Province, China"),
    ],
    "JP": [
        ("Kinkaku-ji Golden Pavilion Kyoto", "Kinkaku-ji Golden Pavilion, Kyoto, Kyoto Prefecture, Japan"),
        ("Himeji Castle Hyogo Japan", "Himeji Castle, Himeji, Hyogo Prefecture, Japan"),
        ("Mount Fuji Lake Kawaguchiko", "Mount Fuji and Lake Kawaguchiko, Fujikawaguchiko, Yamanashi Prefecture, Japan"),
        ("Itsukushima Shrine torii Miyajima", "Itsukushima Shrine Torii, Hatsukaichi, Hiroshima Prefecture, Japan"),
        ("Fushimi Inari Shrine Kyoto", "Fushimi Inari Shrine, Kyoto, Kyoto Prefecture, Japan"),
        ("Todai-ji Temple Nara Japan", "Todai-ji Temple, Nara, Nara Prefecture, Japan"),
        ("Shirakawa-go village Gifu Japan", "Shirakawa-go Historic Village, Shirakawa, Gifu Prefecture, Japan"),
        ("Matsumoto Castle Nagano Japan", "Matsumoto Castle, Matsumoto, Nagano Prefecture, Japan"),
    ],
    "KP": [
        ("Mount Paektu Heaven Lake", "Heaven Lake at Mount Paektu, Samjiyon, Ryanggang Province, North Korea"),
        ("Mount Kumgang Diamond Mountains", "Mount Kumgang Peaks, Kosong, Kangwon Province, North Korea"),
        ("Ryongwang Pavilion Pyongyang", "Ryongwang Pavilion, Pyongyang, Pyongyang Municipality, North Korea"),
        ("Ulmil Pavilion Pyongyang", "Ulmil Pavilion, Pyongyang, Pyongyang Municipality, North Korea"),
        ("Taedong Gate Pyongyang", "Taedong Gate, Pyongyang, Pyongyang Municipality, North Korea"),
        ("Pohyon Temple Mount Myohyang", "Pohyon Temple, Hyangsan, North Pyongan Province, North Korea"),
        ("Mount Myohyang valley landscape", "Mount Myohyang Valley, Hyangsan, North Pyongan Province, North Korea"),
        ("Nam Gate Kaesong", "Kaesong South Gate, Kaesong, North Hwanghae Province, North Korea"),
        ("Chongam Fortress Pyongyang river", "Taedong River Embankment, Pyongyang, Pyongyang Municipality, North Korea"),
    ],
    "KR": [
        ("Gyeongbokgung Palace Geunjeongjeon Seoul", "Gyeongbokgung Palace, Seoul, Seoul Metropolitan City, South Korea"),
        ("Changdeokgung Palace Seoul", "Changdeokgung Palace, Seoul, Seoul Metropolitan City, South Korea"),
        ("Hwaseong Fortress Suwon", "Hwaseong Fortress, Suwon, Gyeonggi Province, South Korea"),
        ("Seoraksan National Park mountains", "Seoraksan Granite Peaks, Sokcho, Gangwon Province, South Korea"),
        ("Seongsan Ilchulbong Jeju Island", "Seongsan Ilchulbong Crater, Seogwipo, Jeju Province, South Korea"),
        ("Anapji Donggung Wolji Gyeongju", "Donggung and Wolji Pond, Gyeongju, North Gyeongsang Province, South Korea"),
        ("Boseong green tea fields Korea", "Boseong Tea Terraces, Boseong, South Jeolla Province, South Korea"),
    ],
    "MN": [
        ("Gobi Desert Khongoryn Els dunes", "Khongoryn Els Dunes, Sevrei, Umnugovi Province, Mongolia"),
        ("Altai Tavan Bogd mountains Mongolia", "Altai Tavan Bogd Peaks, Tsengel, Bayan-Ulgii Province, Mongolia"),
        ("Terelj National Park Mongolia", "Gorkhi-Terelj Valley, Nalaikh, Ulaanbaatar, Mongolia"),
        ("Amarbayasgalant Monastery Mongolia", "Amarbayasgalant Monastery, Baruunburen, Selenge Province, Mongolia"),
        ("Tsagaan Suvarga cliffs Mongolia", "Tsagaan Suvarga Escarpment, Ulziit, Dundgovi Province, Mongolia"),
        ("Khorgo Volcano Terkhiin Tsagaan Lake", "Terkhiin Tsagaan Lake, Tariat, Arkhangai Province, Mongolia"),
        ("Orkhon Waterfall Mongolia", "Orkhon Valley Waterfall, Bat-Ulzii, Uvurkhangai Province, Mongolia"),
    ],
    "BN": [
        ("Sultan Omar Ali Saifuddien Mosque Brunei", "Omar Ali Saifuddien Mosque, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
        ("Jame Asr Hassanil Bolkiah Mosque Brunei", "Jame Asr Hassanil Bolkiah Mosque, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
        ("Ulu Temburong National Park canopy", "Ulu Temburong Rainforest, Bangar, Temburong District, Brunei"),
        ("Seri Wawasan Bridge Brunei", "Raja Isteri Pengiran Anak Hajah Saleha Bridge, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
        ("Tasek Lama Waterfall Brunei", "Tasek Lama Park, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
        ("Brunei River sunset skyline", "Brunei River Lagoon, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
        ("SOAS Mosque lagoon reflection Brunei", "Royal Mosque Lagoon, Bandar Seri Begawan, Brunei-Muara District, Brunei"),
    ],
    "KH": [
        ("Bayon Temple Angkor Thom Cambodia", "Bayon Temple, Siem Reap, Siem Reap Province, Cambodia"),
        ("Ta Prohm temple ruins Cambodia", "Ta Prohm Sanctuary, Siem Reap, Siem Reap Province, Cambodia"),
        ("Banteay Srei temple Cambodia", "Banteay Srei Temple, Siem Reap, Siem Reap Province, Cambodia"),
        ("Royal Palace Phnom Penh Cambodia", "Royal Palace of Cambodia, Phnom Penh, Phnom Penh Municipality, Cambodia"),
        ("Preah Vihear Temple cliff Cambodia", "Preah Vihear Temple, Choam Khsant, Preah Vihear Province, Cambodia"),
        ("Koh Ker pyramid temple Cambodia", "Koh Ker Temple Pyramid, Srayang, Preah Vihear Province, Cambodia"),
        ("Kampot river mountains Cambodia", "Kampot River Highlands, Kampot, Kampot Province, Cambodia"),
    ],
    "ID": [
        ("Raja Ampat islands Papua Indonesia", "Raja Ampat Archipelago, Waisai, Southwest Papua, Indonesia"),
        ("Mount Bromo Tengger caldera Java", "Mount Bromo Caldera, Probolinggo, East Java, Indonesia"),
        ("Ulun Danu Beratan Temple Bali", "Ulun Danu Beratan Temple, Bedugul, Bali, Indonesia"),
        ("Tegalalang rice terraces Bali", "Tegalalang Rice Terraces, Ubud, Bali, Indonesia"),
        ("Padar Island Komodo Indonesia", "Padar Island Bay, Labuan Bajo, East Nusa Tenggara, Indonesia"),
        ("Kelimutu crater lakes Flores", "Kelimutu Crater Lakes, Ende, East Nusa Tenggara, Indonesia"),
        ("Tirta Gangga water palace Bali", "Tirta Gangga Water Palace, Karangasem, Bali, Indonesia"),
        ("Maimun Palace Medan Sumatra", "Maimun Palace, Medan, North Sumatra, Indonesia"),
    ],
    "LA": [
        ("Pha That Luang Vientiane Laos", "Pha That Luang Stupa, Vientiane, Vientiane Prefecture, Laos"),
        ("Patuxai monument Vientiane Laos", "Patuxai Victory Monument, Vientiane, Vientiane Prefecture, Laos"),
        ("Kuang Si Falls Luang Prabang", "Kuang Si Turquoise Falls, Luang Prabang, Luang Prabang Province, Laos"),
        ("Vat Phou Champasak ruins Laos", "Vat Phou Sanctuary, Champasak, Champasak Province, Laos"),
        ("Nam Song River Vang Vieng karsts", "Vang Vieng Karst Mountains, Vang Vieng, Vientiane Province, Laos"),
        ("Si Phan Don Mekong waterfall Laos", "Khone Phapheng Falls, Khong, Champasak Province, Laos"),
        ("Haw Phra Kaew Vientiane Laos", "Haw Phra Kaew Temple, Vientiane, Vientiane Prefecture, Laos"),
    ],
    "MY": [
        ("Petronas Twin Towers Kuala Lumpur", "Petronas Twin Towers, Kuala Lumpur, Federal Territory, Malaysia"),
        ("Batu Caves Selangor Malaysia", "Batu Caves Sanctuary, Gombak, Selangor, Malaysia"),
        ("Kek Lok Si Temple Penang Malaysia", "Kek Lok Si Temple, George Town, Penang, Malaysia"),
        ("Gunung Mulu limestone pinnacles Sarawak", "Gunung Mulu Pinnacles, Marudi, Sarawak, Malaysia"),
        ("Cameron Highlands tea plantation Malaysia", "Cameron Highlands Tea Terraces, Tanah Rata, Pahang, Malaysia"),
        ("Putra Mosque Putrajaya Malaysia", "Putra Mosque, Putrajaya, Federal Territory, Malaysia"),
        ("Malacca Stadthuys historic square", "Dutch Square Heritage, Melaka, Malacca, Malaysia"),
    ],
    "MM": [
        ("Shwedagon Pagoda Yangon Myanmar", "Shwedagon Pagoda, Yangon, Yangon Region, Myanmar"),
        ("Inle Lake Shan State Myanmar", "Inle Lake Highlands, Nyaungshwe, Shan State, Myanmar"),
        ("Golden Rock Kyaiktiyo Myanmar", "Kyaiktiyo Pagoda, Kyaikto, Mon State, Myanmar"),
        ("U Bein Bridge Mandalay Myanmar", "U Bein Teak Bridge, Amarapura, Mandalay Region, Myanmar"),
        ("Ananda Temple Bagan Myanmar", "Ananda Temple, Bagan, Mandalay Region, Myanmar"),
        ("Kuthodaw Pagoda Mandalay Myanmar", "Kuthodaw Pagoda, Mandalay, Mandalay Region, Myanmar"),
        ("Mrauk U ancient temples Myanmar", "Mrauk U Temples, Mrauk U, Rakhine State, Myanmar"),
    ],
    "PH": [
        ("Chocolate Hills Bohol Philippines", "Chocolate Hills, Carmen, Bohol, Philippines"),
        ("El Nido Palawan limestone lagoons", "El Nido Lagoons, El Nido, Palawan, Philippines"),
        ("Mayon Volcano Albay Philippines", "Mayon Volcano, Legazpi, Albay, Philippines"),
        ("San Agustin Church Manila", "San Agustin Church, Manila, Metro Manila, Philippines"),
        ("Vigan Calle Crisologo heritage", "Historic Town of Vigan, Vigan, Ilocos Sur, Philippines"),
        ("Paoay Church Ilocos Norte", "San Agustin Church of Paoay, Paoay, Ilocos Norte, Philippines"),
        ("Taal Volcano lake Batangas", "Taal Volcano Lake, Tagaytay, Batangas, Philippines"),
        ("Miagao Church Iloilo Philippines", "Miagao Fortress Church, Miagao, Iloilo, Philippines"),
        ("Fort Santiago Intramuros Manila", "Fort Santiago Gate, Manila, Metro Manila, Philippines"),
    ],
    "SG": [
        ("Marina Bay Sands skyline Singapore", "Marina Bay Waterfront, Marina Bay, Central Region, Singapore"),
        ("Singapore Botanic Gardens Swan Lake", "Singapore Botanic Gardens, Tanglin, Central Region, Singapore"),
        ("Sultan Mosque Kampong Glam Singapore", "Sultan Mosque, Kampong Glam, Central Region, Singapore"),
        ("Cloud Forest Gardens by the Bay", "Gardens by the Bay Conservatory, Marina Bay, Central Region, Singapore"),
        ("Buddha Tooth Relic Temple Singapore", "Buddha Tooth Relic Temple, Chinatown, Central Region, Singapore"),
        ("Helix Bridge Marina Bay Singapore", "Helix Bridge, Marina Bay, Central Region, Singapore"),
        ("Thian Hock Keng Temple Singapore", "Thian Hock Keng Temple, Chinatown, Central Region, Singapore"),
        ("Merlion Park Marina Bay Singapore", "Merlion Waterfront, Marina Bay, Central Region, Singapore"),
        ("Henderson Waves Bridge Singapore", "Henderson Waves Walkway, Bukit Merah, Central Region, Singapore"),
    ],
    "TH": [
        ("Wat Arun Bangkok river", "Wat Arun Temple of Dawn, Bangkok, Bangkok Metropolitan Region, Thailand"),
        ("Sukhothai Historical Park Buddha", "Sukhothai Historical Park, Sukhothai, Sukhothai Province, Thailand"),
        ("Wat Rong Khun Chiang Rai", "Wat Rong Khun Temple, Chiang Rai, Chiang Rai Province, Thailand"),
        ("Railay Beach Krabi limestone cliffs", "Railay Bay Cliffs, Krabi, Krabi Province, Thailand"),
        ("Wat Phra That Doi Suthep Chiang Mai", "Doi Suthep Temple, Chiang Mai, Chiang Mai Province, Thailand"),
        ("Ayutthaya Wat Mahathat ruins", "Wat Mahathat Ruins, Ayutthaya, Phra Nakhon Si Ayutthaya Province, Thailand"),
        ("Erawan Falls Kanchanaburi Thailand", "Erawan Waterfall, Si Sawat, Kanchanaburi Province, Thailand"),
    ],
    "TL": [
        ("Cristo Rei Dili Timor-Leste", "Cristo Rei Cape, Dili, Dili Municipality, Timor-Leste"),
        ("Atauro Island reef coast Timor-Leste", "Atauro Island Coast, Atauro, Dili Municipality, Timor-Leste"),
        ("Mount Ramelau sunrise Timor-Leste", "Mount Ramelau Ridge, Hato-Builico, Ainaro Municipality, Timor-Leste"),
        ("Jaco Island beach Timor-Leste", "Jaco Island Shoreline, Tutuala, Lautem Municipality, Timor-Leste"),
        ("Lospalos Uma Lulik house Timor-Leste", "Traditional Uma Lulik House, Lospalos, Lautem Municipality, Timor-Leste"),
        ("Baucau coast Timor-Leste", "Baucau Coastal Cliffs, Baucau, Baucau Municipality, Timor-Leste"),
        ("Com Beach Lautem Timor-Leste", "Com Beach Bay, Lautem, Lautem Municipality, Timor-Leste"),
    ],
    "VN": [
        ("Hoi An Ancient Town river lanterns", "Hoi An Heritage Quarter, Hoi An, Quang Nam Province, Vietnam"),
        ("Hue Imperial City Meridian Gate", "Imperial City of Hue, Hue, Thua Thien Hue Province, Vietnam"),
        ("Trang An Ninh Binh limestone river", "Trang An Scenic Landscape, Hoa Lu, Ninh Binh Province, Vietnam"),
        ("My Son Sanctuary Cham ruins", "My Son Sanctuary, Duy Xuyen, Quang Nam Province, Vietnam"),
        ("Mu Cang Chai rice terraces Vietnam", "Mu Cang Chai Terraces, Mu Cang Chai, Yen Bai Province, Vietnam"),
        ("Ban Gioc Waterfall Cao Bang Vietnam", "Ban Gioc Waterfall, Trung Khanh, Cao Bang Province, Vietnam"),
        ("Phong Nha Ke Bang mountains Vietnam", "Phong Nha Karst Valley, Bo Trach, Quang Binh Province, Vietnam"),
    ],
    "KZ": [
        ("Mausoleum of Khoja Ahmed Yasawi Turkistan", "Mausoleum of Khoja Ahmed Yasawi, Turkistan, Turkistan Region, Kazakhstan"),
        ("Kaindy Lake sunken forest Kazakhstan", "Kaindy Alpine Lake, Saty, Almaty Region, Kazakhstan"),
        ("Kolsai Lakes Tian Shan Kazakhstan", "Kolsai Lakes, Saty, Almaty Region, Kazakhstan"),
        ("Bayterek Tower Astana Kazakhstan", "Bayterek Monument, Astana, Astana City, Kazakhstan"),
        ("Khan Shatyr Astana Kazakhstan", "Khan Shatyr Pavilion, Astana, Astana City, Kazakhstan"),
        ("Altyn-Emel Singing Dune Kazakhstan", "Altyn-Emel Dunes, Basshi, Jetisu Region, Kazakhstan"),
        ("Big Almaty Lake mountains Kazakhstan", "Big Almaty Lake, Almaty, Almaty Region, Kazakhstan"),
    ],
    "KG": [
        ("Issyk-Kul Lake mountains Kyrgyzstan", "Lake Issyk-Kul Shore, Cholpon-Ata, Issyk-Kul Region, Kyrgyzstan"),
        ("Song-Kul Lake Naryn Kyrgyzstan", "Song-Kul Alpine Lake, Kochkor, Naryn Region, Kyrgyzstan"),
        ("Ala Archa National Park Kyrgyzstan", "Ala Archa Gorge, Bishkek, Chuy Region, Kyrgyzstan"),
        ("Jeti-Oguz red rocks Kyrgyzstan", "Jeti-Oguz Red Cliffs, Karakol, Issyk-Kul Region, Kyrgyzstan"),
        ("Skazka Fairytale Canyon Kyrgyzstan", "Skazka Canyon, Tosor, Issyk-Kul Region, Kyrgyzstan"),
        ("Sary-Chelek Lake Kyrgyzstan", "Sary-Chelek Reserve, Arkit, Jalal-Abad Region, Kyrgyzstan"),
        ("Karakol Dungan Mosque Kyrgyzstan", "Karakol Wooden Mosque, Karakol, Issyk-Kul Region, Kyrgyzstan"),
    ],
    "TJ": [
        ("Fann Mountains Alaudin Lakes Tajikistan", "Fann Mountains Lakes, Ayni, Sughd Region, Tajikistan"),
        ("Hissar Fortress Tajikistan", "Hisor Fortress Gate, Hisor, Districts of Republican Subordination, Tajikistan"),
        ("Pamir Mountains Wakhan Corridor Tajikistan", "Pamir Highland Valley, Ishkashim, Gorno-Badakhshan, Tajikistan"),
        ("Karakul Lake Pamir Tajikistan", "Karakul Alpine Lake, Murghab, Gorno-Badakhshan, Tajikistan"),
        ("Sarazm archaeological site Tajikistan", "Sarazm Ancient Ruins, Panjakent, Sughd Region, Tajikistan"),
        ("Ismoil Somoni Monument Dushanbe", "Ismoil Somoni Monument, Dushanbe, Dushanbe Region, Tajikistan"),
        ("Dushanbe Flagpole Park Rudaki", "Rudaki Park, Dushanbe, Dushanbe Region, Tajikistan"),
    ],
    "TM": [
        ("Darvaza gas crater Turkmenistan", "Darvaza Desert Crater, Derweze, Ahal Region, Turkmenistan"),
        ("Merv ancient ruins Kyz Kala", "Great Kyz Kala at Merv, Bayramaly, Mary Region, Turkmenistan"),
        ("Sultan Sanjar Mausoleum Merv", "Mausoleum of Sultan Sanjar, Bayramaly, Mary Region, Turkmenistan"),
        ("Yangykala Canyon Turkmenistan", "Yangykala Canyon, Turkmenbashi, Balkan Region, Turkmenistan"),
        ("Konye-Urgench Kutlug Timur Minaret", "Kutlug Timur Minaret, Konye-Urgench, Dashoguz Region, Turkmenistan"),
        ("Nisa Parthian fortress Turkmenistan", "Old Nisa Fortress, Bagir, Ahal Region, Turkmenistan"),
        ("Ertugrul Gazi Mosque Ashgabat", "Ertugrul Gazi Mosque, Ashgabat, Ashgabat City, Turkmenistan"),
        ("Turkmenbashi Ruhy Mosque Gypjak", "Gypjak Marble Mosque, Gypjak, Ashgabat City, Turkmenistan"),
        ("Ashgabat Independence Monument", "Independence Monument Park, Ashgabat, Ashgabat City, Turkmenistan"),
        ("Wedding Palace Ashgabat exterior", "Bagt Kosgi Palace, Ashgabat, Ashgabat City, Turkmenistan"),
        ("Kow Ata mountains Kopet Dag", "Kopet Dag Mountain Range, Baherden, Ahal Region, Turkmenistan"),
    ],
    "UZ": [
        ("Itchan Kala Khiva Uzbekistan", "Itchan Kala Walled City, Khiva, Khorezm Region, Uzbekistan"),
        ("Kalyan Minaret Bukhara Uzbekistan", "Poi-Kalyan Complex, Bukhara, Bukhara Region, Uzbekistan"),
        ("Ark of Bukhara fortress Uzbekistan", "Ark Citadel, Bukhara, Bukhara Region, Uzbekistan"),
        ("Shah-i-Zinda Samarkand Uzbekistan", "Shah-i-Zinda Necropolis, Samarkand, Samarkand Region, Uzbekistan"),
        ("Chor Minor Bukhara Uzbekistan", "Chor Minor Gatehouse, Bukhara, Bukhara Region, Uzbekistan"),
        ("Bibi-Khanym Mosque Samarkand", "Bibi-Khanym Mosque, Samarkand, Samarkand Region, Uzbekistan"),
        ("Kalta Minor Minaret Khiva", "Kalta Minor Minaret, Khiva, Khorezm Region, Uzbekistan"),
    ],
    "AM": [
        ("Khor Virap Monastery Mount Ararat", "Khor Virap Monastery, Lusarat, Ararat Province, Armenia"),
        ("Garni Temple Armenia", "Temple of Garni, Garni, Kotayk Province, Armenia"),
        ("Geghard Monastery Armenia", "Geghard Monastery, Goght, Kotayk Province, Armenia"),
        ("Tatev Monastery Syunik Armenia", "Tatev Monastery, Tatev, Syunik Province, Armenia"),
        ("Noravank Monastery canyon Armenia", "Noravank Monastery, Areni, Vayots Dzor Province, Armenia"),
        ("Sanahin Monastery Lori Armenia", "Sanahin Monastery, Alaverdi, Lori Province, Armenia"),
        ("Haghpat Monastery Armenia", "Haghpat Monastery, Haghpat, Lori Province, Armenia"),
        ("Zvartnots Cathedral ruins Armenia", "Zvartnots Cathedral Ruins, Vagharshapat, Armavir Province, Armenia"),
        ("Cascade Complex Yerevan Armenia", "Yerevan Cascade Terraces, Yerevan, Yerevan City, Armenia"),
    ],
    "AZ": [
        ("Heydar Aliyev Center Baku exterior", "Heydar Aliyev Center, Baku, Baku City, Azerbaijan"),
        ("Maiden Tower Baku Old City", "Maiden Tower, Baku, Baku City, Azerbaijan"),
        ("Flame Towers Baku skyline", "Flame Towers, Baku, Baku City, Azerbaijan"),
        ("Palace of Shaki Khans Azerbaijan", "Palace of Shaki Khans, Shaki, Shaki District, Azerbaijan"),
        ("Khinalug mountain village Azerbaijan", "Khinalug Highland Village, Quba, Quba District, Azerbaijan"),
        ("Bibi-Heybat Mosque Baku exterior", "Bibi-Heybat Mosque, Baku, Baku City, Azerbaijan"),
        ("Gobustan mud volcanoes Azerbaijan", "Gobustan Desert Hills, Gobustan, Gobustan District, Azerbaijan"),
    ],
    "BH": [
        ("Qal'at al-Bahrain Fort UNESCO", "Qal'at al-Bahrain Fort, Manama, Capital Governorate, Bahrain"),
        ("Bahrain World Trade Center Manama", "Bahrain Harbor Skyline, Manama, Capital Governorate, Bahrain"),
        ("Al Khamis Mosque Bahrain", "Al Khamis Mosque, Manama, Capital Governorate, Bahrain"),
        ("Bab Al Bahrain Manama", "Bab Al Bahrain Gate, Manama, Capital Governorate, Bahrain"),
        ("Manama skyline corniche night", "Manama Corniche Skyline, Manama, Capital Governorate, Bahrain"),
        ("Bahrain Bay waterfront architecture", "Bahrain Bay Waterfront, Manama, Capital Governorate, Bahrain"),
        ("Sakhir desert landscape Bahrain", "Sakhir Desert Plains, Sakhir, Southern Governorate, Bahrain"),
    ],
    "CY": [
        ("Paphos Archaeological Park Cyprus", "Paphos Coastal Ruins, Paphos, Paphos District, Cyprus"),
        ("Kolossi Castle Limassol Cyprus", "Kolossi Castle, Limassol, Limassol District, Cyprus"),
        ("Larnaca Salt Lake Cyprus", "Larnaca Salt Lake, Larnaca, Larnaca District, Cyprus"),
        ("Cape Greco sea cliffs Cyprus", "Cape Greco Sea Cliffs, Ayia Napa, Famagusta District, Cyprus"),
        ("Aphrodite's Rock Petra tou Romiou", "Petra tou Romiou Coast, Kouklia, Paphos District, Cyprus"),
        ("Troodos Mountains Kykkos Cyprus", "Troodos Pine Mountains, Platres, Limassol District, Cyprus"),
        ("Bellapais Abbey Kyrenia Cyprus", "Bellapais Abbey, Kyrenia, Kyrenia District, Cyprus"),
    ],
    "GE": [
        ("Gergeti Trinity Church Kazbegi Georgia", "Gergeti Trinity Church, Stepantsminda, Mtskheta-Mtianeti, Georgia"),
        ("Svetitskhoveli Cathedral Mtskheta", "Svetitskhoveli Cathedral, Mtskheta, Mtskheta-Mtianeti, Georgia"),
        ("Ushguli Svaneti towers Georgia", "Ushguli Svan Towers, Mestia, Samegrelo-Zemo Svaneti, Georgia"),
        ("Narikala Fortress Tbilisi Georgia", "Narikala Fortress, Tbilisi, Tbilisi City, Georgia"),
        ("Vardzia cave monastery Georgia", "Vardzia Cliff Monastery, Aspindza, Samtskhe-Javakheti, Georgia"),
        ("Ananuri Fortress Georgia lake", "Ananuri Fortress, Dusheti, Mtskheta-Mtianeti, Georgia"),
        ("Uplistsikhe rock town Georgia", "Uplistsikhe Cave Town, Gori, Shida Kartli, Georgia"),
        ("Jvari Monastery Mtskheta Georgia", "Jvari Monastery, Mtskheta, Mtskheta-Mtianeti, Georgia"),
    ],
    "IQ": [
        ("Great Ziggurat of Ur Iraq", "Great Ziggurat of Ur, Nasiriyah, Dhi Qar Governorate, Iraq"),
        ("Erbil Citadel Kurdistan Iraq", "Erbil Citadel, Erbil, Erbil Governorate, Iraq"),
        ("Spiral Minaret Samarra Malwiya", "Malwiya Spiral Minaret, Samarra, Saladin Governorate, Iraq"),
        ("Taq Kasra Ctesiphon arch Iraq", "Taq Kasra Arch, Al-Mada'in, Baghdad Governorate, Iraq"),
        ("Mesopotamian Marshes Iraq", "Ahwar Southern Marshes, Chibayish, Dhi Qar Governorate, Iraq"),
        ("Babylon Ishtar ruins Iraq", "Ancient Babylon Ruins, Hillah, Babil Governorate, Iraq"),
        ("Imam Ali Shrine Najaf exterior", "Imam Ali Shrine Courtyard, Najaf, Najaf Governorate, Iraq"),
        ("Al-Mutanabbi Tigris River Baghdad", "Tigris Riverfront, Baghdad, Baghdad Governorate, Iraq"),
        ("Rawanduz Gorge Kurdistan Iraq", "Rawanduz Canyon, Rawanduz, Erbil Governorate, Iraq"),
    ],
    "IL": [
        ("Masada fortress Dead Sea Israel", "Masada Plateau Fortress, Arad, Southern District, Israel"),
        ("Bahai Gardens Haifa Israel", "Baha'i Terraced Gardens, Haifa, Haifa District, Israel"),
        ("Dead Sea salt shoreline Israel", "Dead Sea Salt Coast, Ein Bokek, Southern District, Israel"),
        ("Caesarea aqueduct Mediterranean Israel", "Caesarea Roman Aqueduct, Caesarea, Haifa District, Israel"),
        ("Timna Park sandstone pillars Israel", "Timna Valley Pillars, Eilat, Southern District, Israel"),
        ("Ramon Crater Makhtesh Ramon Israel", "Makhtesh Ramon Crater, Mitzpe Ramon, Southern District, Israel"),
        ("Old City Acre sea wall Israel", "Acre Sea Fortifications, Acre, Northern District, Israel"),
        ("Rosh Hanikra sea grottoes Israel", "Rosh Hanikra Chalk Cliffs, Nahariya, Northern District, Israel"),
    ],
    "JO": [
        ("Wadi Rum desert sunset Jordan", "Wadi Rum Sandstone Desert, Aqaba, Aqaba Governorate, Jordan"),
        ("Jerash Roman ruins Oval Plaza Jordan", "Jerash Oval Plaza, Jerash, Jerash Governorate, Jordan"),
        ("Ajloun Castle Jordan hills", "Ajloun Castle, Ajloun, Ajloun Governorate, Jordan"),
        ("Amman Citadel Temple of Hercules", "Amman Citadel Ruins, Amman, Amman Governorate, Jordan"),
        ("Dead Sea shore Jordan rocks", "Dead Sea Eastern Shore, Sweimeh, Balqa Governorate, Jordan"),
        ("Dana Biosphere Reserve Jordan", "Dana Valley Reserve, Tafilah, Tafilah Governorate, Jordan"),
        ("Qasr Amra desert castle Jordan", "Qasr Al-Kharana Castle, Azraq, Zarqa Governorate, Jordan"),
    ],
    "KW": [
        ("Kuwait Towers waterfront Kuwait City", "Kuwait Towers, Kuwait City, Al Asimah Governorate, Kuwait"),
        ("Liberation Tower Kuwait City", "Liberation Tower, Kuwait City, Al Asimah Governorate, Kuwait"),
        ("Failaka Island ruins Kuwait", "Failaka Island Heritage, Failaka, Al Asimah Governorate, Kuwait"),
        ("Red Fort Jahra Kuwait", "Al Jahra Red Fort, Al Jahra, Al Jahra Governorate, Kuwait"),
        ("Green Island Kuwait Bay", "Kuwait Bay Corniche, Kuwait City, Al Asimah Governorate, Kuwait"),
        ("Sheikh Jaber Causeway Kuwait", "Sheikh Jaber Causeway, Kuwait City, Al Asimah Governorate, Kuwait"),
        ("Sadu House traditional Kuwait", "Kuwait Cultural Waterfront, Kuwait City, Al Asimah Governorate, Kuwait"),
    ],
    "LB": [
        ("Raouche Pigeon Rocks Beirut Lebanon", "Raouche Sea Rocks, Beirut, Beirut Governorate, Lebanon"),
        ("Byblos Castle harbour Lebanon", "Byblos Citadel, Byblos, Keserwan-Jbeil Governorate, Lebanon"),
        ("Kadisha Valley Lebanon mountains", "Qadisha Valley, Bsharri, North Governorate, Lebanon"),
        ("Beiteddine Palace Lebanon", "Beiteddine Palace, Chouf, Mount Lebanon Governorate, Lebanon"),
        ("Cedars of God Bsharri Lebanon", "Cedars of God Forest, Bsharri, North Governorate, Lebanon"),
        ("Tyre Roman hippodrome Lebanon", "Al-Bass Archaeological Site, Tyre, South Governorate, Lebanon"),
        ("Anjar Umayyad ruins Lebanon", "Anjar Ancient Ruins, Anjar, Beqaa Governorate, Lebanon"),
        ("Sidon Sea Castle Lebanon", "Sidon Sea Castle, Sidon, South Governorate, Lebanon"),
    ],
    "OM": [
        ("Sultan Qaboos Grand Mosque Muscat", "Sultan Qaboos Grand Mosque, Muscat, Muscat Governorate, Oman"),
        ("Bahla Fort Oman UNESCO", "Bahla Fort, Bahla, Ad Dakhiliyah Governorate, Oman"),
        ("Wadi Shab canyon Oman", "Wadi Shab Oasis, Sur, Ash Sharqiyah South Governorate, Oman"),
        ("Wahiba Sands desert dunes Oman", "Sharqiya Desert Dunes, Bidiyah, Ash Sharqiyah North Governorate, Oman"),
        ("Jabreen Castle Oman", "Jabreen Castle, Bahla, Ad Dakhiliyah Governorate, Oman"),
        ("Mutrah Corniche Muscat Oman", "Mutrah Harborfront, Muscat, Muscat Governorate, Oman"),
        ("Salalah Dhofar coast Oman", "Dhofar Coastline, Salalah, Dhofar Governorate, Oman"),
        ("Bimmah Sinkhole Oman", "Bimmah Sinkhole Lagoon, Qurayyat, Muscat Governorate, Oman"),
        ("Al Alam Palace Muscat Oman", "Al Alam Palace, Muscat, Muscat Governorate, Oman"),
    ],
    "PS": [
        ("Mar Saba Monastery Judean Desert", "Mar Saba Monastery, Bethlehem, Bethlehem Governorate, Palestine"),
        ("Hisham's Palace Jericho Palestine", "Hisham's Palace Ruins, Jericho, Jericho Governorate, Palestine"),
        ("Mount of Temptation Jericho", "Mount of Temptation, Jericho, Jericho Governorate, Palestine"),
        ("Sebastia ancient ruins Nablus", "Sebastia Archaeological Site, Nablus, Nablus Governorate, Palestine"),
        ("Olive groves West Bank hills", "Terraced Olive Hills, Ramallah, Ramallah Governorate, Palestine"),
        ("Ibrahimi Mosque Hebron exterior", "Old City of Hebron, Hebron, Hebron Governorate, Palestine"),
        ("Wadi Qelt desert gorge Palestine", "Wadi Qelt Canyon, Jericho, Jericho Governorate, Palestine"),
    ],
    "QA": [
        ("Museum of Islamic Art Doha exterior", "Museum of Islamic Art, Doha, Doha Municipality, Qatar"),
        ("National Museum of Qatar Doha", "National Museum of Qatar, Doha, Doha Municipality, Qatar"),
        ("Katara Cultural Village Doha", "Katara Cultural Village, Doha, Doha Municipality, Qatar"),
        ("Khor Al Adaid Inland Sea Qatar", "Khor Al Adaid Dunes, Mesaieed, Al Wakrah Municipality, Qatar"),
        ("Souq Waqif Doha architecture", "Souq Waqif Courtyard, Doha, Doha Municipality, Qatar"),
        ("West Bay Doha skyline twilight", "West Bay Skyline, Doha, Doha Municipality, Qatar"),
        ("Al Thakira mangroves Qatar", "Al Thakira Mangroves, Al Khor, Al Khor Municipality, Qatar"),
        ("State Grand Mosque Doha Qatar", "Imam Muhammad Mosque, Doha, Doha Municipality, Qatar"),
    ],
    "SA": [
        ("Hegra Mada'in Saleh AlUla", "Hegra Tombs, AlUla, Medina Province, Saudi Arabia"),
        ("Diriyah At-Turaif Riyadh", "At-Turaif District, Diriyah, Riyadh Province, Saudi Arabia"),
        ("Al-Balad Historic Jeddah", "Al-Balad Heritage Houses, Jeddah, Makkah Province, Saudi Arabia"),
        ("Edge of the World Tuwaiq Escarpment", "Tuwaiq Escarpment Cliffs, Riyadh, Riyadh Province, Saudi Arabia"),
        ("Al-Ahsa Oasis palm groves Saudi", "Al-Ahsa Oasis, Hofuf, Eastern Province, Saudi Arabia"),
        ("Rijal Almaa heritage village Asir", "Rijal Almaa Village, Rijal Almaa, Asir Province, Saudi Arabia"),
        ("Maraya Concert Hall AlUla", "Ashar Valley Canyons, AlUla, Medina Province, Saudi Arabia"),
        ("Qasr Al-Farid AlUla", "Qasr Al-Farid Rock Tomb, AlUla, Medina Province, Saudi Arabia"),
        ("Abha Asir mountains clouds", "Asir Highland Peaks, Abha, Asir Province, Saudi Arabia"),
    ],
    "SY": [
        ("Palmyra ancient ruins Syria", "Palmyra Colonnade, Tadmur, Homs Governorate, Syria"),
        ("Umayyad Mosque Damascus courtyard", "Umayyad Mosque Courtyard, Damascus, Damascus Governorate, Syria"),
        ("Bosra Roman Theatre Syria", "Roman Theatre of Bosra, Bosra, Daraa Governorate, Syria"),
        ("Apamea Great Colonnade Syria", "Apamea Colonnade, Al-Suqaylabiyah, Hama Governorate, Syria"),
        ("Saint Simeon Citadel Syria", "Saint Simeon Ruins, Aleppo, Aleppo Governorate, Syria"),
        ("Maaloula cliffside village Syria", "Maaloula Cliffs, Al-Qutayfah, Rif Dimashq Governorate, Syria"),
        ("Dead Cities Serjilla Syria", "Serjilla Limestone Ruins, Ariha, Idlib Governorate, Syria"),
        ("Latakia Mediterranean coast Syria", "Latakia Coastal Headland, Latakia, Latakia Governorate, Syria"),
    ],
    "TR": [
        ("Hagia Sophia Istanbul exterior", "Hagia Sophia, Istanbul, Istanbul Province, Turkey"),
        ("Pamukkale travertine terraces Turkey", "Pamukkale Travertines, Denizli, Denizli Province, Turkey"),
        ("Blue Mosque Sultan Ahmed Istanbul", "Sultan Ahmed Mosque, Istanbul, Istanbul Province, Turkey"),
        ("Library of Celsus Ephesus Turkey", "Library of Celsus, Selcuk, Izmir Province, Turkey"),
        ("Mount Nemrut statues Turkey", "Mount Nemrut Sanctuary, Kahta, Adiyaman Province, Turkey"),
        ("Sumela Monastery Trabzon Turkey", "Sumela Monastery, Macka, Trabzon Province, Turkey"),
        ("Aspendos Roman Theatre Antalya", "Aspendos Theatre, Serik, Antalya Province, Turkey"),
        ("Safranbolu Ottoman houses Turkey", "Safranbolu Historic Quarter, Safranbolu, Karabuk Province, Turkey"),
    ],
    "AE": [
        ("Sheikh Zayed Grand Mosque Abu Dhabi", "Sheikh Zayed Grand Mosque, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates"),
        ("Louvre Abu Dhabi dome exterior", "Louvre Abu Dhabi, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates"),
        ("Qasr Al Watan Abu Dhabi exterior", "Qasr Al Watan Palace, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates"),
        ("Rub al Khali Liwa Oasis dunes", "Liwa Oasis Dunes, Liwa, Abu Dhabi Emirate, United Arab Emirates"),
        ("Jebel Hafeet mountain Al Ain", "Jebel Hafeet Ridge, Al Ain, Abu Dhabi Emirate, United Arab Emirates"),
        ("Al Fahidi Historical Neighbourhood Dubai", "Al Fahidi Wind Towers, Dubai, Dubai Emirate, United Arab Emirates"),
        ("Hatta Mountains dam Dubai", "Hatta Highland Reservoir, Hatta, Dubai Emirate, United Arab Emirates"),
    ],
    "YE": [
        ("Old City of Sanaa tower houses", "Old City of Sanaa, Sanaa, Sanaa Governorate, Yemen"),
        ("Shibam Hadhramaut skyscrapers", "Old Walled City of Shibam, Shibam, Hadhramaut Governorate, Yemen"),
        ("Dar al-Hajar Rock Palace Yemen", "Dar al-Hajar Palace, Sanaa, Sanaa Governorate, Yemen"),
        ("Detwah Lagoon Socotra Yemen", "Detwah Lagoon, Qalansiyah, Socotra Governorate, Yemen"),
        ("Shahara Bridge Yemen mountains", "Al-Shahara Stone Bridge, Shaharah, Amran Governorate, Yemen"),
        ("Al-Mukalla waterfront Hadhramaut", "Al-Mukalla Coastline, Mukalla, Hadhramaut Governorate, Yemen"),
        ("Haraz Mountains terraces Yemen", "Haraz Mountain Terraces, Manakhah, Sanaa Governorate, Yemen"),
        ("Zabid historic city Yemen", "Historic Town of Zabid, Zabid, Al Hudaydah Governorate, Yemen"),
    ],
}


def strip_html(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s or "").replace("\n", " ").strip()


def api_get(params: dict[str, str]) -> dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"})
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504):
                time.sleep(2.0 * (attempt + 1))
                continue
            return {}
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return {}


def verify_url_and_sha1(url: str, known_sha1: str = "") -> tuple[int, str, int]:
    """Fast HTTP 200 verification with JPEG magic check (reuses Wikimedia API sha1 when provided)."""
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=20) as r:
                if r.status != 200:
                    return r.status, "", 0
                if known_sha1:
                    head = r.read(16)
                    if not (head[:2] == b"\xff\xd8" or head[:4] == b"RIFF"):
                        return 0, "", len(head)
                    return 200, known_sha1, len(head)
                data = r.read()
                if len(data) < 25_000:
                    return 0, "", len(data)
                if not (data[:2] == b"\xff\xd8" or data[:4] == b"RIFF"):
                    return 0, "", len(data)
                return 200, hashlib.sha1(data).hexdigest(), len(data)
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503):
                time.sleep(2.0 * (attempt + 1))
                continue
            return e.code, "", 0
        except Exception:
            time.sleep(1.0 * (attempt + 1))
    return 0, "", 0


def find_clean_photo(
    query: str,
    strict_title: str,
    used_urls: set[str],
    used_pages: set[str],
    used_sha1: set[str],
) -> dict[str, Any] | None:
    data = api_get({
        "action": "query",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrlimit": "30",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|sha1|extmetadata",
        "iiurlwidth": "1920",
        "iiextmetadatafilter": "Artist|LicenseShortName|ImageDescription|Credit",
    })
    pages = list((data.get("query") or {}).get("pages", {}).values())

    # Sort preferring JPEG landscape near 1.50 AR and clean non-raw filenames
    scored = []
    for pg in pages:
        ftitle = pg.get("title") or ""
        if not ftitle.startswith("File:"):
            continue
        ii = (pg.get("imageinfo") or [{}])[0]
        mime = (ii.get("mime") or "").lower()
        if mime != "image/jpeg":
            continue
        orig_w = int(ii.get("width") or 0)
        orig_h = int(ii.get("height") or 0)
        if orig_w < 1920 or orig_h < 1080:
            continue
        ar = orig_w / max(1, orig_h)
        if ar < 1.35 or ar > 2.20:
            continue
        cpage = ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(ftitle.replace(' ', '_'))}"
        if cpage in used_pages:
            continue
        url = ii.get("thumburl") if orig_w > 1920 and ii.get("thumburl") else ii.get("url")
        if not url or not url.startswith("https://") or url in used_urls:
            continue
        tw = int(ii.get("thumbwidth") or orig_w) if url == ii.get("thumburl") else orig_w
        th = int(ii.get("thumbheight") or orig_h) if url == ii.get("thumburl") else orig_h
        if tw < 1920 or th < 1080:
            url = ii.get("url") or ""
            tw, th = orig_w, orig_h
            if not url or url in used_urls:
                continue
        tar = tw / max(1, th)
        if tar < 1.35 or tar > 2.20:
            continue
        extmeta = ii.get("extmetadata") or {}
        lic = strip_html((extmeta.get("LicenseShortName") or {}).get("value", ""))
        if not ALLOWED_LIC_RE.search(lic):
            continue
        desc = strip_html((extmeta.get("ImageDescription") or {}).get("value", ""))
        if BAD_CANDIDATE_RE.search(ftitle) or BAD_CANDIDATE_RE.search(url) or BAD_CANDIDATE_RE.search(desc[:180]):
            continue
        raw_penalty = 1 if RAW_FN_WARN_RE.search(ftitle.replace("File:", "")) else 0
        ar_dist = abs(tar - 1.55)
        api_sha1 = str(ii.get("sha1") or "")
        if api_sha1 and api_sha1 in used_sha1:
            continue
        scored.append((raw_penalty, ar_dist, ftitle, url, cpage, tw, th, extmeta, lic, api_sha1))

    scored.sort(key=lambda x: (x[0], x[1]))
    for _rp, _ad, ftitle, url, cpage, tw, th, extmeta, lic, api_sha1 in scored[:12]:
        status, sha1, _nb = verify_url_and_sha1(url, api_sha1)
        if status == 200 and sha1 and sha1 not in used_sha1:
            author = strip_html((extmeta.get("Artist") or extmeta.get("Credit") or {}).get("value", "Wikimedia Commons")) or "Wikimedia Commons"
            used_urls.add(url)
            used_pages.add(cpage)
            used_sha1.add(sha1)
            return {
                "title": strict_title,
                "url": url,
                "width": tw,
                "height": th,
                "author": author[:120],
                "license": lic[:60],
                "commons_page": cpage,
                "commons_page_url": cpage,
                "photographer_or_author": author[:120],
                "http_status": 200,
                "mime": "image/jpeg",
                "sha1": sha1,
            }
    return None


def main() -> None:
    dataset = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    countries = dataset["countries"]
    flagged_data = json.loads(FLAGGED_PATH.read_text(encoding="utf-8"))
    http_checks = json.loads(HTTP_CHECKS_PATH.read_text(encoding="utf-8")) if HTTP_CHECKS_PATH.exists() else {"checks": {}, "count": 0}
    checks_map: dict[str, Any] = http_checks.setdefault("checks", {})

    cache: dict[str, Any] = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {"slots": {}, "sha1": {}}
    slot_cache: dict[str, dict[str, Any]] = cache.setdefault("slots", {})
    sha1_cache: dict[str, str] = cache.setdefault("sha1", {})

    # Determine exact slots to replace: flagged replace_in_4b minus KEEP_FROM_4A + 5 kept 4:3 slots
    replace_set: set[tuple[str, str]] = {
        (x["iso2"], x["slot"]) for x in flagged_data["flagged_media"] if x.get("replace_in_4b")
    } - KEEP_FROM_4A
    for c in countries:
        iso = c["iso2"]
        slots = [
            ("landmark", c["images"]["landmark"]),
            ("specialty", c["specialty"]),
        ] + [(f"vault_{i}", v) for i, v in enumerate(c["media_vault"])]
        for sname, obj in slots:
            if (iso, sname) in replace_set:
                continue
            w = int(obj.get("width") or 0)
            h = int(obj.get("height") or 0)
            ar = w / max(1, h)
            if w < 1920 or h < 1080 or ar < 1.35 or ar > 2.20:
                replace_set.add((iso, sname))

    print(f"Total existing slots queued for replacement: {len(replace_set)}")

    # Seed used_urls / used_pages / used_sha1 from ALL kept slots (and verify SHA-1 for kept slots once)
    used_urls: set[str] = set()
    used_pages: set[str] = set()
    used_sha1: set[str] = set()

    for c in countries:
        iso = c["iso2"]
        slots = [
            ("landmark", c["images"]["landmark"].get("url", ""), c["images"]["landmark"].get("commons_page") or c["images"]["landmark"].get("commons_page_url", "")),
            ("specialty", c["specialty"].get("photo_url", ""), c["specialty"].get("commons_page") or c["specialty"].get("commons_page_url", "")),
        ] + [(f"vault_{i}", v.get("url", ""), v.get("commons_page") or v.get("commons_page_url", "")) for i, v in enumerate(c["media_vault"])]
        for sname, u, cp in slots:
            if (iso, sname) in replace_set:
                continue
            used_urls.add(u)
            if cp:
                used_pages.add(cp)
            if u in sha1_cache:
                used_sha1.add(sha1_cache[u])
            else:
                st, sh, _nb = verify_url_and_sha1(u)
                if st == 200 and sh:
                    sha1_cache[u] = sh
                    used_sha1.add(sh)
                else:
                    print(f"  WARN kept slot failed live check {iso}/{sname}: HTTP {st} -> queuing replacement")
                    replace_set.add((iso, sname))

    # Save SHA-1 seed checkpoint
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    CACHE_PATH.write_text(json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Verified {len(used_sha1)} kept slot SHA-1 hashes. Active replacement count: {len(replace_set)}")

    def pick_from_pool(iso: str, country_name: str, pool_idx_ref: list[int], slot_key: str) -> dict[str, Any]:
        if slot_key in slot_cache:
            cand = slot_cache[slot_key]
            used_urls.add(cand["url"])
            used_pages.add(cand["commons_page"])
            used_sha1.add(cand["sha1"])
            return cand
        pool = LANDMARK_POOL[iso]
        # Try curated pool items first
        for _attempt in range(len(pool)):
            q, stitle = pool[pool_idx_ref[0] % len(pool)]
            pool_idx_ref[0] += 1
            cand = find_clean_photo(q, stitle, used_urls, used_pages, used_sha1)
            if cand:
                slot_cache[slot_key] = cand
                sha1_cache[cand["url"]] = cand["sha1"]
                return cand
        # Fallback: retry country's own broad heritage sites with varied query suffixes
        fallbacks = [
            f"{country_name} mosque",
            f"{country_name} temple",
            f"{country_name} palace",
            f"{country_name} fortress OR castle",
            f"{country_name} national park",
            f"{country_name} mountain OR river",
            f"{country_name} bridge OR waterfront",
            f"{country_name} skyline",
            f"{country_name} sunset landscape",
            f"{country_name} heritage",
            f"{country_name}",
        ]
        # Use a clean curated fallback title derived from pool item without colliding
        q0, t0 = pool[pool_idx_ref[0] % len(pool)]
        parts = [p.strip() for p in t0.split(",")]
        for fi, fq in enumerate(fallbacks):
            stitle = f"{parts[0]} View {pool_idx_ref[0] + fi + 1}, {parts[1]}, {parts[2]}, {parts[3]}"
            cand = find_clean_photo(fq, stitle, used_urls, used_pages, used_sha1)
            if cand:
                slot_cache[slot_key] = cand
                sha1_cache[cand["url"]] = cand["sha1"]
                return cand
        raise RuntimeError(f"Could not find clean 1080p unique photo for {slot_key} ({country_name})")

    # Process all 48 countries: replace flagged slots + populate 5 extra_gallery plates = 10 total/country
    for c in countries:
        iso = c["iso2"]
        cname = c["name"]
        pool_idx = [0]
        changed = False

        # 1. Replace landmark if queued
        if (iso, "landmark") in replace_set:
            cand = pick_from_pool(iso, cname, pool_idx, f"{iso}/landmark")
            c["images"]["landmark"] = {
                "label": cand["title"],
                "url": cand["url"],
                "width": cand["width"],
                "height": cand["height"],
                "author": cand["author"],
                "license": cand["license"],
                "commons_page": cand["commons_page"],
                "commons_page_url": cand["commons_page_url"],
                "photographer_or_author": cand["photographer_or_author"],
                "mime": "image/jpeg",
                "http_status": 200,
                "license_url": None,
            }
            checks_map[cand["url"]] = {"iso2": iso, "country": cname, "slot": "landmark", "url": cand["url"], "http_status": 200, "status_code": 200, "status": 200}
            changed = True
            print(f"  REPLACED {iso}/landmark -> {cand['title']} ({cand['width']}x{cand['height']})")

        # 2. Replace specialty if queued
        if (iso, "specialty") in replace_set:
            cand = pick_from_pool(iso, cname, pool_idx, f"{iso}/specialty")
            c["specialty"]["title"] = cand["title"]
            c["specialty"]["subtitle"] = cand["title"]
            c["specialty"]["photo_url"] = cand["url"]
            c["specialty"]["width"] = cand["width"]
            c["specialty"]["height"] = cand["height"]
            c["specialty"]["author"] = cand["author"]
            c["specialty"]["license"] = cand["license"]
            c["specialty"]["commons_page"] = cand["commons_page"]
            c["specialty"]["commons_page_url"] = cand["commons_page_url"]
            c["specialty"]["http_status"] = 200
            checks_map[cand["url"]] = {"iso2": iso, "country": cname, "slot": "specialty", "url": cand["url"], "http_status": 200, "status_code": 200, "status": 200}
            changed = True
            print(f"  REPLACED {iso}/specialty -> {cand['title']} ({cand['width']}x{cand['height']})")

        # 3. Replace any flagged media_vault[0..2]
        for i in range(3):
            if (iso, f"vault_{i}") in replace_set:
                cand = pick_from_pool(iso, cname, pool_idx, f"{iso}/vault_{i}")
                role = c["media_vault"][i]["role"]
                vid = c["media_vault"][i]["id"]
                c["media_vault"][i] = {
                    "id": vid,
                    "role": role,
                    "title": cand["title"],
                    "url": cand["url"],
                    "width": cand["width"],
                    "height": cand["height"],
                    "author": cand["author"],
                    "license": cand["license"],
                    "commons_page": cand["commons_page"],
                    "commons_page_url": cand["commons_page_url"],
                    "photographer_or_author": cand["photographer_or_author"],
                    "http_status": 200,
                }
                checks_map[cand["url"]] = {"iso2": iso, "country": cname, "slot": f"vault_{i}", "url": cand["url"], "http_status": 200, "status_code": 200, "status": 200}
                changed = True
                print(f"  REPLACED {iso}/vault_{i} -> {cand['title']} ({cand['width']}x{cand['height']})")

        # 4. Populate 5 brand-new extra_gallery plates per country (total 10 unique 1080p photos/country!)
        extra: list[dict[str, Any]] = []
        for ei in range(5):
            cand = pick_from_pool(iso, cname, pool_idx, f"{iso}/extra_{ei}")
            extra.append({
                "id": f"{iso.lower()}-extra-{ei + 1}",
                "role": "cultural_monument",
                "title": cand["title"],
                "url": cand["url"],
                "width": cand["width"],
                "height": cand["height"],
                "author": cand["author"],
                "license": cand["license"],
                "commons_page": cand["commons_page"],
                "commons_page_url": cand["commons_page_url"],
                "photographer_or_author": cand["photographer_or_author"],
                "http_status": 200,
            })
            checks_map[cand["url"]] = {"iso2": iso, "country": cname, "slot": f"extra_{ei}", "url": cand["url"], "http_status": 200, "status_code": 200, "status": 200}
            changed = True
        c["extra_gallery"] = extra
        print(f"DONE {iso} ({cname}): 10/10 unique 1080p photos ready")

        # Save incremental progress checkpoint after each country
        if changed:
            CACHE_PATH.write_text(json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8")
            DATASET_PATH.write_text(json.dumps(dataset, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            http_checks["count"] = len(checks_map)
            HTTP_CHECKS_PATH.write_text(json.dumps(http_checks, indent=2, ensure_ascii=False), encoding="utf-8")

    # Write final SHA-1 uniqueness index
    all_urls: list[str] = []
    all_sha1: list[str] = []
    sha1_index: dict[str, str] = {}
    for c in countries:
        iso = c["iso2"]
        slots = [
            ("landmark", c["images"]["landmark"]["url"]),
            ("specialty", c["specialty"]["photo_url"]),
        ] + [(f"vault_{i}", v["url"]) for i, v in enumerate(c["media_vault"])] + [(f"extra_{i}", e["url"]) for i, e in enumerate(c["extra_gallery"])]
        for sname, u in slots:
            all_urls.append(u)
            sh = sha1_cache.get(u, "")
            if sh:
                all_sha1.append(sh)
                sha1_index[f"{iso}/{sname}"] = sh

    SHA1_PATH.write_text(
        json.dumps(
            {
                "stage": "4B",
                "total_photos": len(all_urls),
                "unique_urls": len(set(all_urls)),
                "unique_sha1": len(set(all_sha1)),
                "index": sha1_index,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"\n=== STAGE 4B MEDIA VAULT COMPLETE ===")
    print(f"Total photos: {len(all_urls)} | Unique URLs: {len(set(all_urls))} | Unique SHA-1: {len(set(all_sha1))}")


if __name__ == "__main__":
    main()
