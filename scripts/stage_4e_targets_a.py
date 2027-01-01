"""Distinct landmark replacement targets (AE -> KR) for all duplicate slots."""

TARGETS_A: dict[str, dict[str, tuple[str, list[str]]]] = {
    "AE": {
        "E1": ("Sheikh Zayed Grand Mosque, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates", ["Sheikh Zayed Grand Mosque exterior Abu Dhabi", "Sheikh Zayed Mosque Abu Dhabi reflecting pool"]),
        "E2": ("Louvre Abu Dhabi, Abu Dhabi, Abu Dhabi Emirate, United Arab Emirates", ["Louvre Abu Dhabi dome exterior", "Louvre Abu Dhabi Saadiyat Island"]),
        "E4": ("Jebel Hafeet Ridge, Al Ain, Abu Dhabi Emirate, United Arab Emirates", ["Jebel Hafeet Al Ain landscape", "Jebel Hafeet mountain Abu Dhabi"]),
    },
    "AF": {
        "E2": ("Band-e Amir Lakes, Bamyan, Bamyan Province, Afghanistan", ["Band-e Amir National Park lakes Afghanistan", "Band-e Amir blue lake Afghanistan"]),
        "E3": ("Buddha Niches of Bamiyan, Bamyan, Bamyan Province, Afghanistan", ["Bamiyan cliffs Afghanistan", "Bamiyan Valley landscape Afghanistan"]),
        "E4": ("Shahr-e Gholghola, Bamyan, Bamyan Province, Afghanistan", ["Shahr-e Gholghola Bamyan", "Bamiyan citadel ruins Afghanistan"]),
    },
    "AM": {
        "E3": ("Noravank Monastery, Areni, Vayots Dzor Province, Armenia", ["Noravank monastery Armenia cliffs", "Noravank Vayots Dzor"]),
        "E4": ("Geghard Monastery, Goght, Kotayk Province, Armenia", ["Geghard monastery Armenia exterior", "Geghard Kotayk"]),
    },
    "AZ": {
        "E1": ("Maiden Tower, Baku, Baku City, Azerbaijan", ["Maiden Tower Baku exterior", "Qiz Qalasi Baku"]),
        "E2": ("Gobustan Rock Plateau, Gobustan, Garadagh District, Azerbaijan", ["Gobustan National Park Azerbaijan landscape", "Gobustan rocks Azerbaijan"]),
        "E3": ("Flame Towers, Baku, Baku City, Azerbaijan", ["Flame Towers Baku evening", "Flame Towers Baku skyline"]),
        "E4": ("Khinalug Alpine Village, Quba, Quba District, Azerbaijan", ["Khinalug village Azerbaijan mountains", "Xinaliq Quba Azerbaijan"]),
    },
    "BD": {
        "V1": ("Kantajew Temple, Dinajpur, Rangpur Division, Bangladesh", ["Kantajew Temple Dinajpur", "Kantaji Temple Bangladesh"]),
        "E0": ("Sixty Dome Mosque Precinct, Bagerhat, Khulna Division, Bangladesh", ["Nine Dome Mosque Bagerhat", "Khan Jahan Ali Mosque Bagerhat"]),
        "E1": ("Sundarbans Mangrove River, Satkhira, Khulna Division, Bangladesh", ["Sundarbans Bangladesh river mangrove", "Sundarbans forest Bangladesh"]),
        "E2": ("Panam City Heritage Lane, Sonargaon, Dhaka Division, Bangladesh", ["Panam Nagar Sonargaon Bangladesh", "Panam City Sonargaon"]),
        "E3": ("Mahasthangarh Citadel, Bogura, Rajshahi Division, Bangladesh", ["Mahasthangarh Bogra Bangladesh", "Mahasthangarh ruins Bangladesh"]),
    },
    "BH": {
        "V0": ("Qal'at al-Bahrain, Karbabad, Capital Governorate, Bahrain", ["Qal'at al-Bahrain fort", "Bahrain Fort sunset"]),
        "E1": ("Bahrain World Trade Center, Manama, Capital Governorate, Bahrain", ["Bahrain World Trade Center Manama", "Bahrain WTC towers"]),
        "E2": ("Al Khamis Mosque, Manama, Capital Governorate, Bahrain", ["Al Khamis Mosque Bahrain", "Khamis Mosque Bahrain"]),
        "E3": ("Bahrain National Museum, Manama, Capital Governorate, Bahrain", ["Bahrain National Museum exterior Manama", "Bahrain National Museum building"]),
    },
    "BN": {
        "V2": ("Jame' Asr Hassanil Bolkiah Mosque, Bandar Seri Begawan, Brunei-Muara District, Brunei", ["Jame' Asr Hassanil Bolkiah Mosque exterior", "Jame Asr mosque Brunei"]),
        "E1": ("Ulu Temburong Rainforest, Bangar, Temburong District, Brunei", ["Ulu Temburong National Park canopy", "Temburong rainforest Brunei"]),
        "E2": ("Royal Regalia Museum, Bandar Seri Begawan, Brunei-Muara District, Brunei", ["Royal Regalia Museum Brunei exterior", "Royal Regalia building Bandar Seri Begawan"]),
        "E3": ("Tasek Lama Waterfall, Bandar Seri Begawan, Brunei-Muara District, Brunei", ["Tasek Lama waterfall Brunei", "Tasek Lama park Bandar Seri Begawan"]),
        "E4": ("Sultan Haji Omar Ali Saifuddien Bridge, Bandar Seri Begawan, Brunei-Muara District, Brunei", ["Sultan Haji Omar Ali Saifuddien Bridge Brunei", "Temburong Bridge Brunei"]),
    },
    "BT": {
        "SP": ("Paro Taktsang Monastery, Paro, Paro District, Bhutan", ["Paro Taktsang Tiger's Nest Bhutan", "Taktsang Palphug Monastery Bhutan"]),
        "E2": ("Buddha Dordenma Statue, Thimphu, Thimphu District, Bhutan", ["Buddha Dordenma Thimphu Bhutan", "Buddha Dordenma statue"]),
        "E3": ("Kyichu Lhakhang, Paro, Paro District, Bhutan", ["Kyichu Lhakhang Paro Bhutan", "Kyichu temple Bhutan"]),
        "E4": ("Trongsa Dzong, Trongsa, Trongsa District, Bhutan", ["Trongsa Dzong Bhutan", "Trongsa fortress valley"]),
    },
    "CN": {
        "E2": ("Summer Palace, Beijing, Beijing Municipality, China", ["Summer Palace Kunming Lake Beijing", "Long Corridor Summer Palace Beijing"]),
        "E3": ("Terracotta Army Museum, Xi'an, Shaanxi Province, China", ["Xi'an City Wall China", "Giant Wild Goose Pagoda Xi'an"]),
        "E4": ("Zhangjiajie Sandstone Pillars, Zhangjiajie, Hunan Province, China", ["Zhangjiajie National Forest Park pillars", "Wulingyuan Zhangjiajie"]),
    },
    "CY": {
        "E1": ("Paphos Archaeological Park, Paphos, Paphos District, Cyprus", ["Tombs of the Kings Paphos Cyprus", "Paphos Archaeological Park Cyprus"]),
        "E4": ("Hala Sultan Tekke, Larnaca, Larnaca District, Cyprus", ["Hala Sultan Tekke Cyprus", "Hala Sultan Tekke mosque Larnaca"]),
    },
    "GE": {
        "SP": ("Narikala Fortress, Tbilisi, Tbilisi City, Georgia", ["Narikala Fortress Tbilisi", "Tbilisi Old Town Narikala"]),
        "E1": ("Vardzia Cave Monastery, Aspindza, Samtskhe-Javakheti, Georgia", ["Vardzia cave monastery Georgia", "Vardzia cliffs Georgia"]),
        "E2": ("Ananuri Fortress Complex, Ananuri, Mtskheta-Mtianeti, Georgia", ["Ananuri castle Georgia", "Ananuri fortress reservoir"]),
        "E3": ("Svetitskhoveli Cathedral, Mtskheta, Mtskheta-Mtianeti, Georgia", ["Svetitskhoveli Cathedral Mtskheta", "Jvari Monastery Mtskheta"]),
    },
    "ID": {
        "E1": ("Bromo Tengger Caldera, Probolinggo, East Java, Indonesia", ["Mount Bromo sunrise Indonesia", "Bromo Tengger Semeru landscape"]),
        "E3": ("Padar Island Bay, Labuan Bajo, East Nusa Tenggara, Indonesia", ["Padar Island Komodo Indonesia", "Padar Island ridge"]),
        "E4": ("Tegalalang Rice Terraces, Ubud, Bali, Indonesia", ["Tegalalang rice terraces Bali", "Jatiluwih rice terraces Bali"]),
    },
    "IL": {
        "V1": ("Masada Fortress Plateau, Tamar, Southern District, Israel", ["Masada fortress Israel Dead Sea", "Masada plateau cliff"]),
        "E0": ("Bahá'í Gardens, Haifa, Haifa District, Israel", ["Bahai Gardens Haifa terraces", "Shrine of the Bab Haifa"]),
        "E1": ("Caesarea Roman Aqueduct, Caesarea, Haifa District, Israel", ["Caesarea aqueduct beach Israel", "Roman aqueduct Caesarea"]),
        "E2": ("Dead Sea Mineral Shore, Ein Bokek, Southern District, Israel", ["Dead Sea salt formations Israel", "Dead Sea coast Ein Bokek"]),
        "E3": ("White City Architecture, Tel Aviv, Tel Aviv District, Israel", ["Tel Aviv skyline beach", "Tel Aviv Bauhaus building"]),
        "E4": ("Ein Gedi Canyon Oasis, Ein Gedi, Southern District, Israel", ["Ein Gedi waterfall canyon Israel", "Ein Gedi nature reserve"]),
    },
    "IN": {
        "V0": ("Vittala Temple Stone Chariot, Hampi, Karnataka, India", ["Hampi stone chariot Vittala", "Vittala Temple Hampi Karnataka"]),
        "E1": ("Brihadeeswarar Temple, Thanjavur, Tamil Nadu, India", ["Brihadeeswarar Temple Thanjavur", "Brihadisvara Temple Tanjore"]),
        "E2": ("Qutub Minar, New Delhi, Delhi, India", ["Qutub Minar Delhi exterior", "Qutb Minar complex Delhi"]),
        "E3": ("Hawa Mahal, Jaipur, Rajasthan, India", ["Hawa Mahal Jaipur facade", "Hawa Mahal Rajasthan"]),
        "E4": ("Victoria Memorial, Kolkata, West Bengal, India", ["Victoria Memorial Kolkata exterior", "Victoria Memorial reflection Kolkata"]),
    },
    "IQ": {
        "V2": ("Great Ziggurat of Ur, Nasiriyah, Dhi Qar Governorate, Iraq", ["Great Ziggurat of Ur Iraq", "Ziggurat of Ur"]),
        "E0": ("Erbil Citadel, Erbil, Erbil Governorate, Iraq", ["Erbil Citadel Iraq", "Citadel of Erbil"]),
        "E1": ("Ishtar Gate Ruins of Babylon, Hillah, Babil Governorate, Iraq", ["Babylon ruins Iraq", "Babylon archaeological site Iraq"]),
        "E2": ("Amedi Hilltop Town, Amedi, Duhok Governorate, Iraq", ["Amedi Kurdistan Iraq", "Amadiya Duhok"]),
        "E3": ("Gali Ali Beg Waterfall, Rawanduz, Erbil Governorate, Iraq", ["Gali Ali Beg waterfall Iraq", "Rawanduz canyon Iraq"]),
    },
    "IR": {
        "V2": ("Persepolis Royal Terrace, Marvdasht, Fars Province, Iran", ["Persepolis columns Iran", "Persepolis ruins Fars"]),
        "E1": ("Nasir al-Mulk Mosque, Shiraz, Fars Province, Iran", ["Nasir al-Mulk Mosque Shiraz exterior", "Shah Cheragh Shiraz"]),
        "E2": ("Azadi Tower, Tehran, Tehran Province, Iran", ["Azadi Tower Tehran", "Azadi Square Tehran"]),
        "E4": ("Fin Garden, Kashan, Isfahan Province, Iran", ["Fin Garden Kashan Iran", "Bagh-e Fin Kashan"]),
    },
    "JO": {
        "E0": ("Jerash Oval Plaza, Jerash, Jerash Governorate, Jordan", ["Jerash Roman ruins Oval Plaza", "Jerash columns Jordan"]),
        "E2": ("Ajloun Castle, Ajloun, Ajloun Governorate, Jordan", ["Ajloun Castle Jordan", "Qal'at ar-Rabad Ajloun"]),
        "E3": ("Amman Citadel, Amman, Amman Governorate, Jordan", ["Amman Citadel Temple of Hercules", "Amman Citadel Jordan"]),
        "E4": ("Dead Sea Coastline, Sweimeh, Balqa Governorate, Jordan", ["Dead Sea Jordan coast", "Dead Sea salt Jordan"]),
    },
    "JP": {
        "V1": ("Todai-ji Great Buddha Hall, Nara, Nara Prefecture, Japan", ["Todai-ji Daibutsuden Nara", "Todai-ji temple exterior Nara"]),
    },
    "KG": {
        "E0": ("Lake Issyk-Kul Shore, Cholpon-Ata, Issyk-Kul Region, Kyrgyzstan", ["Issyk-Kul lake mountains Kyrgyzstan", "Issyk Kul shore"]),
        "E1": ("Jeti-Ögüz Red Cliffs, Jeti-Ögüz, Issyk-Kul Region, Kyrgyzstan", ["Jeti-Oguz Seven Bulls Kyrgyzstan", "Jeti Oguz red rocks"]),
        "E4": ("Tash Rabat Caravanserai, At-Bashy, Naryn Region, Kyrgyzstan", ["Tash Rabat Kyrgyzstan", "Tash Rabat caravanserai"]),
    },
    "KH": {
        "SP": ("Preah Vihear Temple, Choam Ksant, Preah Vihear Province, Cambodia", ["Preah Vihear temple Cambodia", "Preah Vihear cliff"]),
        "V0": ("Beng Mealea Ruins, Svay Leu, Siem Reap Province, Cambodia", ["Beng Mealea temple Cambodia", "Beng Mealea ruins"]),
        "V1": ("Royal Palace of Phnom Penh, Phnom Penh, Phnom Penh Municipality, Cambodia", ["Royal Palace Phnom Penh Cambodia", "Silver Pagoda Phnom Penh"]),
        "V2": ("Koh Ker Temple Pyramid, Srayang, Preah Vihear Province, Cambodia", ["Koh Ker pyramid Cambodia", "Prasat Thom Koh Ker"]),
        "E3": ("Baphuon Temple, Siem Reap, Siem Reap Province, Cambodia", ["Baphuon temple Angkor", "Baphuon Siem Reap"]),
        "E4": ("Neak Pean Island Shrine, Siem Reap, Siem Reap Province, Cambodia", ["Neak Pean Angkor", "Preah Khan temple Angkor"]),
    },
    "KP": {
        "V0": ("Pyongyang Grand Theatre, Pyongyang, Pyongyang Municipality, North Korea", ["Grand People's Study House Pyongyang", "Mansu Hill Pyongyang"]),
        "V1": ("Ryongwang Pavilion, Pyongyang, Pyongyang Municipality, North Korea", ["Taedong Gate Pyongyang", "Ryongwang Pavilion Pyongyang"]),
        "E1": ("Mount Myohyang Valley, Hyangsan, North Pyongan Province, North Korea", ["Mount Myohyang North Korea", "Myohyangsan mountains"]),
        "E4": ("Pohyon Temple, Hyangsan, North Pyongan Province, North Korea", ["Pohyon Temple North Korea", "Bohyon temple Myohyang"]),
    },
    "KR": {
        "V1": ("Seongsan Ilchulbong Peak, Seogwipo, Jeju Province, South Korea", ["Seongsan Ilchulbong Jeju", "Sunrise Peak Jeju"]),
        "E2": ("Suwon Hwaseong Fortress, Suwon, Gyeonggi Province, South Korea", ["Hwaseong Fortress Suwon", "Suwon Hwaseong wall"]),
    },
}
