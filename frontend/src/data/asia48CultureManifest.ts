/**
 * ASIATICA // 48 — Culinary, Etiquette, Craft Simulator & Seasonal Climate Almanac
 * Powers View 03 (Living Traditions, Crafts & Festivals) and View 05 (Sensory Flavor-Wheel
 * & 12-Month Radial Climate Dial) for all 48 sovereign Asian nations.
 */

export interface FlavorWheelNode {
  label: string
  category: 'Dish' | 'Spice / Aroma' | 'Beverage'
  intensity: number // 0..100
  note: string
}

export interface CountryCultureManifest {
  iso2: string
  craftTitle: string
  craftPrompt: string
  etiquette: string[]
  climate12: [number, number, number, number, number, number, number, number, number, number, number, number]
  flavorWheel: FlavorWheelNode[]
  view04Summary: string
}

const DEFAULT_CLIMATE: Record<string, CountryCultureManifest['climate12']> = {
  'South Asia':     [85, 92, 82, 56, 38, 34, 36, 40, 58, 86, 94, 90],
  'East Asia':      [48, 55, 78, 92, 88, 66, 56, 58, 82, 95, 84, 52],
  'Southeast Asia': [92, 90, 82, 68, 58, 52, 52, 54, 56, 68, 84, 92],
  'Central Asia':   [32, 40, 62, 84, 95, 74, 54, 58, 92, 88, 56, 36],
  'West Asia':      [74, 80, 88, 82, 62, 40, 30, 32, 58, 84, 92, 80],
}

type CultTuple = [
  iso2: string,
  craftTitle: string,
  craftPrompt: string,
  dishes: [string, string, string],
  aromas: [string, string],
  drink: string,
  etiquette: [string, string, string],
  climate: CountryCultureManifest['climate12']
]

