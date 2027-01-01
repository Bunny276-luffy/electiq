"""Distinct landmark replacement targets (KW -> YE) for all duplicate slots."""

TARGETS_B: dict[str, dict[str, tuple[str, list[str]]]] = {
    "KW": {
        "SP": ("Kuwait Towers, Kuwait City, Al Asimah Governorate, Kuwait", ["Kuwait Towers skyline", "Kuwait Towers bay"]),
        "E2": ("Sheikh Jaber Cultural Centre, Kuwait City, Al Asimah Governorate, Kuwait", ["Sheikh Jaber Al-Ahmad Cultural Centre", "Jaber Cultural Centre Kuwait"]),
        "E3": ("Seif Palace Clock Tower, Kuwait City, Al Asimah Governorate, Kuwait", ["Seif Palace Kuwait", "Al Hamra Tower Kuwait"]),
    },
    "KZ": {
        "V0": ("Big Almaty Lake, Almaty, Almaty Region, Kazakhstan", ["Big Almaty Lake Kazakhstan", "Bolshoe Almatinskoe lake"]),
        "V2": ("Kolsai Lakes, Saty, Almaty Region, Kazakhstan", ["Kolsai Lake Kazakhstan", "Kolsay Lakes Almaty"]),
        "E1": ("Ascension Cathedral, Almaty, Almaty City, Kazakhstan", ["Ascension Cathedral Almaty", "Zenkov Cathedral Almaty"]),
        "E3": ("Nur Alem Sphere Pavilion, Astana, Astana City, Kazakhstan", ["Nur Alem Astana Expo", "Palace of Peace and Reconciliation Astana"]),
    },
    "LA": {
        "E0": ("Wat Phou Sanctuary, Champasak, Champasak Province, Laos", ["Wat Phou Champasak Laos", "Vat Phou ruins Laos"]),
        "E1": ("Patuxai Victory Arch, Vientiane, Vientiane Prefecture, Laos", ["Patuxai Vientiane Laos", "Patuxay monument Vientiane"]),
        "E3": ("Pha Ngern Limestone Peak, Vang Vieng, Vientiane Province, Laos", ["Vang Vieng karst limestone mountains Laos", "Nam Song River Vang Vieng"]),
        "E4": ("Haw Phra Kaew Temple, Vientiane, Vientiane Prefecture, Laos", ["Haw Phra Kaew Vientiane", "Wat Si Saket Vientiane"]),
    },
    "LB": {
        "E3": ("Byblos Castle Harbor, Byblos, Mount Lebanon Governorate, Lebanon", ["Byblos Castle Lebanon", "Byblos harbor castle"]),
        "E4": ("Beiteddine Palace, Beiteddine, Mount Lebanon Governorate, Lebanon", ["Beiteddine Palace Lebanon", "Jeita Grotto river Lebanon"]),
    },
    "LK": {
        "E2": ("Temple of the Sacred Tooth, Kandy, Central Province, Sri Lanka", ["Temple of the Tooth Kandy", "Kandy Lake temple Sri Lanka"]),
        "E4": ("Pidurangala Rock Vista, Dambulla, Central Province, Sri Lanka", ["Adam's Peak Sri Lanka sunrise", "Dambulla cave temple exterior"]),
    },
    "MM": {
        "E2": ("U Bein Teak Bridge, Amarapura, Mandalay Region, Myanmar", ["U Bein Bridge Mandalay", "U Bein Bridge sunset Myanmar"]),
        "E3": ("Hsinbyume White Pagoda, Mingun, Sagaing Region, Myanmar", ["Hsinbyume Pagoda Mingun", "Mya Thein Tan Pagoda Myanmar"]),
    },
    "MN": {
        "E2": ("Gandantegchinlen Monastery, Ulaanbaatar, Ulaanbaatar Municipality, Mongolia", ["Gandantegchinlen Monastery Ulaanbaatar", "Gandan Monastery Mongolia"]),
        "E3": ("Khongoryn Els Sand Dunes, Sevrei, Ömnögovi Province, Mongolia", ["Khongoryn Els dunes Gobi", "Gobi sand dunes Mongolia"]),
        "E4": ("Khorgo Volcanic Crater, Tariat, Arkhangai Province, Mongolia", ["Terkhiin Tsagaan Lake Mongolia", "Khorgo volcano Mongolia"]),
    },
    "MV": {
        "SP": ("Old Friday Mosque, Malé, Kaafu Atoll, Maldives", ["Old Friday Mosque Male Maldives", "Hukuru Miskiy Male"]),
        "V0": ("Hulhumalé Mosque Dome, Hulhumalé, Kaafu Atoll, Maldives", ["Hulhumale beach lagoon Maldives", "Maldives aerial atoll reef"]),
        "E1": ("Baa Atoll Coral Reef, Eydhafushi, Baa Atoll, Maldives", ["Maldives atoll lagoon aerial", "Maldives coral island reef"]),
        "E2": ("Dhigurah Sandbank Lagoon, Dhigurah, Alif Dhaal Atoll, Maldives", ["Maldives sandbank turquoise sea", "Dhigurah island Maldives"]),
        "E3": ("Maafushi Coral Beach, Maafushi, Kaafu Atoll, Maldives", ["Maafushi beach Maldives", "Thulusdhoo Maldives lagoon"]),
        "E4": ("Utheemu Ganduvaru Timber Palace, Utheemu, Haa Alif Atoll, Maldives", ["Utheemu Ganduvaru Maldives", "Maldives island palm coast"]),
    },
    "MY": {
        "V0": ("Christ Church Melaka, Melaka, Malacca State, Malaysia", ["Christ Church Melaka", "Dutch Square Melaka"]),
        "V1": ("Kek Lok Si Temple, George Town, Penang, Malaysia", ["Kek Lok Si Temple Penang", "Kek Lok Si pagoda"]),
        "V2": ("Sultan Abdul Samad Building, Kuala Lumpur, Federal Territory, Malaysia", ["Sultan Abdul Samad Building Kuala Lumpur", "Merdeka Square Kuala Lumpur"]),
        "E2": ("Langkawi Sky Bridge, Langkawi, Kedah, Malaysia", ["Langkawi Sky Bridge Malaysia", "Langkawi mountains bay"]),
        "E4": ("Crystal Mosque Waterfront, Kuala Terengganu, Terengganu, Malaysia", ["Crystal Mosque Kuala Terengganu", "Floating Mosque Kuala Terengganu"]),
    },
    "NP": {
        "E2": ("Patan Durbar Square, Lalitpur, Bagmati Province, Nepal", ["Patan Durbar Square Nepal", "Krishna Mandir Patan"]),
        "E3": ("Nyatapola Temple, Bhaktapur, Bagmati Province, Nepal", ["Nyatapola Temple Bhaktapur", "Bhaktapur Durbar Square Nepal"]),
    },
    "OM": {
        "V0": ("Sultan Qaboos Grand Mosque, Muscat, Muscat Governorate, Oman", ["Sultan Qaboos Grand Mosque Muscat exterior", "Sultan Qaboos Mosque courtyard"]),
        "E0": ("Royal Opera House, Muscat, Muscat Governorate, Oman", ["Royal Opera House Muscat exterior", "Royal Opera House Oman"]),
        "E1": ("Bahla Oasis Fort, Bahla, Ad Dakhiliyah Governorate, Oman", ["Bahla Fort Oman", "Jabreen Castle Oman"]),
        "E3": ("Bimmah Sinkhole Lagoon, Qurayyat, Muscat Governorate, Oman", ["Bimmah Sinkhole Oman", "Wahiba Sands dunes Oman"]),
        "E4": ("Al Alam Palace, Muscat, Muscat Governorate, Oman", ["Al Alam Palace Muscat", "Al Mirani Fort Muscat"]),
    },
    "PH": {
        "V1": ("Mayon Volcano Cone, Legazpi, Albay, Philippines", ["Mayon Volcano Albay Philippines", "Mayon Volcano landscape"]),
        "E1": ("Calle Crisologo Heritage Lane, Vigan, Ilocos Sur, Philippines", ["Calle Crisologo Vigan", "Vigan heritage street"]),
        "E2": ("El Nido Limestone Lagoon, El Nido, Palawan, Philippines", ["El Nido Palawan limestone", "Bacuit Bay Palawan"]),
        "E3": ("Paoay Church, Paoay, Ilocos Norte, Philippines", ["Paoay Church Ilocos Norte", "San Agustin Paoay"]),
    },
    "PK": {
        "E3": ("Mohenjo-daro Ruins, Dokri, Sindh, Pakistan", ["Mohenjo-daro ruins Pakistan", "Mohenjo-daro stupa"]),
        "E4": ("Attabad Glacial Lake, Gojal, Gilgit-Baltistan, Pakistan", ["Attabad Lake Hunza Pakistan", "Attabad Lake Gilgit"]),
    },
    "PS": {
        "V2": ("Hisham's Palace Ruins, Jericho, Jericho Governorate, Palestine", ["Hisham's Palace Jericho", "Khirbat al-Mafjar Jericho"]),
        "E0": ("Mount of Temptation Monastery, Jericho, Jericho Governorate, Palestine", ["Monastery of the Temptation Jericho", "Mount of Temptation cliff"]),
        "E3": ("Qasr al-Basha Courtyard, Gaza City, Gaza Governorate, Palestine", ["Great Mosque of Gaza", "Old City Nablus Palestine"]),
        "E4": ("Wadi Qelt Desert Gorge, Jericho, Jericho Governorate, Palestine", ["Wadi Qelt desert canyon", "St George Monastery Wadi Qelt"]),
    },
    "QA": {
        "E0": ("National Museum of Qatar, Doha, Doha Municipality, Qatar", ["National Museum of Qatar Doha exterior", "National Museum of Qatar desert rose"]),
        "E1": ("Katara Cultural Village, Doha, Doha Municipality, Qatar", ["Katara Cultural Village Doha amphitheater", "Katara Mosque Doha"]),
        "E3": ("Khor Al Adaid Inland Sea, Mesaieed, Al Wakrah Municipality, Qatar", ["Khor Al Adaid Qatar dunes", "Sealine desert Qatar"]),
        "E4": ("Doha West Bay Skyline, Doha, Doha Municipality, Qatar", ["West Bay Doha skyline twilight", "Doha skyline Corniche"]),
    },
    "SA": {
        "E2": ("At-Turaif Mud-Brick Citadel, Diriyah, Riyadh Province, Saudi Arabia", ["At-Turaif Diriyah Saudi Arabia", "Diriyah mud brick ruins"]),
        "E3": ("Maraya Mirrored Hall, AlUla, Medina Province, Saudi Arabia", ["Maraya AlUla", "Elephant Rock AlUla"]),
        "E4": ("Al-Ahsa Palm Oasis, Al-Hofuf, Eastern Province, Saudi Arabia", ["Al-Ahsa oasis palm", "Qara mountain Al-Ahsa"]),
    },
    "SG": {
        "SP": ("Merlion Harborfront Park, Marina Bay, Central Region, Singapore", ["Merlion Marina Bay Singapore", "Helix Bridge Singapore"]),
        "E4": ("Sri Mariamman Temple, Chinatown, Central Region, Singapore", ["Sri Mariamman Temple Singapore", "National Gallery Singapore exterior"]),
    },
    "SY": {
        "E2": ("Marqab Coastal Castle, Baniyas, Tartus Governorate, Syria", ["Margat Castle Syria", "Qalaat al-Marqab"]),
        "E3": ("Saint Simeon Stylites Ruins, Darat Izza, Aleppo Governorate, Syria", ["Church of Saint Simeon Stylites Syria", "Qalaat Semaan Syria"]),
        "E4": ("Azm Palace Courtyard, Damascus, Damascus Governorate, Syria", ["Damascus Old City skyline", "Tekkiye Mosque Damascus"]),
    },
    "TH": {
        "E2": ("Wat Arun River Spire, Bangkok, Bangkok Metropolitan Region, Thailand", ["Wat Arun Bangkok exterior", "Wat Arun sunset Chao Phraya"]),
        "E3": ("Wat Phra That Doi Suthep, Chiang Mai, Chiang Mai Province, Thailand", ["Doi Suthep temple Chiang Mai", "Wat Phra That Doi Suthep"]),
        "E4": ("Railay Limestone Cliffs, Krabi, Krabi Province, Thailand", ["Railay Beach Krabi cliffs", "Phi Phi Islands limestone"]),
    },
    "TJ": {
        "E0": ("Hisor Historic Fortress, Hisor, Districts of Republican Subordination, Tajikistan", ["Hisor Fortress Tajikistan", "Hissar Fort gate Tajikistan"]),
        "E2": ("Khorog Pamir River Valley, Khorog, Gorno-Badakhshan, Tajikistan", ["Pamir Highway Tajikistan mountains", "Wakhan Valley Tajikistan"]),
        "E3": ("Sarazm Ancient Settlement, Panjakent, Sughd Region, Tajikistan", ["Seven Lakes Tajikistan Marguzor", "Haft Kul Tajikistan"]),
    },
    "TL": {
        "E0": ("Cristo Rei Headland, Dili, Dili Municipality, Timor-Leste", ["Cristo Rei Dili Timor-Leste", "Areia Branca Dili beach"]),
        "E1": ("Mount Ramelau Ridge, Hato Builico, Ainaro Municipality, Timor-Leste", ["Mount Ramelau Timor-Leste", "Tatamailau Timor-Leste"]),
        "E2": ("Atauro Island Coastline, Atauro, Dili Municipality, Timor-Leste", ["Atauro Island Timor-Leste", "Timor-Leste coast mountains"]),
    },
    "TM": {
        "SP": ("Arch of Neutrality, Ashgabat, Ashgabat City, Turkmenistan", ["Neutrality Monument Ashgabat", "Independence Monument Ashgabat"]),
        "V0": ("Kunya-Urgench Mausoleum, Kunya-Urgench, Dashoguz Region, Turkmenistan", ["Kunya-Urgench Turabeg Khanum", "Kutlug Timur Minaret Turkmenistan"]),
        "V2": ("Ancient Merv Sultan Sanjar Mausoleum, Bayramaly, Mary Region, Turkmenistan", ["Mausoleum of Sultan Sanjar Merv", "Ancient Merv Turkmenistan"]),
        "E1": ("Ertugrul Gazi Mosque, Ashgabat, Ashgabat City, Turkmenistan", ["Ertugrul Gazi Mosque Ashgabat", "Azadi Mosque Ashgabat"]),
        "E2": ("Kow Ata Underground Cave, Baherden, Ahal Region, Turkmenistan", ["Yangykala Canyon Turkmenistan", "Kopet Dag mountains Turkmenistan"]),
        "E3": ("Alem Cultural Center, Ashgabat, Ashgabat City, Turkmenistan", ["Ashgabat white marble buildings", "Wedding Palace Ashgabat"]),
        "E4": ("Dehistan Ancient Ruins, Madaw, Balkan Region, Turkmenistan", ["Dehistan Turkmenistan", "Mashad-i Misriyan Turkmenistan"]),
    },
    "TR": {
        "E0": ("Sumela Cliff Monastery, Maçka, Trabzon Province, Turkey", ["Sumela Monastery Trabzon", "Sumela cliff Turkey"]),
        "E2": ("Nemrut Dağ Summit Statues, Kahta, Adıyaman Province, Turkey", ["Mount Nemrut statues Turkey", "Nemrut Dagi Adiyaman"]),
        "E4": ("Blue Mosque Exterior, Istanbul, Istanbul Province, Turkey", ["Sultan Ahmed Mosque exterior Istanbul", "Blue Mosque Istanbul"]),
    },
    "UZ": {
        "E3": ("Kalyan Minaret and Mosque, Bukhara, Bukhara Region, Uzbekistan", ["Kalyan Minaret Bukhara", "Poi Kalyan Bukhara"]),
        "E4": ("Shah-i-Zinda Necropolis, Samarkand, Samarkand Region, Uzbekistan", ["Shah-i-Zinda Samarkand", "Shakhi Zinda Samarkand"]),
    },
    "VN": {
        "SP": ("Golden Bridge at Ba Na Hills, Da Nang, Da Nang Municipality, Vietnam", ["Golden Bridge Ba Na Hills Da Nang", "Ba Na Hills bridge Vietnam"]),
        "V0": ("Imperial City of Huế, Huế, Thừa Thiên Huế Province, Vietnam", ["Hue Imperial City gate Vietnam", "Meridian Gate Hue"]),
        "V1": ("Ban Gioc Waterfalls, Trung Khanh, Cao Bang Province, Vietnam", ["Ban Gioc Waterfall Vietnam", "Detian Ban Gioc falls"]),
        "V2": ("Mu Cang Chai Rice Terraces, Mu Cang Chai, Yen Bai Province, Vietnam", ["Mu Cang Chai rice terraces Vietnam", "Sapa rice terraces Vietnam"]),
        "E1": ("One Pillar Pagoda, Hanoi, Hanoi Municipality, Vietnam", ["Temple of Literature Hanoi", "Tran Quoc Pagoda Hanoi"]),
        "E4": ("Po Nagar Cham Towers, Nha Trang, Khanh Hoa Province, Vietnam", ["Po Nagar Nha Trang", "Po Klong Garai Vietnam"]),
    },
    "YE": {
        "E0": ("Shibam Mudbrick Towers, Shibam, Hadhramaut Governorate, Yemen", ["Shibam Hadhramaut Yemen", "Shibam skyscrapers Yemen"]),
        "E1": ("Shahara Stone Arch Bridge, Shaharah, Amran Governorate, Yemen", ["Shahara Bridge Yemen", "Shaharah stone bridge"]),
        "E4": ("Al-Saleh Grand Mosque, Sanaa, Sanaa Governorate, Yemen", ["Al-Saleh Mosque Sanaa", "Sanaa Old City skyline"]),
    },
}
