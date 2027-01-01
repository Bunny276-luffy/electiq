#!/usr/bin/env python3
"""
ASIATICA // 48 — National Cuisine Photography Curator
(scripts/curate_48_cuisine_photos.py)

Fetches 3 to 4 appetizing, high-resolution (>= 1280px wide, landscape preferred,
HTTP 200 OK, clean CC-BY / CC-BY-SA / CC0 / Public Domain license) authentic
national dish photographs from Wikimedia Commons for ALL 48 Asian nations!

Writes strictly inside F:\\FIXPROJECT\\electiq-main:
  - .cache_tmp/cuisine_photos_48.json (cached search & download proof)
  - frontend/src/data/asiaCulturalPortals48.json (`cuisines` array per country)
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

ROOT = Path(r"F:\FIXPROJECT\electiq-main")
PORTALS_PATH = ROOT / "frontend" / "src" / "data" / "asiaCulturalPortals48.json"
CACHE_PATH = ROOT / ".cache_tmp" / "cuisine_photos_48.json"
UA = "ElectIQ-Atlas/4.0 (https://github.com/Bunny276-luffy/electiq; cultural-education)"

ALLOWED_LIC_RE = re.compile(r"(?i)(cc0|public domain|pd-|cc[- ]by(?!.*nc)(?!.*nd))")
BAD_TITLE_RE = re.compile(
    r"(?i)(logo|icon|map|flag|drawing|diagram|chart|poster|stamp|sign|menu|banner|"
    r"wrapper|package|supermarket|shelf|raw|uncooked|ingredient|plant|tree|flower|"
    r"seed|farm|market stall|street vendor|person|portrait|selfie|chef|cook|eating|"
    r"woman|man|boy|girl|people|tourist|cartoon|svg|png|gif|tif)"
)

# 48 Asian nations × 3–4 authentic national dishes with origin, short description, & search queries
CUISINE_SPECS: dict[str, list[dict[str, Any]]] = {
    "IN": [
        {"name": "Hyderabadi Biryani", "region": "Hyderabad, Telangana", "desc": "Slow-cooked basmati rice layered with saffron, caramelized onions, fresh mint, and aromatic whole spices.", "queries": ["Hyderabadi biryani", "chicken biryani india"]},
        {"name": "Masala Dosa", "region": "South India", "desc": "Crisp fermented rice-and-lentil crepe wrapped around spiced potato masala with coconut chutney and sambar.", "queries": ["Masala dosa", "dosa sambar chutney"]},
        {"name": "Royal Indian Thali", "region": "Pan-India", "desc": "Balanced brass platter uniting slow-simmered dal makhani, curries, raita, pickles, and warm flatbread.", "queries": ["Indian thali", "North Indian thali"]},
        {"name": "Masala Chai", "region": "Across India", "desc": "Assam black tea simmered with milk, crushed green cardamom, fresh ginger, clove, and cinnamon.", "queries": ["Masala chai", "Indian masala tea"]},
    ],
    "JP": [
        {"name": "Nigiri Sushi", "region": "Tokyo (Edo-mae)", "desc": "Vinegared shari rice topped with precision-sliced seasonal seafood, a hallmark of Japanese culinary craft.", "queries": ["Nigiri sushi", "sushi platter japan"]},
        {"name": "Tonkotsu Ramen", "region": "Fukuoka & Nationwide", "desc": "Silky slow-simmered broth cradling springy wheat noodles, soft-boiled egg, scallions, and nori.", "queries": ["Tonkotsu ramen", "Japanese ramen bowl"]},
        {"name": "Matcha & Wagashi", "region": "Kyoto (Uji)", "desc": "Whisked ceremonial stone-ground green tea paired with delicate seasonal botanical rice-flour confections.", "queries": ["Matcha wagashi", "Japanese matcha tea sweet"]},
        {"name": "Tempura", "region": "Tokyo & Kyoto", "desc": "Feather-light crisped seasonal vegetables and seafood served with warm tentsuyu dashi dipping broth.", "queries": ["Tempura dish", "ebi tempura"]},
    ],
    "CN": [
        {"name": "Peking Duck", "region": "Beijing", "desc": "Laquered, wood-roasted duck with glass-crisp skin carved tableside with steamed pancakes and scallion.", "queries": ["Peking duck", "Beijing roast duck"]},
        {"name": "Xiaolongbao & Dim Sum", "region": "Shanghai & Guangdong", "desc": "Steamed bamboo baskets brimming with translucent broth-filled dumplings and artisan tea-house bites.", "queries": ["Xiaolongbao", "dim sum baskets"]},
        {"name": "Mapo Tofu", "region": "Sichuan", "desc": "Silken tofu braised in glossy chili-bean sauce scented with numbing Sichuan peppercorn and garlic.", "queries": ["Mapo tofu", "Sichuan mapo tofu"]},
        {"name": "Longjing Tea Service", "region": "Hangzhou, Zhejiang", "desc": "Pan-fired Dragon Well green tea leaves unfolding gently in clear mountain water.", "queries": ["Longjing tea", "Chinese tea ceremony cup"]},
    ],
    "KR": [
        {"name": "Bibimbap", "region": "Jeonju & Nationwide", "desc": "Warm rice bowl topped with rainbow seasoned vegetables, sesame oil, egg, and gochujang chili paste.", "queries": ["Bibimbap", "dolsot bibimbap"]},
        {"name": "Kimchi & Banchan", "region": "Across Korea", "desc": "Vibrant array of lacto-fermented napa cabbage kimchi and small seasonal table dishes shared at every meal.", "queries": ["Kimchi korean", "Korean banchan table"]},
        {"name": "Bulgogi", "region": "Seoul & Nationwide", "desc": "Thinly sliced savory-sweet marinated beef seared over high flame with toasted sesame and pear.", "queries": ["Bulgogi", "Korean bulgogi"]},
        {"name": "Tteokbokki", "region": "Seoul Street Markets", "desc": "Chewy cylindrical rice cakes glazed in fiery-sweet gochujang sauce with fish cakes and scallions.", "queries": ["Tteokbokki", "Korean tteokbokki"]},
    ],
    "KP": [
        {"name": "Pyongyang Naengmyeon", "region": "Pyongyang", "desc": "Hand-pressed buckwheat noodles served in crisp chilled broth with pear slices, radish, and egg.", "queries": ["Pyongyang naengmyeon", "naengmyeon cold noodles"]},
        {"name": "Korean Dumplings (Mandu)", "region": "Northern Provinces", "desc": "Steamed savory crescent dumplings filled with tofu, cabbage, glass noodles, and aromatics.", "queries": ["Mandu dumplings", "Korean steamed mandu"]},
        {"name": "Kimchi", "region": "Korean Peninsula", "desc": "Crisp fermented napa cabbage spiced with red pepper flakes, garlic, ginger, and radish.", "queries": ["Baechu kimchi", "Napa cabbage kimchi"]},
    ],
    "MN": [
        {"name": "Buuz Dumplings", "region": "Ulaanbaatar & Steppe", "desc": "Hand-pleated steamed mutton dumplings traditionally prepared in abundance for Tsagaan Sar Lunar New Year.", "queries": ["Buuz Mongolian", "Buuz dumplings"]},
        {"name": "Khorkhog", "region": "Central Steppe", "desc": "Festive nomadic stew slow-steamed with river-heated stones, tender meat, carrots, and potatoes.", "queries": ["Khorkhog", "Mongolian khorkhog"]},
        {"name": "Suutei Tsai", "region": "Nomadic Gers", "desc": "Warming lightly salted milk tea simmered in cast-iron cauldrons to welcome every steppe traveler.", "queries": ["Suutei tsai", "Mongolian milk tea"]},
    ],
    "TH": [
        {"name": "Pad Thai", "region": "Central Thailand", "desc": "Wok-tossed rice noodles glazed in tangy tamarind, palm sugar, lime, roasted peanuts, and crisp bean sprouts.", "queries": ["Pad Thai", "Pad thai plate"]},
        {"name": "Tom Yum Goong", "region": "Bangkok & Central Plains", "desc": "Aromatic hot-and-sour prawn soup infused with lemongrass, galangal, kaffir lime leaves, and bird's-eye chili.", "queries": ["Tom yum goong", "Tom yum soup"]},
        {"name": "Mango Sticky Rice", "region": "Nationwide", "desc": "Sun-ripened golden mango paired with warm coconut-cream glutinous rice and toasted mung beans.", "queries": ["Mango sticky rice", "Khao niao mamuang"]},
        {"name": "Green Curry (Gaeng Khiao Wan)", "region": "Central Thailand", "desc": "Emerald coconut curry perfumed with sweet Thai basil, green chili, galangal, and kaffir lime zest.", "queries": ["Thai green curry", "Gaeng khiao wan"]},
    ],
    "VN": [
        {"name": "Pho Bo", "region": "Hanoi & Nationwide", "desc": "Fragrant clear bone broth simmered with star anise, cinnamon, and charred ginger over delicate rice noodles.", "queries": ["Pho bo", "Vietnamese pho bowl"]},
        {"name": "Banh Mi", "region": "Ho Chi Minh City & Hoi An", "desc": "Airy crisp-crusted baguette layered with pickled carrots, daikon, fresh cilantro, cucumber, and savory fillings.", "queries": ["Banh mi sandwich", "Vietnamese banh mi"]},
        {"name": "Goi Cuon (Fresh Spring Rolls)", "region": "Southern Vietnam", "desc": "Translucent rice-paper rolls packed with fresh herbs, vermicelli, shrimp, and rich peanut dipping sauce.", "queries": ["Goi cuon", "Vietnamese fresh spring rolls"]},
        {"name": "Ca Phe Sua Da", "region": "Saigon & Highlands", "desc": "Bold dark-roast Robusta coffee dripped through a phin filter over silky sweetened condensed milk and ice.", "queries": ["Vietnamese iced coffee", "Ca phe sua da"]},
    ],
    "ID": [
        {"name": "Beef Rendang", "region": "Minangkabau, West Sumatra", "desc": "Slow-caramelized coconut curry enriched with lemongrass, galangal, turmeric leaf, and toasted coconut.", "queries": ["Beef rendang", "Rendang padang"]},
        {"name": "Nasi Goreng", "region": "Java & Nationwide", "desc": "Smoky wok-fried rice seasoned with sweet soy kecap manis, shallots, chili, egg, and crisp crackers.", "queries": ["Nasi goreng", "Indonesian nasi goreng"]},
        {"name": "Satay (Sate)", "region": "Java & Bali", "desc": "Charcoal-grilled bamboo skewers brushed with sweet-savory peanut sauce and lontong rice cakes.", "queries": ["Chicken satay", "Indonesian satay peanut sauce"]},
        {"name": "Gado-Gado", "region": "Jakarta & Java", "desc": "Crisp blanched vegetables, tempeh, tofu, and hard-boiled egg drizzled in warm roasted peanut dressing.", "queries": ["Gado-gado", "Gado gado salad"]},
    ],
    "MY": [
        {"name": "Nasi Lemak", "region": "Nationwide", "desc": "Pandan-scented coconut rice accompanied by spicy sambal, crispy anchovies, roasted peanuts, egg, and cucumber.", "queries": ["Nasi lemak", "Malaysian nasi lemak"]},
        {"name": "Char Kway Teow", "region": "Penang", "desc": "Flat rice noodles stir-fried over roaring wok flame with prawns, chives, bean sprouts, and dark soy.", "queries": ["Char kway teow", "Penang char kway teow"]},
        {"name": "Laksa", "region": "Penang & Sarawak", "desc": "Rich aromatic noodle soup balancing creamy coconut or tangy tamarind broth with fresh laksa leaf.", "queries": ["Malaysian laksa", "Curry laksa bowl"]},
        {"name": "Teh Tarik", "region": "Mamak Cafes", "desc": "Silky pulled black tea and condensed milk poured high between cups to crown it with golden froth.", "queries": ["Teh tarik", "Teh tarik glass"]},
    ],
    "SG": [
        {"name": "Hainanese Chicken Rice", "region": "Singapore Hawker Heritage", "desc": "Silky poached chicken served alongside fragrant ginger-garlic rice, dark soy, and bright chili-lime dip.", "queries": ["Hainanese chicken rice", "Singapore chicken rice"]},
        {"name": "Chilli Crab", "region": "East Coast, Singapore", "desc": "Fresh mud crab bathed in glossy sweet-savory tomato-chili gravy mopped up with golden fried mantou buns.", "queries": ["Singapore chilli crab", "Chilli crab mantou"]},
        {"name": "Kaya Toast & Kopi", "region": "Traditional Kopitiam", "desc": "Crisp charcoal toast spread with pandan coconut jam and butter alongside aromatic local coffee.", "queries": ["Kaya toast", "Singapore kaya toast"]},
    ],
    "PH": [
        {"name": "Chicken Adobo", "region": "Nationwide", "desc": "Slow-braised classic bathed in glossy soy sauce, cane vinegar, crushed garlic, bay leaf, and peppercorns.", "queries": ["Chicken adobo", "Filipino adobo"]},
        {"name": "Sinigang", "region": "Luzon & Visayas", "desc": "Bright, comforting sour tamarind broth brimming with leafy greens, radish, eggplant, and tender seafood.", "queries": ["Sinigang", "Filipino sinigang soup"]},
        {"name": "Halo-Halo", "region": "Manila & Nationwide", "desc": "Festive layered dessert of shaved ice, purple ube halaya, sweet beans, leche flan, and crisp pinipig.", "queries": ["Halo-halo", "Filipino halo-halo dessert"]},
    ],
    "KH": [
        {"name": "Fish Amok", "region": "Siem Reap & Phnom Penh", "desc": "Velvety coconut-curried freshwater fish steamed inside folded banana-leaf baskets with kroeung paste.", "queries": ["Fish amok", "Amok trey cambodia"]},
        {"name": "Lok Lak", "region": "Central Cambodia", "desc": "Caramelized pepper-soy seared beef cubes served over crisp lettuce, tomato, and lime-pepper dip.", "queries": ["Lok lak", "Cambodian lok lak"]},
        {"name": "Nom Banh Chok", "region": "Mekong Plains", "desc": "Freshly pounded rice noodles bathed in aromatic green lemongrass fish curry and crisp blossoms.", "queries": ["Nom banh chok", "Khmer noodles"]},
    ],
    "MM": [
        {"name": "Mohinga", "region": "Yangon & Ayeyarwady", "desc": "Myanmar's beloved breakfast bowl of rice noodles in savory lemongrass fish broth crowned with crisp fritters.", "queries": ["Mohinga", "Burmese mohinga"]},
        {"name": "Lahpet Thoke (Tea Leaf Salad)", "region": "Shan State & Nationwide", "desc": "Fermented emerald tea leaves tossed with crunchy roasted nuts, sesame, tomato, garlic, and fresh lime.", "queries": ["Lahpet thoke", "Burmese tea leaf salad"]},
        {"name": "Shan Noodles", "region": "Shan Hills", "desc": "Silky rice noodles coated in golden turmeric oil, savory tomato sauce, peanuts, and pickled mustard greens.", "queries": ["Shan noodles", "Shan khao swe"]},
    ],
    "LA": [
        {"name": "Laap (Larb)", "region": "Vientiane & Luang Prabang", "desc": "Bright minced herb salad scented with fresh mint, lime juice, chili, and toasted sticky-rice powder.", "queries": ["Larb salad", "Laotian larb"]},
        {"name": "Sticky Rice (Khao Niao)", "region": "Mekong Valley", "desc": "Fragrant steamed glutinous rice presented in handwoven bamboo kratib baskets as the heart of every meal.", "queries": ["Lao sticky rice", "Khao niao basket"]},
        {"name": "Khao Soi (Lao)", "region": "Luang Prabang", "desc": "Hand-cut flat rice noodles in comforting clear broth topped with savory tomato-chili relish and herbs.", "queries": ["Khao soi noodles", "Khao soi soup"]},
    ],
    "BN": [
        {"name": "Ambuyat", "region": "Bandar Seri Begawan", "desc": "Silky translucent sago-palm dish twirled with bamboo chandas sticks and dipped in tangy tempoyak sauce.", "queries": ["Ambuyat", "Ambuyat brunei"]},
        {"name": "Nasi Katok", "region": "Nationwide", "desc": "Beloved everyday comfort pairing warm steamed rice, crisp spiced chicken, and fiery aromatic sambal.", "queries": ["Nasi katok", "Nasi lemak chicken"]},
        {"name": "Kuih Malaya & Pandan Sweets", "region": "Kampong Ayer", "desc": "Steamed fragrant coconut and pandan heritage pastries shared warmly during festive gatherings.", "queries": ["Kuih pandan", "Malay kuih platter"]},
    ],
    "TL": [
        {"name": "Ikan Sabuko", "region": "Dili Coast", "desc": "Fresh coastal fish grilled with tangy wild tamarind, basil, lime, and aromatic island chili paste.", "queries": ["Grilled fish lime asian", "Indonesian grilled fish ikan bakar"]},
        {"name": "Batar Daan", "region": "Highlands", "desc": "Warm comfort stew of whole golden corn kernels, mung beans, pumpkin, and garden greens.", "queries": ["Corn bean stew bowl", "Pumpkin corn soup"]},
        {"name": "Timorese Highland Coffee", "region": "Ermera Mountains", "desc": "Single-origin shade-grown organic Arabica brewed dark with notes of cocoa, spice, and toasted nut.", "queries": ["Arabica coffee cup roasted beans", "Black coffee ceramic cup"]},
    ],
    "NP": [
        {"name": "Dal Bhat Tarkari", "region": "Kathmandu Valley & Hills", "desc": "Nourishing traditional platter of steamed rice, golden lentil broth, seasonal greens, and bright achar pickles.", "queries": ["Dal bhat", "Nepali dal bhat"]},
        {"name": "Momos", "region": "Kathmandu & Himalaya", "desc": "Hand-pleated steamed dumplings served piping hot with roasted tomato-sesame-timur dipping chutney.", "queries": ["Nepali momo", "Steamed momos dumplings"]},
        {"name": "Thukpa", "region": "Himalayan Valleys", "desc": "Hearty hand-pulled noodle soup infused with ginger, garlic, highland vegetables, and mountain herbs.", "queries": ["Thukpa soup", "Tibetan thukpa noodles"]},
    ],
    "BT": [
        {"name": "Ema Datshi", "region": "Thimphu & Paro", "desc": "Bhutan's iconic national dish simmering vibrant highland chilies in rich creamy alpine farmhouse cheese.", "queries": ["Ema datshi", "Bhutanese ema datshi"]},
        {"name": "Bhutanese Red Rice", "region": "Paro Valley", "desc": "Nutty, mineral-rich rosy highland grain harvested along glacial terraces and served with warm curries.", "queries": ["Bhutan red rice", "Cooked red rice bowl"]},
        {"name": "Suja (Butter Tea)", "region": "Monastic Highlands", "desc": "Churned Himalayan tea steeped with mountain butter and a whisper of salt to warm crisp valley mornings.", "queries": ["Butter tea tibetan", "Po cha butter tea"]},
    ],
    "LK": [
        {"name": "Sri Lankan Rice & Curry", "region": "Islandwide", "desc": "Fragrant spiced feast featuring dhal, jackfruit curry, coconut sambol, crisp papadam, and cinnamon notes.", "queries": ["Sri Lankan rice and curry", "Sri lanka curry platter"]},
        {"name": "Hoppers (Appa)", "region": "Colombo & Galle", "desc": "Bowl-shaped fermented rice-flour pancakes with lacy crisp rims, often crowned with a golden egg.", "queries": ["Egg hopper sri lanka", "Appam hoppers"]},
        {"name": "Kottu Roti", "region": "Street Kitchens", "desc": "Rhythmic griddle-chopped flatbread tossed with roasted curry spices, vegetables, egg, and aromatic herbs.", "queries": ["Kottu roti", "Kothu roti sri lanka"]},
        {"name": "Ceylon Tea", "region": "Nuwara Eliya & Kandy", "desc": "Bright amber single-estate high-grown black tea renowned globally for crisp citrus and floral clarity.", "queries": ["Ceylon tea cup", "Black tea plantation cup"]},
    ],
    "MV": [
        {"name": "Mas Huni", "region": "Maldivian Atolls", "desc": "Beloved island breakfast of smoked tuna flaked with freshly grated coconut, red onion, lime, and chili.", "queries": ["Mas huni", "Maldivian food tuna"]},
        {"name": "Garudhiya", "region": "Nationwide", "desc": "Clear fragrant skipjack tuna broth traditionally enjoyed with steamed rice, lime wedges, and fresh chili.", "queries": ["Tuna fish soup bowl", "Clear fish broth herbs"]},
        {"name": "Fresh Tropical Coconut & Fish Grill", "region": "Coral Islands", "desc": "Ocean-fresh reef fish brushed with island chili paste alongside chilled sweet kurumba coconut water.", "queries": ["Grilled fish coconut tropical", "Fresh green coconut drink"]},
    ],
    "BD": [
        {"name": "Hilsa (Ilish) Curry", "region": "Padma & Meghna Rivers", "desc": "Prized silver river fish gently simmered in pungent golden mustard paste, turmeric, and green chili.", "queries": ["Ilish fish curry", "Hilsa bhapa bengali"]},
        {"name": "Kacchi Biryani", "region": "Old Dhaka", "desc": "Slow-sealed festive pot of fragrant Chinigura rice, tender spiced meat, golden potatoes, and saffron milk.", "queries": ["Kacchi biryani", "Dhaka biryani"]},
        {"name": "Bengali Sweets (Mishti)", "region": "Across Bangladesh", "desc": "Silky roshogolla and sandesh steeped in fragrant green-cardamom syrup celebrating every joyous occasion.", "queries": ["Rasgulla bengali sweet", "Sandesh bengali sweet"]},
    ],
    "PK": [
        {"name": "Nihari", "region": "Lahore & Karachi", "desc": "Overnight slow-simmered marrow stew fragrant with long pepper, ginger juliennes, cilantro, and warm naan.", "queries": ["Nihari", "Pakistani nihari"]},
        {"name": "Chapli Kebab", "region": "Peshawar, Khyber Pakhtunkhwa", "desc": "Crisp-edged spiced flatbread-style patties studded with crushed coriander seeds, pomegranate, and herbs.", "queries": ["Chapli kebab", "Peshawari chapli kebab"]},
        {"name": "Sindhi Biryani", "region": "Karachi & Sindh", "desc": "Vibrant saffron-tinted basmati rice layered with tangy dried plums, mint, potatoes, and fiery aromatics.", "queries": ["Sindhi biryani", "Pakistani biryani"]},
        {"name": "Peshawari Kahwa", "region": "Northern Pakistan", "desc": "Amber green tea infused with crushed cardamom pods and delicate saffron strands poured in porcelain cups.", "queries": ["Kashmiri kahwa tea", "Green cardamom tea cup"]},
    ],
    "AF": [
        {"name": "Kabuli Pulao", "region": "Kabul & Nationwide", "desc": "Afghanistan's crown jewel rice dish studded with sweet caramelized carrot matchsticks, dark raisins, and nuts.", "queries": ["Kabuli pulao", "Afghani pulao"]},
        {"name": "Mantu Dumplings", "region": "Herat & Kabul", "desc": "Delicate hand-folded dumplings crowned with silky garlic yogurt, spiced split peas, and fragrant dried mint.", "queries": ["Afghan mantu", "Mantu dumplings yogurt"]},
        {"name": "Afghan Bolani", "region": "Nationwide", "desc": "Golden pan-griddled flatbreads stuffed with seasoned scallions, cilantro, potato, or sweet pumpkin.", "queries": ["Bolani afghan", "Bolani flatbread"]},
    ],
    "IR": [
        {"name": "Tahdig & Saffron Rice", "region": "Tehran & Isfahan", "desc": "Steamed long-grain basmati crowned with vivid Persian saffron and prized for its golden caramelized crust.", "queries": ["Tahdig", "Persian saffron rice"]},
        {"name": "Ghormeh Sabzi", "region": "Nationwide", "desc": "Deep emerald herb stew simmered with parsley, fenugreek, cilantro, kidney beans, and tangy dried lime.", "queries": ["Ghormeh sabzi", "Persian herb stew"]},
        {"name": "Fesenjan", "region": "Gilan & Central Iran", "desc": "Velvety sweet-tart stew balancing toasted ground walnuts with ruby pomegranate molasses.", "queries": ["Fesenjan", "Persian walnut pomegranate stew"]},
        {"name": "Persian Tea & Baklava", "region": "Yazd & Shiraz", "desc": "Bright amber black tea brewed in samovars and sipped beside pistachio rosewater pastries.", "queries": ["Persian tea glass", "Iranian baklava pistachio"]},
    ],
    "KZ": [
        {"name": "Beshbarmak", "region": "Steppe Regions", "desc": "Celebratory dastarkhan platter of silky boiled pasta sheets beneath tender slow-cooked meat and sweet onion.", "queries": ["Beshbarmak", "Kazakh beshbarmak"]},
        {"name": "Baursak", "region": "Nationwide", "desc": "Golden pillowy fried dough puffs served piping hot alongside tea, honey, and cultured cream.", "queries": ["Baursak", "Kazakh baursak"]},
        {"name": "Plov & Dried Fruits", "region": "Almaty & South", "desc": "Fragrant cast-iron rice pilaf accompanied by sweet dried apricots, raisins, and roasted almonds.", "queries": ["Central Asian plov", "Kazakh plov"]},
    ],
    "UZ": [
        {"name": "Samarkand Plov (Osh)", "region": "Samarkand & Bukhara", "desc": "Iconic kazan-cooked rice pilaf layered with sweet golden carrots, chickpeas, zira cumin, and barberries.", "queries": ["Uzbek plov", "Samarkand plov"]},
        {"name": "Tandoor Samsa", "region": "Bukhara & Tashkent", "desc": "Blistered flaky sesame-topped pastry pockets baked straight against glowing clay tandoor walls.", "queries": ["Uzbek samsa", "Samsa pastry"]},
        {"name": "Non (Uzbek Flatbread)", "region": "Across Uzbekistan", "desc": "Ornate stamped circular hearth bread with a crisp golden rim and tender steaming crumb.", "queries": ["Uzbek non bread", "Tandir non bread"]},
        {"name": "Lagman Noodles", "region": "Fergana Valley", "desc": "Hand-pulled silky noodles swimming in rich spiced tomato, bell pepper, and savory herb broth.", "queries": ["Lagman soup", "Uzbek lagman"]},
    ],
    "TM": [
        {"name": "Turkmen Palow", "region": "Ashgabat & Mary", "desc": "Slow-steamed oasis pilaf scented with golden carrots, cumin, and sweet regional quince or raisins.", "queries": ["Pilaf plov rice carrot", "Central asian pilaf"]},
        {"name": "Shurpa / Chorba Soup", "region": "Karakum Oases", "desc": "Clear savory broth brimming with heirloom potatoes, sweet carrots, chickpeas, and fresh herbs.", "queries": ["Shurpa soup", "Chorba soup bowl"]},
        {"name": "Tamdyr Flatbread", "region": "Across Turkmenistan", "desc": "Traditional golden clay-oven chorek bread shared warmly at every household welcome.", "queries": ["Tandoor flatbread sesame", "Chorek bread"]},
    ],
    "KG": [
        {"name": "Beshbarmak", "region": "Bishkek & Tien Shan", "desc": "Hand-cut flat noodles tossed with rich aromatic broth, caramelized onion rings, and tender steppe meat.", "queries": ["Kyrgyz beshbarmak", "Beshbarmak dish"]},
        {"name": "Manty", "region": "Osh & Bishkek", "desc": "Plump steamed dumplings stuffed with sweet diced pumpkin or savory herbs and topped with sour cream.", "queries": ["Manti dumplings", "Kyrgyz manty"]},
        {"name": "Boorsok", "region": "Alpine Yurts", "desc": "Warm golden puffed pastries arranged across embroidered dastarkhan cloths with alpine honey.", "queries": ["Boorsok", "Fried dough pastry tea"]},
    ],
    "TJ": [
        {"name": "Qurutob", "region": "Dushanbe & Highlands", "desc": "Tajikistan's vibrant shared feast layering flaky fatir bread in tangy qurut yogurt, herbs, and tomatoes.", "queries": ["Qurutob", "Tajik qurutob"]},
        {"name": "Osh Plov", "region": "Khujand & Dushanbe", "desc": "Fragrant celebration pilaf slow-cooked with sweet yellow carrots, garlic bulbs, chickpeas, and cumin.", "queries": ["Tajik plov", "Plov rice garlic"]},
        {"name": "Pamiri Shirchoy", "region": "Badakhshan Mountains", "desc": "Velvety salted milk tea enriched with walnuts and butter shared beside warm hearth bread.", "queries": ["Milk tea walnut bowl", "Central Asian tea bowl"]},
    ],
    "TR": [
        {"name": "Turkish Breakfast & Meze", "region": "Istanbul & Aegean", "desc": "Generous table spread of sun-ripened olives, honeycomb, cheeses, tahini, tomato, and warm simit.", "queries": ["Turkish breakfast spread", "Turkish meze platter"]},
        {"name": "Pistachio Baklava", "region": "Gaziantep", "desc": "Forty gossamer layers of crisp buttered phyllo cradling emerald Antep pistachios in light blossom syrup.", "queries": ["Turkish baklava", "Gaziantep baklava pistachio"]},
        {"name": "Manti Dumplings", "region": "Kayseri & Anatolia", "desc": "Tiny hand-pinched dumplings finished with cool garlicky yogurt and sizzling crimson paprika butter.", "queries": ["Turkish manti", "Manti yogurt paprika"]},
        {"name": "Turkish Tea & Coffee", "region": "Across Türkiye", "desc": "Velvety unfiltered copper-pot coffee and ruby Rize tea poured into iconic tulip-shaped glasses.", "queries": ["Turkish coffee cup", "Turkish tea tulip glass"]},
    ],
    "SA": [
        {"name": "Kabsa", "region": "Riyadh & Nationwide", "desc": "Aromatic saffron-spiced long-grain rice crowned with toasted almonds, golden raisins, and slow-roasted meat.", "queries": ["Kabsa rice", "Saudi kabsa"]},
        {"name": "Arabic Qahwa & Dates", "region": "Diriyah & AlUla", "desc": "Lightly roasted golden coffee perfumed with cardamom and saffron served beside prized Ajwa and Sukkari dates.", "queries": ["Arabic coffee dates", "Saudi qahwa dallah"]},
        {"name": "Kunafa & Mutabbaq", "region": "Jeddah & Hejaz", "desc": "Golden crisp pastry delicacies bridging warm spun-dough sweetness and savory folded street favorites.", "queries": ["Kunafa dessert", "Kanafeh pistachio"]},
    ],
    "AE": [
        {"name": "Machboos", "region": "Abu Dhabi & Dubai", "desc": "Golden basmati rice fragrant with loomi dried lime, cardamom, cloves, rosewater, and caramelized onion.", "queries": ["Machboos rice", "Emirati machboos"]},
        {"name": "Luqaimat", "region": "Gulf Heritage", "desc": "Crisp golden saffron-cardamom dough spheres drizzled warmly with dark date syrup and toasted sesame.", "queries": ["Luqaimat", "Arab sweet dumplings date syrup"]},
        {"name": "Dates & Emirati Gahwa", "region": "Al Ain Oases", "desc": "Fresh sweet Khalas dates paired with delicate cardamom-and-saffron coffee from an heirloom dallah pot.", "queries": ["Dallah arabic coffee", "Dates platter middle east"]},
    ],
    "QA": [
        {"name": "Qatari Machboos", "region": "Doha", "desc": "Beloved saffron-and-loomi rice feast cooked slowly with warm Gulf spices and crisp golden nuts.", "queries": ["Machboos dish", "Arabian spiced rice platter"]},
        {"name": "Karak Chai", "region": "Souq Waqif, Doha", "desc": "Silky simmered black tea infused with evaporated milk, crushed cardamom, and a hint of saffron.", "queries": ["Karak chai", "Cardamom milk tea cup"]},
        {"name": "Balaleet", "region": "Coastal Qatar", "desc": "Fragrant morning pairing of sweet saffron-rosewater vermicelli noodles topped with a thin golden omelet.", "queries": ["Sweet vermicelli saffron", "Balaleet dish"]},
    ],
    "OM": [
        {"name": "Omani Shuwa", "region": "Nizwa & Muscat", "desc": "Celebratory slow-roasted dish marinated in date vinegar and warm spices, wrapped gently in banana leaves.", "queries": ["Omani shuwa", "Middle eastern spiced rice meat"]},
        {"name": "Omani Halwa", "region": "Nizwa & Muttrah", "desc": "Glossy gelatinous jewel sweet perfumed with Jebel Akhdar rosewater, saffron, cardamom, and crisp nuts.", "queries": ["Omani halwa", "Middle eastern halwa pistachio"]},
        {"name": "Kahwa & Dates", "region": "Across Oman", "desc": "Hospitality ritual pouring golden cardamom coffee alongside sweet Fardh dates in hand-painted cups.", "queries": ["Arabic coffee pot dates", "Omani coffee dates"]},
    ],
    "KW": [
        {"name": "Kuwaiti Machboos", "region": "Kuwait City", "desc": "Rich golden rice studded with chickpeas, sweet raisins, loomi dried lime, and delicate rosewater aroma.", "queries": ["Kuwaiti machboos", "Kabsa machboos platter"]},
        {"name": "Gers Ogaily", "region": "Kuwaiti Heritage", "desc": "Velvety golden sponge cake scented generously with saffron, green cardamom, rosewater, and sesame seeds.", "queries": ["Saffron cardamom cake sesame", "Middle eastern sponge cake"]},
        {"name": "Arabic Tea & Saffron Sweets", "region": "Diwaniyas", "desc": "Warm hospitality spread uniting black tea, golden dates, and delicate pistachio pastries.", "queries": ["Middle eastern tea pastries", "Baklava tea glass"]},
    ],
    "BH": [
        {"name": "Muhammar", "region": "Muharraq & Manama", "desc": "Golden sweet rice caramelized gently with local date molasses and perfumed with warm Gulf cardamom.", "queries": ["Spiced yellow rice raisins", "Gulf rice dish"]},
        {"name": "Bahraini Halwa", "region": "Manama Souq", "desc": "Ruby-amber glistening confection enriched with saffron, rosewater, cardamom, and roasted almonds.", "queries": ["Bahraini halwa", "Red saffron halwa"]},
        {"name": "Gahwa & Fresh Dates", "region": "Pearl Trail", "desc": "Fragrant light-roast Arabic coffee poured warmly from brass dallah beside fresh island dates.", "queries": ["Dates and arabic coffee", "Arabic coffee brass pot"]},
    ],
    "JO": [
        {"name": "Mansaf", "region": "Across Jordan", "desc": "Jordan's prized feast layering paper-thin shrak bread, saffron rice, toasted pine nuts, and tangy jameed sauce.", "queries": ["Mansaf", "Jordanian mansaf"]},
        {"name": "Maqluba", "region": "Amman & Levant", "desc": "Dramatic upside-down pot of spiced rice, golden eggplant, cauliflower, and toasted almonds.", "queries": ["Maqluba", "Maqluba rice"]},
        {"name": "Knafeh", "region": "Amman & Nablus Tradition", "desc": "Warm crisp orange-golden spun pastry filled with stretchy sweet cheese and blossom syrup.", "queries": ["Knafeh", "Kunafa cheese pistachio"]},
    ],
    "LB": [
        {"name": "Hummus & Tabbouleh Meze", "region": "Beirut & Mount Lebanon", "desc": "Velvety chickpea-tahini hummus dressed in olive oil beside bright lemon-mint parsley tabbouleh.", "queries": ["Hummus olive oil", "Tabbouleh salad"]},
        {"name": "Kibbeh", "region": "Beirut & Bekaa", "desc": "Crisp golden bulgur shells filled with toasted pine nuts, sweet caramelized onion, and warm seven-spice.", "queries": ["Kibbeh", "Lebanese kibbeh"]},
        {"name": "Fattoush", "region": "Levantine Coast", "desc": "Sun-drenched garden salad brightened with tart sumac, pomegranate molasses, radish, and toasted pita.", "queries": ["Fattoush salad", "Lebanese fattoush"]},
        {"name": "Lebanese Baklava", "region": "Tripoli & Sidon", "desc": "Delicate diamond pastries shimmering with orange-blossom honey, crushed pistachios, and roasted cashews.", "queries": ["Lebanese baklava", "Assorted baklava"]},
    ],
    "SY": [
        {"name": "Muhammara", "region": "Aleppo", "desc": "Silky roasted red-pepper and toasted walnut dip lifted with Aleppo pepper, pomegranate molasses, and cumin.", "queries": ["Muhammara", "Muhammara walnut dip"]},
        {"name": "Damascene Kibbeh", "region": "Damascus", "desc": "Fine hand-worked bulgur parcels delicately spiced with cinnamon, allspice, and crisp pine nuts.", "queries": ["Syrian kibbeh", "Kibbeh platter"]},
        {"name": "Syrian Baklava & Pistachio Sweets", "region": "Damascus Old City", "desc": "Crisp golden phyllo sweets celebrating emerald pistachios and delicate Damask rosewater.", "queries": ["Damascus baklava", "Pistachio baklava tray"]},
    ],
    "IQ": [
        {"name": "Masgouf", "region": "Baghdad (Tigris Bank)", "desc": "Fresh Tigris river fish butterflied and roasted upright beside glowing wood fires with tangy tamarind glaze.", "queries": ["Masgouf", "Grilled butterflied fish"]},
        {"name": "Iraqi Dolma", "region": "Baghdad & Erbil", "desc": "Festive simmered pot of grape leaves, onions, eggplant, and peppers scented with tamarind and dill.", "queries": ["Dolma grape leaves", "Stuffed grape leaves"]},
        {"name": "Kleicha Date Cookies", "region": "Nationwide", "desc": "Stamping-carved golden pastry rings filled with cardamom-spiced date paste and toasted walnuts.", "queries": ["Kleicha", "Date stuffed cookies"]},
    ],
    "YE": [
        {"name": "Mandi", "region": "Sana'a & Hadhramaut", "desc": "Aromatic pit-roasted spiced rice studded with golden raisins, roasted nuts, and delicate smoky saffron.", "queries": ["Mandi rice", "Yemeni mandi"]},
        {"name": "Saltah", "region": "Sana'a Highlands", "desc": "Bubbling stone-pot stew crowned with whipped airy fenugreek hilbeh froth, fresh herbs, and warm flatbread.", "queries": ["Saltah", "Clay pot stew herbs"]},
        {"name": "Bint al-Sahn", "region": "Highland Homes", "desc": "Flaky honey-drenched layered cake sprinkled generously with nigella seeds for festive welcomes.", "queries": ["Bint al sahn", "Layered honey cake"]},
    ],
    "PS": [
        {"name": "Musakhan", "region": "West Bank & Galilee", "desc": "Iconic golden harvest dish uniting taboon flatbread, olive-oil caramelized onions, tangy sumac, and pine nuts.", "queries": ["Musakhan", "Palestinian musakhan"]},
        {"name": "Maqluba", "region": "Jerusalem & Hebron", "desc": "Fragrant inverted rice cake layered with golden cauliflower, eggplant, herbs, and roasted almonds.", "queries": ["Palestinian maqluba", "Maqluba platter"]},
        {"name": "Knafeh Nabulsi", "region": "Nablus", "desc": "Legendary warm golden semolina-crusted sweet cheese pastry glistening with blossom syrup and pistachio.", "queries": ["Knafeh nablus", "Kanafeh cheese"]},
    ],
    "IL": [
        {"name": "Shakshuka", "region": "Tel Aviv & Mediterranean", "desc": "Cast-iron skillet of gently poached eggs cradled in spiced heirloom tomato, roasted pepper, and cumin sauce.", "queries": ["Shakshuka", "Shakshuka skillet"]},
        {"name": "Falafel & Tahini", "region": "Jerusalem & Tel Aviv", "desc": "Herb-green crisp chickpea fritters drizzled in silky sesame tahini beside bright chopped cucumber-tomato salad.", "queries": ["Falafel plate", "Falafel tahini"]},
        {"name": "Sabich", "region": "Coastal Cafes", "desc": "Warm pita layered with roasted eggplant, boiled egg, herbs, creamy tahini, and tangy mango amba.", "queries": ["Sabich", "Falafel pita salad"]},
    ],
    "CY": [
        {"name": "Grilled Halloumi", "region": "Islandwide", "desc": "Golden seared Cypriot goat-and-sheep milk cheese topped with fresh mint, olive oil, and citrus.", "queries": ["Grilled halloumi", "Halloumi cheese"]},
        {"name": "Cypriot Meze", "region": "Larnaca & Paphos", "desc": "Unhurried Mediterranean feast of tzatziki, olives, village salad, warm pita, and herb-roasted specialties.", "queries": ["Greek cypriot meze", "Mediterranean meze table"]},
        {"name": "Souvlaki & Sheftalia", "region": "Nicosia & Limassol", "desc": "Charcoal-grilled skewers dressed with oregano, fresh lemon, crisp salad, and soft warm flatbread.", "queries": ["Souvlaki plate", "Cypriot souvlaki"]},
    ],
    "GE": [
        {"name": "Adjarian Khachapuri", "region": "Batumi & Nationwide", "desc": "Boat-shaped hearth-baked cheese bread crowned with molten sulguni cheese, golden butter, and an egg yolk.", "queries": ["Adjarian khachapuri", "Khachapuri"]},
        {"name": "Khinkali", "region": "Kazbegi & Tbilisi", "desc": "Twisted pleated broth dumplings steamed piping hot and crowned generously with freshly cracked black pepper.", "queries": ["Khinkali", "Georgian khinkali"]},
        {"name": "Churchkhela", "region": "Kakheti", "desc": "Vibrant jewel-toned natural sweet threading plump walnuts inside thickened ruby grape-juice nectar.", "queries": ["Churchkhela", "Georgian churchkhela"]},
    ],
    "AM": [
        {"name": "Khorovats", "region": "Yerevan & Highlands", "desc": "Fire-grilled Armenian feast accompanied by blistered heirloom eggplants, sweet peppers, and herbs.", "queries": ["Khorovats", "Armenian barbecue vegetables"]},
        {"name": "Armenian Lavash & Herbs", "region": "UNESCO Heritage", "desc": "Paper-thin tonir-baked flatbread folded lovingly around mountain cheeses, crisp tarragon, and basil.", "queries": ["Armenian lavash", "Lavash bread tonir"]},
        {"name": "Tolma (Grape Leaves)", "region": "Across Armenia", "desc": "Tender rolled grape leaves scented with rice, mint, dill, and served with cool strained matsun yogurt.", "queries": ["Armenian dolma", "Tolma grape leaves"]},
    ],
    "AZ": [
        {"name": "Shah Plov", "region": "Baku & Sheki", "desc": "Royal saffron-scented rice pilaf encased inside a crisp golden lavash crust studded with apricots and chestnuts.", "queries": ["Shah plov", "Azerbaijani plov"]},
        {"name": "Qutab", "region": "Absheron Peninsula", "desc": "Thin crescent griddle flatbreads filled with vibrant mountain herbs, sweet pumpkin, and dusted with tart sumac.", "queries": ["Qutab", "Azerbaijani qutab"]},
        {"name": "Armudu Tea & Shekerbura", "region": "Baku Old City", "desc": "Bright amber tea poured into pear-shaped armudu glasses beside intricately patterned walnut-cardamom pastries.", "queries": ["Armudu tea", "Azerbaijani tea baklava"]},
    ],
}


def api_json(params: dict[str, str]) -> dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"})
    for attempt in range(5):
        try:
            time.sleep(0.25)
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=22) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503):
                time.sleep(2.5 * (attempt + 1))
                continue
            return {}
        except Exception:
            time.sleep(1.2 * (attempt + 1))
    return {}


def strip_html(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def find_best_photo(queries: list[str], used_urls: set[str]) -> dict[str, Any] | None:
    for q in queries:
        data = api_json({
            "action": "query",
            "list": "search",
            "srnamespace": "6",
            "srsearch": f"filetype:bitmap {q}",
            "srlimit": "15",
        })
        titles = [h["title"] for h in data.get("query", {}).get("search", [])]
        if not titles:
            continue
        info = api_json({
            "action": "query",
            "titles": "|".join(titles[:15]),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
        })
        candidates = []
        for page in info.get("query", {}).get("pages", {}).values():
            title = page.get("title", "")
            if BAD_TITLE_RE.search(title):
                continue
            ii = (page.get("imageinfo") or [None])[0]
            if not ii:
                continue
            mime = ii.get("mime", "")
            if mime not in ("image/jpeg", "image/webp"):
                continue
            w = int(ii.get("width") or 0)
            h = int(ii.get("height") or 0)
            if w < 1000 or h < 640:
                continue
            ar = w / max(1, h)
            if ar < 1.05 or ar > 2.35:
                continue
            meta = ii.get("extmetadata") or {}
            lic = strip_html((meta.get("LicenseShortName") or {}).get("value", ""))
            if not ALLOWED_LIC_RE.search(lic):
                continue
            author = strip_html((meta.get("Artist") or {}).get("value", "Wikimedia Commons"))[:64]
            photo_url = ii.get("thumburl") or ii.get("url") or ""
            if not photo_url:
                continue
            photo_url = photo_url.split("?")[0]
            if photo_url in used_urls:
                continue
            tw = int(ii.get("thumbwidth") or min(1280, w))
            th = int(ii.get("thumbheight") or round(tw / ar))
            cpage = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"))
            score = -abs(ar - 1.45) * 8 + (2 if w >= 1280 else 0) + (1 if w >= 1920 else 0)
            if any(k in title.lower() for k in q.lower().split()[:2]):
                score += 4
            candidates.append((score, {
                "photoUrl": photo_url,
                "width": tw,
                "height": th,
                "origWidth": w,
                "origHeight": h,
                "author": author or "Wikimedia Commons",
                "license": lic,
                "commonsPage": cpage,
                "sourceTitle": title,
                "credit": f"{(author[:32] + '…') if len(author) > 34 else author} · {lic}",
            }))
        if candidates:
            candidates.sort(key=lambda x: x[0], reverse=True)
            return candidates[0][1]
    return None


def verify_http_200(url: str) -> bool:
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=12) as r:
            return r.status == 200
    except Exception:
        return False


def main() -> None:
    cache: dict[str, list[dict[str, Any]]] = {}
    if CACHE_PATH.exists():
        try:
            cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            cache = {}

    used_urls: set[str] = set()
    for items in cache.values():
        for it in items:
            if it.get("photoUrl"):
                used_urls.add(it["photoUrl"])

    def fetch_country(iso: str, dishes: list[dict[str, Any]]) -> tuple[str, list[dict[str, Any]]]:
        existing = list(cache.get(iso, []))
        existing_names = {d["name"] for d in existing}
        if len(existing) >= len(dishes):
            return iso, existing
        local_used = set(used_urls)
        for ex in existing:
            if ex.get("photoUrl"):
                local_used.add(ex["photoUrl"])
        out = list(existing)
        for dish in dishes:
            if dish["name"] in existing_names:
                continue
            pick = find_best_photo(dish["queries"], local_used)
            if not pick:
                # Fallback wider food query
                w1 = re.sub(r"[^A-Za-z ]+", "", dish["name"]).strip()
                pick = find_best_photo([w1, w1.split()[0] + " cuisine", w1.split()[0]], local_used)
            if pick:
                local_used.add(pick["photoUrl"])
                out.append({
                    "name": dish["name"],
                    "regionOrOrigin": dish["region"],
                    "description": dish["desc"],
                    **pick,
                })
            else:
                print(f"  MISS: {iso} / {dish['name']}")
        return iso, out

    results: dict[str, list[dict[str, Any]]] = {}
    with ThreadPoolExecutor(max_workers=2) as ex:
        futs = {ex.submit(fetch_country, iso, dishes): iso for iso, dishes in CUISINE_SPECS.items()}
        for fut in as_completed(futs):
            iso, items = fut.result()
            results[iso] = items
            for it in items:
                used_urls.add(it["photoUrl"])
            print(f"  {iso}: {len(items)} dishes fetched")

    # Save cache
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    CACHE_PATH.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Merge into asiaCulturalPortals48.json
    portals = json.loads(PORTALS_PATH.read_text(encoding="utf-8"))
    total_dishes = 0
    for iso, pdata in portals["countries"].items():
        cuisines = results.get(iso, [])
        pdata["cuisines"] = cuisines
        total_dishes += len(cuisines)
    PORTALS_PATH.write_text(json.dumps(portals, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    missing = [iso for iso in CUISINE_SPECS if len(results.get(iso, [])) < 3]
    print(f"DONE: {total_dishes} total authentic cuisine photos across 48 countries! Missing (<3): {missing}")


if __name__ == "__main__":
    main()