const RAW_CULT: CultTuple[] = [
  ['IN','Rani-ki-Vav Mandala & Jaali Studio','Spin concentric stone rings and tune symmetry spokes.',['Hyderabadi Biryani','Masala Dosa','Dal Makhani'],['Saffron & Cardamom','Smoked Clove'],'Masala Chai',['Remove footwear before entering temples & stepwells.','Use your right hand when sharing meals or offerings.','Dress modestly at sacred sites and respect photography signs.'],[86,92,78,52,36,34,38,44,62,88,95,90]],
  ['NP','Himalayan Prayer-Flag & Singing Bowl Studio','Strike the brass resonance ring and sweep mountain gusts.',['Dal Bhat Tarkari','Newari Momos','Gundruk Soup'],['Timur Pepper','Wild Rhododendron'],'Butter Tea (Suja)',['Walk clockwise around stupas and mani stone walls.','Offer items with both hands as a gesture of respect.','Carry reusable gear on high-altitude trekking corridors.'],[70,78,90,94,80,48,32,34,62,96,92,76]],
  ['BT','Thangka Gold-Leaf & Butter-Lamp Altar','Hover over the sacred panels to cast golden specular light.',['Ema Datshi','Red Rice & Buckwheat','Phaksha Paa'],['Alpine Cypress','Aged Chili'],'Suja Butter Tea',['Wear shoulders-and-knees-covered attire inside dzongs.','Keep voices low in monastic courtyards and chapels.','Follow guided trails to preserve Gross National Happiness habitats.'],[66,74,90,94,82,50,36,40,70,96,90,70]],
  ['LK','Ceylon Batik & Sacred Lotus Fold','Fold geometric layers inspired by Kandyan arts and tea terraces.',['Rice & Curry','Egg Hoppers (Appa)','Kottu Roti'],['True Cinnamon','Roasted Curry Leaf'],'Ceylon Black Tea',['Never pose with your back to a Buddha statue.','Cover shoulders and knees inside historic temples.','Request permission before photographing monks or artisans.'],[92,94,88,70,56,64,68,72,62,70,84,92]],
  ['MV','Coral-Stone Mosaic & Bioluminescence Lab','Arrange coral tesserae and ripple shallow lagoon caustics.',['Mas Huni','Garudhiya Fish Broth','Fihunu Mas'],['Smoked Tuna & Lime','Pandan Leaf'],'Kurumba Coconut Water',['Wear modest attire on inhabited local islands.','Do not touch, stand on, or collect live coral reefs.','Avoid single-use plastics to protect fragile atolls.'],[95,96,92,74,56,48,50,54,52,66,82,92]],
  ['BD','Bengal Terracotta & Alpana Ink Brush','Paint sweeping riverine ink lines across monsoon silk.',['Hilsa (Ilish) Bhapa','Kacchi Biryani','Pitha Rice Cakes'],['Mustard Oil','Roasted Cumin'],'Masala Cha',['Greet elders with Salam or Namaskar and warm smiles.','Remove shoes when stepping onto prayer mats or homes.','Respect mangrove river silence inside the Sundarbans.'],[90,92,76,48,36,30,32,36,48,78,94,92]],
  ['PK','Pietra Dura Girih Tile Composer','Rotate emerald and lapis star geometry to lock symmetry.',['Chapli Kebab','Nihari','Sindhi Biryani'],['Kashmiri Saffron','Black Cardamom'],'Peshawari Kahwa',['Accept tea as a sincere cornerstone of hospitality.','Dress conservatively around mosques and mountain villages.','Pause for midday prayers in historic bazaar districts.'],[78,86,88,68,46,36,38,44,64,86,92,82]],
  ['AF','Herat Lapis Tilework Studio','Place interlocking cobalt stars inside baked clay borders.',['Kabuli Pulao','Mantu Dumplings','Ashak'],['Wild Pistachio','Caraway & Saffron'],'Green Cardamom Chai',['Receive bread (naan) gently with both hands.','Greet elders first with warm handshakes or hand-over-heart.','Respect privacy inside traditional courtyard homes.'],[42,50,74,90,94,76,56,60,92,90,64,46]],
  ['IR','Isfahan Girih & Damask Rose Basin','Compose eight-point turquoise stars over courtyard ripples.',['Tahdig & Saffron Rice','Ghormeh Sabzi','Fesenjan'],['Damask Rosewater','Persian Saffron'],'Black Tea & Rock Candy',['Practice graceful Taarof humility when accepting hospitality.','Follow local dress norms cleanly inside mosques and shrines.','Never step on carpets with outdoor shoes.'],[64,74,88,94,84,54,36,38,72,94,88,68]],
  ['JP','Washi Origami & Emakimono Ink Fold','Fold crisp geometric paper facets across ink-wash planes.',['Kaiseki','Sushi & Ramen','Matcha Wagashi'],['Yuzu Citrus','Hinoki Cypress'],'Uji Matcha',['Offer slight bows; keep voices gentle on trains and shrines.','Slip off shoes at genkan thresholds and temple tatami rooms.','Rinse hands at temizuya water basins before shrine worship.'],[58,64,86,96,88,58,48,46,74,95,90,62]],
  ['CN','Shan Shui Sumi-e Brush Scroll','Stroke calligraphic ink trails across misty rice paper.',['Peking Duck','Mapo Tofu','Dim Sum & Xiaolongbao'],['Star Anise','Osmanthus Blossom'],'Longjing Green Tea',['Present business cards or gifts with both hands.','Avoid sticking chopsticks upright in a rice bowl.','Respect quiet hours in classical Suzhou and courtyard gardens.'],[54,62,82,92,88,66,54,54,84,96,82,58]],
  ['KR','Hanji Paper & Celadon Glaze Fold','Compose balanced timber and jade-glazed panel symmetry.',['Bibimbap','Kimchi Jjigae','Bulgogi & Banchan'],['Roasted Sesame','Fermented Gochujang'],'Omija Berry Tea',['Pour drinks for elders using two hands.','Leave shoes neatly aligned outside traditional hanok floors.','Return polite head nods when entering family tea rooms.'],[48,56,80,94,92,68,50,52,86,96,84,50]],
  ['KP','Granite Mosaic Tile Matrix','Flip crisp geometric tiles in synchronized diagonal waves.',['Pyongyang Naengmyeon','Bibimbap','Kimchi'],['Toasted Pine Nut','Garlic & Sesame'],'Insam Ginseng Tea',['Follow designated heritage walkways and local guidance.','Offer calm, formal greetings at historic monuments.','Maintain tidy, quiet decorum inside museums and shrines.'],[36,44,68,86,92,74,54,56,84,92,66,40]],
  ['MN','Shanyrak Wheel & Steppe Harmonic','Rotate the wooden crown wheel to chime Morin Khuur tones.',['Buuz Dumplings','Khorkhog Stone Stew','Bansh'],'Wild Thyme & Juniper|Smoked Mutton'.split('|') as [string,string],'Suutei Tsai (Milk Tea)',['Walk clockwise inside a ger around the central hearth.','Accept bowls with the right hand supporting the elbow.','Never touch the crown rope or lean on the ger center poles.'],[18,26,52,72,88,96,92,90,82,58,34,20]],
  ['ID','Wayang Kulit Shadow Lamp Theater','Drag the coconut-oil lamp to steer carved leather shadows.',['Nasi Goreng','Rendang','Satay & Gado-Gado'],['Clove & Nutmeg','Lemongrass & Galangal'],'Kopi Tubruk & Wedang Jahe',['Wear a temple sarong and sash across Bali sanctuaries.','Do not step over daily Canang Sari flower offerings.','Use your right hand when greeting or passing food.'],[80,82,86,92,94,94,92,94,92,86,78,76]],
  ['TH','Yi Peng Sky-Lantern Release Studio','Release glowing golden lanterns drifting upward into twilight.',['Pad Thai','Tom Yum Goong','Green Curry'],['Kaffir Lime','Thai Basil & Galangal'],'Thai Iced Tea (Cha Yen)',['Greet warmly with a palms-together Wai gesture.','Never point feet toward Buddha images or elders.','Cover shoulders and knees inside royal temple compounds.'],[94,92,84,66,52,48,46,48,50,70,88,96]],
  ['VN','Hoi An Silk Lantern Pendulum (Matter.js)','Swipe glowing lanterns to watch realistic pendulum physics.',['Pho Bo','Banh Mi','Bun Cha'],['Star Anise','Fresh Coriander & Lime'],'Ca Phe Sua Da',['Dress respectfully across temples and ancestral houses.','Ask kindly before photographing craftspeople at looms.','Remove shoes before entering interior temple sanctuaries.'],[88,92,90,80,64,54,52,56,64,78,86,88]],
  ['MY','Songket Gold-Weave Loom','Interlace gold weft threads across emerald silk warps.',['Nasi Lemak','Char Kway Teow','Laksa'],['Pandan & Coconut','Toasted Shrimp Paste'],'Teh Tarik',['Remove footwear inside mosques, temples, and homes.','Pass gifts and meals using your right hand.','Respect quiet prayer times inside heritage shrines.'],[84,88,82,74,66,70,74,72,66,68,78,84]],
  ['SG','Peranakan Botanical Tile Matrix','Click hexagonal tiles to refract pastel ceramic patterns.',['Hainanese Chicken Rice','Chilli Crab','Laksa'],['Laksa Leaf','Pandan & Kaya'],'Kopi O Kosong',['Use designated trays in bustling UNESCO hawker centers.','Queue orderly on transit and clean up botanical spaces.','Respect multicultural temple, mosque, and shrine customs.'],[86,90,84,78,74,72,76,74,72,74,78,84]],
  ['PH','Capiz Pearl-Shell Tesserae Wheel','Spin luminous pearl-shell tiles matching coastal breezes.',['Adobo','Sinigang','Lechon'],['Calamansi Lime','Garlic & Bay Leaf'],'Barako Coffee',['Offer respect to elders with the Mano Po hand gesture.','Smile warmly and appreciate community fiesta hospitality.','Keep coral shores pristine across 7,641 islands.'],[94,96,90,78,60,46,42,44,48,66,82,92]],
  ['KH','Angkor Sandstone Chisel Relief','Carve light across recessed apsara stone contours.',['Fish Amok','Lok Lak','Nom Banh Chok'],['Kroeung Lemongrass','Palm Sugar'],'Iced Condensed Coffee',['Wear knee-and-shoulder-covering clothes at Angkor Wat.','Avoid climbing fragile bas-relief lintels or roots.','Keep polite calm tones around active monastic precincts.'],[94,92,80,62,50,44,44,46,48,66,86,94]],
  ['MM','Bagan Gold-Leaf & Lantern Float','Float delicate gold-leaf sparks upward through dawn haze.',['Mohinga','Tea Leaf Salad','Shan Noodles'],['Fermented Tea Leaf','Fried Garlic & Lime'],'Burmese Sweet Tea',['Enter every pagoda completely barefoot (no socks).','Avoid pointing soles of feet toward altars or statues.','Preserve fragile mural walls by avoiding flash photos.'],[94,94,80,58,46,40,38,40,44,68,88,94]],
  ['LA','Luang Prabang Silk Calligraphy Brush','Draw tranquil flowing gold lines matching the Mekong pace.',['Larb','Khao Soi','Sticky Rice & Tam Mak Hoong'],['Mint & Galangal','Toasted Rice Powder'],'Lao Highland Coffee',['Offer a gentle Nop bow with palms joined in greeting.','Dress modestly during serene morning alms-giving.','Keep quiet respectful distance during temple ceremonies.'],[92,92,80,64,50,44,42,44,48,72,88,94]],
  ['BN','Royal Songket Mandala Compass','Align concentric emerald rings echoing water-village piers.',['Ambuyat','Nasi Katok','Serunding'],['Pandan','Lemongrass & Galangal'],'Teh Tarik Bruneian',['Use your thumb rather than index finger when pointing.','Dress conservatively inside grand waterfront mosques.','Greet gently with right hand over the heart.'],[84,86,88,80,72,68,70,68,66,68,74,80]],
  ['TL','Tais Ancestral Weave Loom','Thread crimson and ochre weft bars across warp strands.',['Ikan Sabuko','Batar Daan','Feijoada'],['Wild Tamarind','Roasted Coffee Bean'],'Timorese Arabica',['Ask community elders before entering sacred Uma Lulik houses.','Dress modestly in coastal villages and highland markets.','Leave zero trace along pristine coral reef beaches.'],[84,86,82,78,86,92,94,94,92,86,78,76]],
  ['KZ','Shanyrak Sun-Wheel Orbit','Rotate the nomadic tent crown across golden steppe arcs.',['Beshbarmak','Baursak','Kazy'],['Steppe Sage','Toasted Millet'],'Kumis & Black Tea',['Honor elders at the dastarkhan table before beginning.','Always pass bread respectfully with both hands.','Step lightly around historic petroglyphs and tumuli.'],[28,36,58,84,96,80,62,64,94,86,52,32]],
  ['UZ','Registan Girih Star Tessellation','Snap turquoise octagonal stars inside cobalt borders.',['Samarkand Plov','Samsa','Lagman'],['Zira Cumin','Barberry & Coriander'],'Green Kok Chai',['Pour only modest half-cups of tea to show gracious attention.','Accept warm flat non bread without placing it upside down.','Pause quietly inside active madrasa prayer courtyards.'],[34,46,72,94,96,72,48,54,94,94,64,38]],
  ['TM','Karakum Sand-Dune & Gul Medallion','Rake parallel ridges across warm ochre desert sand.',['Plov','Chorba Soup','Dograma'],['Wild Sesame','Dry Juniper Smoke'],'Green Oasis Tea',['Honor tribal carpet motifs as family lineages, not props.','Dress neatly at white-marble civic and oasis monuments.','Carry plenty of hydration along Karakum crossings.'],[40,54,78,94,88,58,38,42,88,92,66,44]],
  ['KG','Alpine Felt Fold & Lake Mirror','Fold crisp geometric shyrdak shapes echoing mountain peaks.',['Beshbarmak','Manty','Kuurdak'],['Mountain Thyme','Apricot Blossom'],'Kymyz & Herbal Tea',['Greet elders first inside alpine yurts with warm respect.','Treat flowing glacial streams and Issyk-Kul shore cleanly.','Remove shoes before stepping onto handcrafted felt rugs.'],[28,36,60,82,92,94,84,84,92,82,50,30]],
  ['TJ','Pamir Stone Facet Chisel','Trace diagonal mountain facets across carved relief stone.',['Qurutob','Osh Plov','Shurbo'],['Zira & Mint','Dried Mulberry'],'Pamir Shirchoy',['Place your right hand over your heart in greeting.','Stay on established paths in high-altitude Fann meadows.','Dress modestly in welcoming Pamiri village homestays.'],[30,42,68,88,96,86,68,72,94,86,54,34]],
  ['TR','Ebru Water-Marbling Canvas','Swirl crimson tulip and Iznik cobalt pigments on live water.',['Kebab & Meze','Baklava','Manti'],['Sumac & Za’atar','Turkish Rosewater'],'Turkish Coffee & Cay',['Slip off shoes before stepping onto mosque carpets.','Enjoy unhurried hospitality tea offered in tulip glasses.','Cover shoulders and head cleanly inside active mosques.'],[58,64,80,92,94,76,58,60,90,94,74,60]],
  ['SA','AlUla Desert Sand-Rake Canvas','Rake smooth Nabataean dune crests responsive to pointer drift.',['Kabsa','Jareesh','Mutabbaq'],['Green Cardamom','Frankincense & Oud'],'Gahwa Arabic Coffee',['Accept coffee cups with the right hand; gently tilt to finish.','Dress modestly across historic diriyah and mosque quarters.','Respect silence in sacred sites and desert star reserves.'],[86,92,94,78,52,32,24,26,48,80,94,90]],
  ['AE','Mashrabiya Star-Dome Light Studio','Align layered star geometry to filter golden dappled rays.',['Machboos','Luqaimat','Hareis'],['Saffron & Rosewater','Loomi Dried Lime'],'Arabic Qahwa',['Greet warmly with Salam and right hand over the chest.','Dress respectfully inside heritage mosques and souqs.','Respect prayer calls and preserve desert dune ecology.'],[92,94,90,74,48,28,22,24,46,78,94,94]],
  ['QA','Mother-of-Pearl Mosaic Wheel','Spin champagne gypsum blades echoing Desert Rose petals.',['Machboos','Madrouba','Balaleet'],['Cardamom & Saffron','Sea Salt & Nacre'],'Karak Chai',['Dress neatly in museums, Souq Waqif, and waterfront promenades.','Ask kindly before photographing residents or artisans.','Enjoy unhurried evening walks along cool Corniche breezes.'],[92,94,88,72,46,28,22,24,44,76,94,94]],
  ['OM','Frankincense Smoke & Rosewater Brush','Sweep fluid ribbons leaving translucent incense trails.',['Shuwa','Mashuai','Omani Halwa'],['Hojari Frankincense','Jebel Akhdar Rose'],'Kahwa with Dates',['Accept fresh dates and coffee offered with gracious warmth.','Dress conservatively around forts, wadis, and mosques.','Keep pristine mountain aflaj water channels clean.'],[92,94,90,74,50,34,30,32,48,76,92,94]],
  ['KW','Gulf Sadu & Sequin Mosaic Board','Arrange shimmering turquoise discs echoing coastal towers.',['Machboos','Gabout','Gers Ogaily'],'Loomi & Cardamom|Amber & Oud'.split('|') as [string,string],'Black Tea & Saffron',['Accept welcoming coffee gracefully inside diwaniyas.','Respect modest dress around cultural monuments and mosques.','Follow conservation guidance around coastal island habitats.'],[90,92,86,66,42,24,18,20,40,72,92,92]],
  ['BH','Dilmun Pearl-Shell Mosaic Composer','Compose iridescent concentric nacre tiles on shallow teal.',['Machboos','Muhammar','Balaleet'],['Rosewater & Saffron','Sea Pearl Mist'],'Gahwa Arabic Coffee',['Respect historic pearl-merchant courtyards in Muharraq.','Dress modestly inside Al Fateh Mosque and souq lanes.','Support traditional hand-woven pottery and dhow craft guilds.'],[90,94,88,70,46,28,20,22,42,74,92,92]],
  ['JO','Petra Rose-Sandstone Rake Studio','Sweep wind-sculpted ridges across carved Nabataean sands.',['Mansaf','Maqluba','Knafeh'],['Za’atar & Sumac','Roasted Cardamom'],'Bedouin Sage Tea',['Dress respectfully across ancient desert sanctums and mosques.','Avoid touching fragile carved rose-sandstone reliefs.','Hydrate carefully through the Siq canyon and Wadi Rum.'],[66,76,88,94,82,58,40,42,72,94,86,68]],
  ['LB','Phoenician Cedar & Ink Brush','Paint Mediterranean stone-terrace strokes with warm pigment.',['Hummus & Tabbouleh','Kibbeh','Knafeh'],['Orange Blossom','Wild Cedar & Thyme'],'Cardamom Turkish Coffee',['Share meze leisurely as the heart of table hospitality.','Dress modestly inside ancient churches, mosques, and shrines.','Walk lightly beneath ancient protected Mount Lebanon cedars.'],[64,70,84,92,90,70,54,56,82,92,80,66]],
  ['SY','Ablaq Inlay Girih Geometry Studio','Interlock contrasting basalt and limestone mosaic tiles.',['Kibbeh','Fattoush','Muhammara'],['Damask Rose','Pomegranate Molasses'],'Cardamom Coffee',['Respect timeless courtyard etiquette and remove footwear in mosques.','Value historic artisan souqs and traditional inlay workshops.','Stay informed via verified cultural heritage advisories.'],[62,70,84,92,84,58,40,42,72,90,78,64]],
  ['IQ','Cuneiform Clay-Tablet Star Studio','Compose geometric twin-river star patterns into warm clay.',['Masgouf','Dolma','Quzi'],['Date Syrup','Turmeric & Dried Lime'],'Istikan Sweet Tea',['Accept tea graciously as a sincere emblem of Mesopotamian warmth.','Follow respectful dress standards in sacred shrines.','Preserve fragile baked-brick archaeological tells carefully.'],[74,82,88,74,48,26,18,20,44,76,90,78]],
  ['YE','Qamariya Stained-Glass Stone Carve','Etch radiant gypsum half-moon lattices over alabaster.',['Saltah','Mandi','Bint al-Sahn'],['Mocha Coffee','Fenugreek & Cardamom'],'Qishr Ginger Coffee',['Honor ancient architectural privacy inside tower-house quarters.','Respect endemic Dragon Blood trees and Socotra habitats.','Check official heritage guidance prior to travel.'],[86,90,90,78,64,50,48,50,62,78,88,88]],
  ['PS','Tatreez Cross-Stitch Loom Matrix','Tap grid cells to weave crimson-and-black ancestral cross-stitches.',['Maqluba','Musakhan','Knafeh'],['Sumac & Olive Oil','Wild Thyme (Za’atar)'],'Sage & Mint Tea',['Dress modestly across historic old-city sanctuaries.','Greet elders gently with warm Salam greetings.','Celebrate traditional village olive-harvest stewardship.'],[66,74,86,92,84,64,48,50,74,92,82,68]],
  ['IL','Bauhaus Curve & Golden Limestone Fold','Fold crisp modernist curves echoing sunlit Mediterranean stone.',['Shakshuka','Hummus & Falafel','Sabich'],['Za’atar & Tahini','Almond Blossom'],'Turkish Coffee & Mint Tea',['Cover shoulders and knees at sacred historic sites.','Observe quiet neighborhood rhythms from Friday sunset to Saturday.','Enjoy shaded Bauhaus boulevard walks during golden hour.'],[72,78,88,94,84,62,48,48,72,92,86,74]],
  ['CY','Paphos Roman Floor-Mosaic Studio','Snap copper and turquoise tesserae into coastal symmetry.',['Halloumi Grill','Meze','Souvlaki'],['Oregano & Citrus','Sea Salt & Olive'],'Cypriot Coffee',['Dress modestly inside Byzantine painted churches.','Preserve coastal turtle beaches and Troodos pine trails.','Savor long afternoon meze dining by the harbor.'],[66,72,86,94,90,68,54,54,80,94,82,68]],
  ['GE','Qvevri Burgundy Fluid-Marbling','Swirl deep ruby grape-and-cream pigments across fluid water.',['Khachapuri','Khinkali','Lobio'],['Blue Fenugreek','Walnut & Pomegranate'],'Qvevri Amber Wine / Tea',['Honor the Supra toastmaster (Tamada) tradition respectfully.','Cover shoulders (and hair in orthodox churches) before entering.','Walk carefully around highland Svaneti tower paths.'],[42,50,70,86,94,86,68,70,92,90,64,46]],
  ['AM','Khachkar Volcanic-Tufa Carve','Trace luminous infinity-knot geometry across pink tufa stone.',['Khorovats','Dolma','Lavash & Herbs'],['Apricot Wood','Wild Tarragon'],'Armenian Coffee',['Dress respectfully inside ancient stone monastic sanctuaries.','Honor lavash bread as sacred household heritage.','Preserve quiet awe under Mount Ararat twilight horizons.'],[36,46,70,88,94,82,62,64,92,90,58,40]],
  ['AZ','Shebeke & Eternal Flame Marbling','Swirl saffron flame and Caspian teal pigments on fluid water.',['Shah Plov','Qutab','Dolma'],['Saffron & Barberry','Pomegranate & Mint'],'Armudu Glass Black Tea',['Enjoy black tea paired with fruit preserves from pear-shaped glasses.','Remove footwear inside historic mosques and mausoleums.','Protect mud-volcano and Gobustan rock-art reserves.'],[52,60,76,90,94,78,60,62,90,92,70,56]],
]

export const ASIA48_CULTURE_BY_ISO: Record<string, CountryCultureManifest> = Object.fromEntries(
  RAW_CULT.map(([iso2, craftTitle, craftPrompt, dishes, aromas, drink, etiquette, climate]) => [
    iso2,
    {
      iso2,
      craftTitle,
      craftPrompt,
      etiquette,
      climate12: climate,
      flavorWheel: [
        { label: dishes[0], category: 'Dish', intensity: 94, note: 'Signature heritage table centerpiece.' },
        { label: dishes[1], category: 'Dish', intensity: 86, note: 'Beloved regional favorite across historic cities.' },
        { label: dishes[2], category: 'Dish', intensity: 80, note: 'Celebratory dish shared at seasonal gatherings.' },
        { label: aromas[0], category: 'Spice / Aroma', intensity: 90, note: 'Defining botanical and aromatic identity.' },
        { label: aromas[1], category: 'Spice / Aroma', intensity: 76, note: 'Layered warmth balancing savory and sweet notes.' },
        { label: drink, category: 'Beverage', intensity: 84, note: 'Traditional welcome poured for every traveler.' },
      ],
      view04Summary: `Explore the capital alongside mountains, coasts, deserts, and historic regions.`,
    },
  ])
)

export function getCountryCultureManifest(iso2: string | undefined, subregion = 'South Asia'): CountryCultureManifest {
  const key = (iso2 ?? 'IN').toUpperCase()
  return (
    ASIA48_CULTURE_BY_ISO[key] ?? {
      iso2: key,
      craftTitle: 'Living Heritage Atelier',
      craftPrompt: 'Explore tactile craft geometry inspired by national artisans.',
      etiquette: ['Respect local heritage customs.', 'Dress modestly at sacred sites.', 'Protect natural ecosystems.'],
      climate12: DEFAULT_CLIMATE[subregion] ?? DEFAULT_CLIMATE['South Asia'],
      flavorWheel: [
        { label: 'National Signature Dish', category: 'Dish', intensity: 92, note: 'Culinary heritage centerpiece.' },
        { label: 'Heritage Tea', category: 'Beverage', intensity: 84, note: 'Warm symbol of welcome.' },
      ],
      view04Summary: 'Explore the capital and signature geographic regions.',
    }
  )
}
