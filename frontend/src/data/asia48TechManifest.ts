/**
 * ASIATICA // 48 — Authoritative Per-Country Creative Tech Registry
 * Maps all 48 sovereign Asian nations (01 IN -> 48 AZ) to their exact unique
 * layoutEngine, particleShaderPreset, transitionGLSL, kineticFontConfig,
 * toneHarmony (zero MP3s — procedural Tone.js synthesis), and craft simulator.
 */

export type SubregionKey =
  | 'South Asia'
  | 'East Asia'
  | 'Southeast Asia'
  | 'Central Asia'
  | 'West Asia'

export type ScrollMode =
  | 'vertical_polar'
  | 'inverted_vertical'
  | 'cursor_3d_triptych'
  | 'spiral_path'
  | 'z_axis_dive'
  | 'braided_stream'
  | 'z_axis_tunnel'
  | 'tile_bento_3d'
  | 'omnidirectional_2d'
  | 'horizontal_rtl'
  | 'parallax_5_layer'
  | 'split_glass_flip'
  | 'one_point_axial'
  | 'cylindrical_360'
  | 'shadow_lamp_svg'
  | 'pyramidal_stepped'
  | 'karst_slalom'
  | 'counter_scroll_twin'
  | 'voronoi_zoom'
  | 'archipelago_free'
  | 'horizontal_frieze'
  | 'diagonal_drift'
  | 'slow_river_spline'
  | 'reflective_boardwalk'
  | 'loom_interlace'
  | 'orbital_sphere'
  | 'concave_dome'
  | 'marble_to_crater'
  | 'mirror_split_50_50'
  | 'switchback_bank'
  | 'dual_suspension_fluid'
  | 'mirror_canyon'
  | 'perforated_canopy'
  | 'colliding_discs'
  | 'sail_arcs'
  | 'gravity_spheres'
  | 'clamshell_hinge'
  | 'siq_gorge_widen'
  | 'cedar_terrace_wave'
  | 'ablaq_opposing_bands'
  | 'twin_river_ziggurat'
  | 'tower_qamariya_grid'
  | 'tatreez_stitch_grid'
  | 'bauhaus_limestone_split'
  | 'mosaic_wheel_5'
  | 'qvevri_fluid_float'
  | 'khachkar_carve'
  | 'zero_corner_flame'

export type ParticleEngineKind = 'instanced_3d' | 'canvas_2d' | 'pixi' | 'glsl_points'

export type KineticMode =
  | 'variable_mandala'
  | 'altitude_weight'
  | 'gold_specular'
  | 'curved_wave_path'
  | 'caustic_sine'
  | 'char_baseline_ripple'
  | 'nastaliq_stroke'
  | 'stone_block_flip'
  | 'liquid_hover'
  | 'vertical_brush_blur'
  | 'cinnabar_stamp'
  | 'hangul_grid_snap'
  | 'split_flap_board'
  | 'string_vibration'
  | 'gamelan_shake'
  | 'gold_flame_gradient'
  | 'matter_pendulum'
  | 'batik_stroke_fill'
  | 'proximity_var_weight'
  | 'chrome_jeepney'
  | 'chiseled_torch'
  | 'thermal_bob'
  | 'foil_mosaic_stencil'
  | 'k24_shimmer'
  | 'tribal_band_clip'
  | 'eagle_arc_motion'
  | 'caravan_trail'
  | 'gul_pulse_breath'
  | 'felt_horn_stroke'
  | 'faceted_slice'
  | 'whirling_angular'
  | 'sand_point_cloud'
  | 'ultrawide_expand'
  | 'fresnel_pearl'
  | 'ribbon_wave_calligraphy'
  | 'arc_block_snap'
  | 'dilmun_emboss'
  | 'sand_magnetizer'
  | 'phoenician_morph'
  | 'brass_stroke_trace'
  | 'cuneiform_assemble'
  | 'gypsum_cutout'
  | 'cross_stitch_morph'
  | 'balcony_curve_sans'
  | 'copper_patina_interp'
  | 'mkhedruli_polyphonic'
  | 'normal_relief_chisel'
  | 'wave_crest_glide'

export type CraftSimKind =
  | 'mandala_ring'
  | 'ebru_marble'
  | 'wayang_lamp'
  | 'tatreez_loom'
  | 'lantern_pendulum'
  | 'khachkar_carve'
  | 'sand_dune_rake'
  | 'calligraphy_ink'
  | 'mosaic_snap'
  | 'origami_fold'
  | 'chime_gong'
  | 'girih_tile'

export interface ToneHarmonyConfig {
  synth: 'poly' | 'fm' | 'membrane' | 'duo' | 'noise_drone'
  rootHz: number
  scaleNotes: string[]
  droneNote: string
  filterCutoffHz: number
  accentLabel: string
}

export interface KineticFontConfig {
  family: string
  mode: KineticMode
  variableAxes: string
  trackingEm: number
  rtlSafe: boolean
}

export type MultiImageMethod =
  | 'accordion_louver'
  | 'hover_index'
  | 'floating_spread'
  | 'triptych_windows'
  | 'fanned_deck'
  | 'editorial_bento'
  | 'orbital_ring'

export type PageVisualMethod = MultiImageMethod | 'split_horizon'

export type CountryPageMethods = [
  'split_horizon',
  MultiImageMethod,
  MultiImageMethod,
  MultiImageMethod,
  MultiImageMethod,
]

const EXPLICIT_PAGE_METHODS: Record<string, CountryPageMethods> = {
  IN: ['split_horizon', 'accordion_louver', 'hover_index', 'triptych_windows', 'editorial_bento'],
  JP: ['split_horizon', 'hover_index', 'floating_spread', 'accordion_louver', 'fanned_deck'],
  AZ: ['split_horizon', 'floating_spread', 'accordion_louver', 'triptych_windows', 'hover_index'],
  MN: ['split_horizon', 'editorial_bento', 'orbital_ring', 'triptych_windows', 'fanned_deck'],
  SA: ['split_horizon', 'fanned_deck', 'editorial_bento', 'accordion_louver', 'floating_spread'],
  QA: ['split_horizon', 'hover_index', 'orbital_ring', 'accordion_louver', 'editorial_bento'],
  UZ: ['split_horizon', 'orbital_ring', 'hover_index', 'triptych_windows', 'floating_spread'],
}

const PERMUTATION_BANK_48: Array<[MultiImageMethod, MultiImageMethod, MultiImageMethod, MultiImageMethod]> = [
  ['accordion_louver', 'hover_index', 'triptych_windows', 'editorial_bento'],
  ['hover_index', 'floating_spread', 'accordion_louver', 'fanned_deck'],
  ['floating_spread', 'accordion_louver', 'triptych_windows', 'hover_index'],
  ['editorial_bento', 'orbital_ring', 'triptych_windows', 'fanned_deck'],
  ['fanned_deck', 'editorial_bento', 'accordion_louver', 'floating_spread'],
  ['orbital_ring', 'hover_index', 'fanned_deck', 'editorial_bento'],
  ['accordion_louver', 'floating_spread', 'triptych_windows', 'fanned_deck'],
  ['hover_index', 'orbital_ring', 'triptych_windows', 'editorial_bento'],
  ['floating_spread', 'fanned_deck', 'accordion_louver', 'hover_index'],
  ['editorial_bento', 'hover_index', 'triptych_windows', 'floating_spread'],
  ['fanned_deck', 'accordion_louver', 'triptych_windows', 'orbital_ring'],
  ['orbital_ring', 'floating_spread', 'accordion_louver', 'hover_index'],
]

export function getCountryPageMethods(iso2: string, order: number): CountryPageMethods {
  const key = iso2.toUpperCase()
  if (EXPLICIT_PAGE_METHODS[key]) return EXPLICIT_PAGE_METHODS[key]
  const perm = PERMUTATION_BANK_48[(order - 1) % PERMUTATION_BANK_48.length]
  return ['split_horizon', perm[0], perm[1], perm[2], perm[3]]
}

export interface CountryTechManifest {
  order: number
  iso2: string
  name: string
  nativeName: string
  subregion: SubregionKey
  surfaceMode: 'light' | 'dark'
  bgHex: string
  elevHex: string
  inkHex: string
  mutedHex: string
  accentHex: string
  secondaryHex: string
  pageMethods: CountryPageMethods
  layoutEngine: string
  layoutTitle: string
  layoutDescription: string
  scrollMode: ScrollMode
  particleEngine: ParticleEngineKind
  particleShaderPreset: string
  particleMotif: string
  particleColors: [string, string, string]
  particleDirection: 'down' | 'up' | 'diagonal' | 'orbit' | 'ripple' | 'dual' | 'drift_right'
  particleCount: number
  transitionGLSL: string
  transitionLabel: string
  kineticFontConfig: KineticFontConfig
  toneHarmony: ToneHarmonyConfig
  craftSimKind: CraftSimKind
  sunAzimuthDefault: number
  hasNormalMapDepth: boolean
}

type TupleEntry = [
  order: number,
  iso2: string,
  name: string,
  nativeName: string,
  subregion: SubregionKey,
  surfaceMode: 'light' | 'dark',
  bg: string,
  elev: string,
  ink: string,
  muted: string,
  accent: string,
  secondary: string,
  layoutEngine: string,
  layoutTitle: string,
  scrollMode: ScrollMode,
  pEngine: ParticleEngineKind,
  pPreset: string,
  pMotif: string,
  pColors: [string, string, string],
  pDir: CountryTechManifest['particleDirection'],
  pCount: number,
  tGLSL: string,
  tLabel: string,
  font: string,
  kMode: KineticMode,
  varAxes: string,
  rtl: boolean,
  synth: ToneHarmonyConfig['synth'],
  rootHz: number,
  scale: string[],
  drone: string,
  accentLabel: string,
  craft: CraftSimKind,
  sunDeg: number,
  desc: string
]

const RAW_SPECS_48: TupleEntry[] = [
  // ── SOUTH ASIA (01-09) ─────────────────────────────────────────────────────
  [1,'IN','India','भारत','South Asia','dark','#0E1626','#18243B','#F6F1E8','#C1C8D6','#F0A46A','#F4BBD0','ConcentricMandalaVav','Concentric Mandala & Stepwell (Vav) Ring','vertical_polar','instanced_3d','in_lotus_marigold','Pink lotus petals & marigold sparks',['#F4B8C4','#E8A035','#C87D55'],'orbit',150,'jaali_iris','Brass Jaali Lattice Kaleidoscope Iris','Playfair Display','variable_mandala',"'wght' 400..800",false,'poly',130.81,['C3','Db3','E3','G3','Ab3','C4'],'C2','Sitar & Tanpura Raga Bhairav','mandala_ring',135,'Nested polar coordinate rings inspired by Rani-ki-Vav and Chola geometry rotated by Lenis scroll velocity.'],
  [2,'NP','Nepal','नेपाल','South Asia','light','#F7F3EB','#ECE5D7','#1F242D','#4F5765','#A62E32','#3B7AB8','HimalayanAltimeterClimb','Bottom-to-Top Himalayan Altimeter Climb','inverted_vertical','canvas_2d','np_rhododendron_ice','Ice crystals & crimson rhododendron petals',['#C9353E','#E8F1F8','#D9A84E'],'diagonal',95,'prayer_flags_verlet','5-Color Prayer-Flag Verlet Curtain','Cormorant Garamond','altitude_weight',"'wght' 200..800",false,'noise_drone',146.83,['D3','F3','G3','A3','C4','D4'],'D2','Singing Bowl & Himalayan Wind','chime_gong',112,'Inverted vertical scroll climbing from Kathmandu pagodas (80m) up to Sagarmatha (8,848m).'],
  [3,'BT','Bhutan','འབྲུག་ཡུལ','South Asia','light','#F8F3E8','#EDE5D4','#221E1A','#564E45','#A43828','#C8952E','ThangkaWoodenTriptych','Hinged 3D Thangka Wooden Triptych','cursor_3d_triptych','glsl_points','bt_incense_butterlamp','Cypress incense ash & butter-lamp embers',['#EFECE4','#E8B44A','#B0422F'],'up',85,'dzong_doors','Painted Dzong Dual-Plane Timber Doors','Instrument Serif','gold_specular',"'wght' 400..700",false,'fm',174.61,['F3','G3','Bb3','C4','D4'],'F2','Dungchen Horn & Butter-Lamp Hum','chime_gong',140,'Three carved monastery panels unfolding horizontally in 3D perspective synced with cursor X.'],
  [4,'LK','Sri Lanka','ශ්‍රී ලංකාව','South Asia','dark','#111D1E','#1A2C2E','#F5F0E6','#B7C8C8','#E6B860','#58BA83','TeardropContourRibbon','Spiraling Teardrop Contour Ribbon','spiral_path','instanced_3d','lk_tea_frangipani','Ceylon tea leaves & Araliya petals',['#4E9E6E','#F5EFE0','#DBAA58'],'down',90,'batik_voronoi','Batik-Wax Voronoi Crackle Dissolve','Fraunces','curved_wave_path',"'wght' 300..800",false,'poly',164.81,['E3','G3','A3','B3','D4'],'E2','Getabera Drum & Coastal Breeze','origami_fold',150,'Archimedean spiral ribbon wrapping around a floating low-poly Sigiriya Rock centerpiece.'],
  [5,'MV','Maldives','ދިވެހިރާއްޖެ','South Asia','dark','#091B2E','#122B45','#F0F9F9','#A8CBD1','#4CD9CC','#F3C378','CoralAtollZDive','Z-Axis Coral Atoll Dive','z_axis_dive','glsl_points','mv_bioluminescent_bubbles','Sunlit bubbles & bioluminescent plankton',['#4FD1C5','#89F2EC','#E8FAFF'],'up',140,'water_ripple','Shallow-Water Wave Caustic Ripple','Plus Jakarta Sans','caustic_sine',"'wght' 300..700",true,'duo',196.00,['G3','A3','B3','D4','E4'],'G2','Boduberu Pulse & Lagoon Shimmer','mosaic_snap',128,'PerspectiveCamera Z-axis dolly diving through sunlit turquoise reefs and bioluminescent depth cards.'],
  [6,'BD','Bangladesh','বাংলাদেশ','South Asia','dark','#0E1E24','#172E36','#F5F0E6','#B4C7CC','#E5855E','#7AC7AD','BraidedRiverDelta','Braided River-Delta (Padma-Meghna) Streams','braided_stream','pixi','bd_kashful_plumes','Feathery white autumn Kashful plumes',['#F2ECE0','#D47451','#74B09A'],'drift_right',110,'monsoon_rain','Silver Monsoon Rain-Sheet FBM Noise','Playfair Display','char_baseline_ripple',"'wght' 400..800",false,'poly',155.56,['Eb3','G3','Ab3','Bb3','D4'],'Eb2','Dotara Strings & Monsoon Current','calligraphy_ink',145,'Three serpentine scroll streams splitting and merging around Bagerhat terracotta mosque plates.'],
  [7,'PK','Pakistan','پاکستان','South Asia','dark','#0C1B30','#162C4A','#F5F1E9','#B7C4D6','#4EC4C6','#ECA385','MughalArchwayTunnel','Infinite Z-Axis Mughal Courtyard Archway','z_axis_tunnel','canvas_2d','pk_jasmine_chambeli','Spinning white Chambeli jasmine blossoms',['#F7F3EA','#46B3B5','#E29578'],'down',95,'pietra_dura','Emerald & Onyx Pietra Dura Clip Morph','Cinzel','nastaliq_stroke',"'wght' 400..700",true,'poly',146.83,['D3','E3','G3','A3','Bb3','D4'],'D2','Rubab & Qawwali Drone','girih_tile',132,'Recycled 3D scalloped Lahore Fort and Shalimar Garden archways advancing along the Z-axis.'],
  [8,'AF','Afghanistan','افغانستان','South Asia','dark','#0E1830','#18284D','#F4EFE4','#B8C0D4','#6698EE','#E6B668','LapisCeramicBento','Interlocking Lapis Lazuli Ceramic Bento','tile_bento_3d','glsl_points','af_lapis_pomegranate','Ultramarine lapis dust & pomegranate petals',['#3E7BE8','#F2C7CC','#D9A85C'],'down',115,'dust_veil','Golden Hindu Kush FBM Dust-Veil Wipe','Noto Serif','stone_block_flip',"'wght' 400..700",true,'duo',138.59,['Db3','Eb3','F3','Ab3','Bb3'],'Db2','Rubab & Bamyan Echo','girih_tile',120,'Asymmetric 3D Herat tile puzzle masonry lifting toward the cursor with spring physics.'],
  [9,'IR','Iran','ایران','South Asia','light','#F6F1E6','#EAE2D2','#1B282E','#465860','#0F6478','#B8475B','ChaharBaghCanvas','Omnidirectional Chahar Bagh Four-Garden','omnidirectional_2d','canvas_2d','ir_damask_rose_ripples','Damask rose petals & fountain ring ripples',['#D65A72','#0F5C6E','#E8B85C'],'ripple',80,'orosi_refraction','Voronoi Orosi Stained-Glass Refraction','Cormorant Garamond','liquid_hover',"'wght' 400..700",true,'poly',130.81,['C3','Db3','E3','F3','G3','Ab3','B3'],'C2','Santoor & Ney Dastgah Shur','girih_tile',155,'Free-pan 2D four-quadrant Persian garden centered around an Isfahan turquoise water fountain.'],

  // ── EAST ASIA (10-14) ──────────────────────────────────────────────────────
  [10,'JP','Japan','日本','East Asia','light','#F8F5EE','#EDE7DA','#1B1B1D','#525258','#B83528','#E89EAF','EmakimonoHandscroll','Right-to-Left Emakimono Handscroll','horizontal_rtl','instanced_3d','jp_sakura_momiji','Sakura pink morphing to Momiji crimson',['#F4B8C4','#C83E2B','#D9A85E'],'down',120,'shoji_slide','Dual-Panel Sliding Shoji Rice-Paper Doors','Shippori Mincho','vertical_brush_blur',"'wght' 400..700",false,'poly',220.00,['A3','B3','C4','E4','F4'],'A2','Koto & Shakuhachi In-Sen Scale','origami_fold',125,'Pure right-to-left horizontal scroll paired with vertical-rl calligraphic column framing.'],
  [11,'CN','China','中华人民共和国','East Asia','light','#F7F2E8','#ECE4D4','#1E1C1A','#554F47','#A82E2E','#C99632','ShanShuiParallax','Multi-Plane 2.5D Shan Shui Misty Scroll','parallax_5_layer','glsl_points','cn_peach_osmanthus','Peach blossoms & golden osmanthus flecks',['#F2B8C6','#E5B94C','#D4CFC4'],'drift_right',120,'silk_scroll','Imperial Silk Scroll Cylinder Unroll','Noto Serif','cinnabar_stamp',"'wght' 400..900",false,'poly',196.00,['G3','A3','C4','D4','E4'],'G2','Guzheng Pentatonic Mist','calligraphy_ink',138,'Five-plane ink mountain silhouettes parting horizontally across 61 UNESCO heritage realms.'],
  [12,'KR','South Korea','대한민국','East Asia','light','#ECF4EF','#DEE9E2','#16231E','#42564E','#196658','#DF96B2','DancheongGlassSplit','Dancheong Timber Eaves Meets Neo-Seoul Glass','split_glass_flip','canvas_2d','kr_mugunghwa_bokeh','Mugunghwa petals & neon night bokeh',['#EBA8C0','#55C2B3','#F4C77B'],'down',95,'najeon_lacquer','Iridescent Najeonchilgi Lacquer Panel','Plus Jakarta Sans','hangul_grid_snap',"'wght' 300..800",false,'poly',207.65,['Ab3','Bb3','C4','Eb4','F4'],'Ab2','Gayageum & Celadon Chimes','origami_fold',128,'Sliding Changdeokgung timber frames intersecting frosted glass cards via GSAP Flip.'],
  [13,'KP','North Korea','조선민주주의인민공화국','East Asia','dark','#10141E','#1A2030','#EEF2F7','#B0BACB','#9FC0E8','#C8D3E4','AxialBoulevardMonolith','Monumental Vanishing-Point Axial Boulevard','one_point_axial','canvas_2d','kp_mokran_magnolia','White Mokran magnolia petals',['#F4F6FA','#B8C4D4','#7D8B9E'],'down',75,'mosaic_wave','1,000-Tile Stadium-Mosaic Wave Flip','Cinzel','split_flap_board',"'wght' 400..700",false,'membrane',110.00,['A2','C3','D3','E3','G3'],'A1','Gayageum Resonance & Granite Echo','mosaic_snap',180,'One-point symmetric 3D corridor framing Kaesong and Koguryo heritage in axial scroll steps.'],
  [14,'MN','Mongolia','Монгол Улс','East Asia','dark','#0C1A33','#152B50','#F4EFE5','#B3C2D6','#E6B362','#88C0F0','SteppeHorizonCylinder','360-Deg Cylindrical Endless Steppe Horizon','cylindrical_360','glsl_points','mn_steppe_snow','Crystalline frost motes & swaying grass',['#DCEBF8','#DDA859','#8FBCE8'],'drift_right',130,'ger_toono','Circular Ger Wooden Crown (Toono) Iris','Space Grotesk','string_vibration',"'wght' 300..700",false,'duo',130.81,['C3','D3','F3','G3','Bb3'],'C2','Morin Khuur Horsehair Drone','mandala_ring',108,'Drag-around panoramic Orkhon Valley horizon with wind-reactive Tone.js overtones.'],

  // ── SOUTHEAST ASIA (15-25) ─────────────────────────────────────────────────
  [15,'ID','Indonesia','Republik Indonesia','Southeast Asia','dark','#121724','#1C2436','#F6F0E6','#B9C0D0','#E6AE66','#78C28B','WayangShadowStage','Backlit Wayang Kulit Shadow-Theater Stage','shadow_lamp_svg','glsl_points','id_firefly_melati','Firefly embers & white melati buds',['#F6C56B','#FAF5E8','#D69E5C'],'up',95,'oil_lamp','Coconut-Oil Lamp Shadow Curtain','Fraunces','gamelan_shake',"'wght' 300..800",false,'fm',146.83,['D3','E3','F3','A3','Bb3'],'D2','Slendro FM Gamelan Gong','wayang_lamp',142,'Multi-depth laser-cut silhouettes casting cursor-steered shadows from a central oil lamp.'],
  [16,'TH','Thailand','ประเทศไทย','Southeast Asia','dark','#0D162B','#162544','#F7F2E6','#B8C0D0','#F0BE52','#E47A62','GoldenPrangAscension','Tiered Golden Prang Spire Ascension','pyramidal_stepped','canvas_2d','th_ratchaphruek_gold','Ratchaphruek petals & gold-leaf sparks',['#F2C94C','#FFE699','#E5B24D'],'up',95,'lantern_glow','Yi Peng Sky-Lantern Glow Wipe','Cormorant Garamond','gold_flame_gradient',"'wght' 400..700",false,'poly',174.61,['F3','G3','A3','C4','D4'],'F2','Ranat Ek & Golden Bell','lantern_pendulum',136,'Narrow-to-wide stepped pyramidal columns inspired by Ayutthaya and Sukhothai spires.'],
  [17,'VN','Vietnam','Việt Nam','Southeast Asia','dark','#0E1D1C','#172E2C','#F4F0E6','#B2C5C2','#E2B25C','#E06D58','HaLongKarstSlalom','Serpentine Ha Long Karst Slalom Track','karst_slalom','glsl_points','vn_hoian_lanterns','Hoi An lantern sparks & lotus petals',['#F2A84B','#F4B8C4','#C99A49'],'up',110,'bamboo_blind','Slatted Bamboo Venetian-Blind Roll','Instrument Serif','matter_pendulum',"'wght' 400..700",false,'poly',164.81,['E3','G3','A3','B3','D4'],'E2','Dan Bau Monochord Harmonic','lantern_pendulum',126,'S-curve winding karst islands paired with Matter.js hanging Hoi An lantern pendulums.'],
  [18,'MY','Malaysia','Malaysia','Southeast Asia','dark','#0B1E20','#143033','#F4F1E7','#AFC6C6','#E3B860','#EC647C','CounterScrollSkybridge','Counter-Scrolling Twin-Column Skybridge','counter_scroll_twin','pixi','my_hibiscus_pollen','Crimson Bunga Raya & rainforest pollen',['#DF4D68','#E8C868','#6BC4A6'],'down',105,'songket_weave','Gold-Thread Songket Brocade Interlock','Plus Jakarta Sans','batik_stroke_fill',"'wght' 300..800",false,'poly',185.00,['F#3','A3','B3','C#4','E4'],'F#2','Kompang & Sape Lute','tatreez_loom',144,'Left 50vw scrolls up while right 50vw scrolls down around a pinned kinetic skybridge.'],
  [19,'SG','Singapore','Singapore','Southeast Asia','dark','#0D1B22','#162C36','#EFF7F6','#AAC4C8','#65CEB8','#CFA3EA','VoronoiSupertreeMatrix','Zoomable Voronoi Supertree Botanical Matrix','voronoi_zoom','canvas_2d','sg_orchid_mist','Vanda orchid petals & cooling mist',['#C79BE0','#68C4AF','#E0F5F2'],'down',90,'hex_glass_iris','Hexagonal Dewy Glass-Dome Iris','Space Grotesk','proximity_var_weight',"'wght' 200..900",false,'poly',246.94,['B3','C#4','E4','F#4','A4'],'B2','Biophilic Ambient Pulse','mosaic_snap',150,'Organic d3-delaunay Voronoi honeycomb grid zooming clicked botanical cells to full view.'],
  [20,'PH','Philippines','Pilipinas','Southeast Asia','light','#F6F3EC','#EAE4D8','#172638','#44586E','#165088','#CF7940','ArchipelagoMagneticMap','Free-Roam Archipelago Magnetic Island Map','archipelago_free','canvas_2d','ph_capiz_sampaguita','Iridescent Capiz flakes & Sampaguita petals',['#E8F4FA','#FFFFFF','#A8C8DE'],'down',90,'capiz_pane','Sliding Capiz Window-Pane Lattice','Libre Baskerville','chrome_jeepney',"'wght' 400..700",false,'poly',196.00,['G3','B3','C4','D4','F4'],'G2','Kulintang & Pacific Swell','mosaic_snap',138,'Pannable 2D ocean canvas where island heritage plates snap magnetically toward center.'],
  [21,'KH','Cambodia','កម្ពុជា','Southeast Asia','dark','#161722','#222434','#F5EFE6','#BDBCC9','#E6B56A','#C4A472','TorchLitBasRelief','Torch-Lit Sandstone Bas-Relief Frieze','horizontal_frieze','glsl_points','kh_rumduol_godrays','Rumduol flowers in diagonal sunbeams',['#F2C97D','#E8B064','#FFF1CC'],'diagonal',100,'banyan_roots','Parting Silk-Cotton Banyan Roots SVG','Cinzel','chiseled_torch',"'wght' 400..700",false,'fm',138.59,['Db3','Eb3','Gb3','Ab3','Bb3'],'Db2','Roneat Bamboo Xylophone','khachkar_carve',118,'Horizontal sandstone frieze lit dynamically by a cursor-locked warm PointLight torch.'],
  [22,'MM','Myanmar','မြန်မာ','Southeast Asia','dark','#171522','#242134','#F7F0E6','#BFB8CA','#ECBA5C','#F0DC6C','BalloonDriftDiagonal','Diagonal Golden-Hour Balloon Drift','diagonal_drift','canvas_2d','mm_goldleaf_padauk','Gossamer Shwe gold leaf & Padauk petals',['#F2CA52','#E0AD54','#FCE78D'],'up',85,'parasol_spin','16-Segment Pathein Paper-Parasol Spin','Playfair Display','thermal_bob',"'wght' 400..800",false,'poly',146.83,['D3','E3','F#3','A3','B3'],'D2','Saung Harp & Dawn Mist','lantern_pendulum',96,'Diagonal 30-deg drifting horizon floating over Bagan golden-hour temple plains.'],
  [23,'LA','Laos','ລາວ','Southeast Asia','dark','#0E1D24','#182E38','#F4F0E6','#B0C5CC','#E5B45C','#E9E3D2','MekongSlowRibbon','Meditative Mekong Slow-Current Ribbon','slow_river_spline','canvas_2d','la_dokchampa_float','Dok Champa floating on water ripples',['#FFFFFF','#F0C84B','#D9A752'],'ripple',85,'naga_weave','Handwoven Naga Silk-Weave Dissolve','Fraunces','foil_mosaic_stencil',"'wght' 300..700",false,'poly',155.56,['Eb3','F3','G3','Bb3','C4'],'Eb2','Khene Bamboo Organ Drone','calligraphy_ink',130,'High-damping Mekong river spline carrying Luang Prabang temple plates downstream.'],
  [24,'BN','Brunei','Negara Brunei Darussalam','Southeast Asia','dark','#0B2022','#143236','#F6F2E6','#B0C8C8','#E4BE64','#66CEAE','KampongAyerBoardwalk','Reflective Kampong Ayer Water-Stilt Boardwalk','reflective_boardwalk','canvas_2d','bn_simpur_mirror','Golden Simpur petals over mirror water',['#F2C94C','#D8B25C','#7DE0C2'],'down',90,'dome_ripple','Rippling Golden Mosque-Dome Reflection','Cinzel','k24_shimmer',"'wght' 400..700",false,'poly',174.61,['F3','G3','A3','C4','E4'],'F2','Gulintangan Lagoon Resonance','mandala_ring',142,'Over-water stilt pier node-graph anchored above a live reflective water-mirror shader.'],
  [25,'TL','Timor-Leste','Timor-Leste','Southeast Asia','dark','#0C1F2A','#153242','#F4F0E6','#B0C6D0','#E4815E','#ECC068','TaisLoomInterlace','Live-Weaving Tais Loom Grid','loom_interlace','canvas_2d','tl_sandalwood_ochre','Sandalwood motes & crimson fiber sparks',['#D26D4B','#E5B45C','#C43B35'],'dual',95,'tais_zipper','Red-Black-Ochre Tais Textile Zipper','Noto Serif','tribal_band_clip',"'wght' 400..700",false,'duo',164.81,['E3','F#3','G#3','B3','C#4'],'E2','Lakadou Bamboo Zither','tatreez_loom',122,'Horizontal weft and vertical warp panels sliding inward to physically interlace stories.'],

  // ── CENTRAL ASIA (26-30) ───────────────────────────────────────────────────
  [26,'KZ','Kazakhstan','Қазақстан','Central Asia','light','#F4F2EC','#E8E4DA','#142732','#415A68','#0E688A','#D49B3E','OrbitalShanyrakSphere','Orbital Steppe Sphere & Shanyrak Sun Wheel','orbital_sphere','canvas_2d','kz_tulip_feathergrass','Steppe tulip petals & feather-grass seeds',['#E0A83C','#E85D4A','#DCE8EC'],'drift_right',95,'shanyrak_beam','Radiating Golden Shanyrak Lattice Beam','Space Grotesk','eagle_arc_motion',"'wght' 300..700",false,'duo',146.83,['D3','E3','G3','A3','B3'],'D2','Dombra Two-String Gallop','mandala_ring',135,'Refractive glass steppe orb surrounded by cos/sin orbital cards rotating with scroll.'],
  [27,'UZ','Uzbekistan','Oʻzbekiston','Central Asia','dark','#0B1C36','#142E54','#F6F2E9','#B4C4D8','#EAB65B','#3AD0C2','RegistanMajolicaDome','Concave 3D Registan Turquoise Majolica Dome','concave_dome','glsl_points','uz_mulberry_turquoise','Mulberry blossoms & turquoise glaze motes',['#2EC4B6','#F5EFE6','#E0A952'],'down',110,'girih_spiral','Spiraling Girih Star Tessellation','Cormorant Garamond','caravan_trail',"'wght' 400..700",false,'poly',130.81,['C3','D3','Eb3','G3','A3'],'C2','Tanbur & Shashmaqom Vault','girih_tile',148,'Upward-gazing concave turquoise vault with live Sunlight-Angle Azimuth shadow slider.'],
  [28,'TM','Turkmenistan','Türkmenistan','Central Asia','light','#FAF8F4','#F0ECE3','#1F1D1B','#564F4A','#9E2028','#D96A2A','MarbleToCraterDescent','White-Marble Colonnade to Glowing Crater','marble_to_crater','glsl_points','tm_marble_to_embers','Marble dust morphing to crater embers',['#FFFFFF','#E87A35','#FF5522'],'dual',120,'heat_mirage','Desert Sin-UV Heat-Mirage Wave','Cinzel','gul_pulse_breath',"'wght' 400..700",false,'fm',138.59,['Db3','E3','Gb3','Ab3','B3'],'Db2','Dutar & Karakum Fire Pulse','sand_dune_rake',152,'Vertical descent morphing daylight #FAFAFA white marble into #0D0604 Karakum crater glow.'],
  [29,'KG','Kyrgyzstan','Кыргызстан','Central Asia','light','#EEF4F8','#E0EAF0','#172632','#455E6E','#8E2836','#3E80B0','IssykKulMirrorSplit','Horizontal Issyk-Kul Alpine Mirror Split','mirror_split_50_50','canvas_2d','kg_edelweiss_snow','Edelweiss specks & mountain flurry snow',['#FFFFFF','#9AC8E6','#DCEBF5'],'down',110,'lake_ice_crack','Voronoi Cracking Turquoise Lake Ice','Fraunces','felt_horn_stroke',"'wght' 300..800",false,'duo',164.81,['E3','G3','A3','B3','D4'],'E2','Komuz Three-String Alpine Air','origami_fold',118,'50/50 horizontal split with live wavy UV-flipped Issyk-Kul water reflection below.'],
  [30,'TJ','Tajikistan','Тоҷикистон','Central Asia','light','#F0F4F8','#E2E9F0','#1B2430','#4A5A6C','#9E2E3E','#C97A92','PamirSwitchbackPass','Zig-Zagging Pamir Switchback Pass','switchback_bank','canvas_2d','tj_apricot_to_snow','Apricot blossoms shifting to diamond snow',['#F2B8C6','#FFFFFF','#B8D4E8'],'diagonal',105,'granite_canyon','Parting Dual Granite Polygon Canyon Slabs','Instrument Serif','faceted_slice',"'wght' 400..700",false,'duo',155.56,['Eb3','F3','Ab3','Bb3','Db4'],'Eb2','Rubab & Pamir High Pass','khachkar_carve',128,'Hairpin switchback scroll path subtly banking the viewport between -3deg and +3deg.'],

  // ── WEST ASIA & CAUCASUS (31-48) ───────────────────────────────────────────
  [31,'TR','Türkiye','Türkiye','West Asia','dark','#0E1928','#172940','#F6F1E9','#B4C2D2','#3AB8A8','#E8687A','BosphorusEbruSplit','Bosphorus East-West Split & Ebru Flow','dual_suspension_fluid','canvas_2d','tr_tulip_dawnmist','Crimson Ottoman tulips & dawn mist',['#D1495B','#2A9D8F','#E8C882'],'down',100,'ebru_vortex','Swirling Marbled Ebru Pigment Vortex','Playfair Display','whirling_angular',"'wght' 400..800",false,'poly',146.83,['D3','E3','F#3','G3','A3','Bb3'],'D2','Ney & Bağlama Makam Hijaz','ebru_marble',140,'European and Anatolian tracks joined by suspension cables over interactive Ebru marbling.'],
  [32,'SA','Saudi Arabia','المملكة العربية السعودية','West Asia','dark','#14141E','#202030','#F7F1E7','#C2BCC8','#E4BC74','#F2CFA0','AlUlaMirrorMonolith','Mirrored AlUla Desert Monolith Canyon','mirror_canyon','glsl_points','sa_desert_sand_pool','10k shimmering desert sand grains',['#E6C27A','#C99754','#F7DFAA'],'drift_right',150,'dune_wave','Sine-Crest Golden Sand-Dune Wave','Cinzel','sand_point_cloud',"'wght' 400..700",true,'duo',123.47,['B2','D3','E3','F#3','A3'],'B1','Oud & Desert Wind Resonance','sand_dune_rake',158,'Sandstone canyon parallax flanking a mirrored AlUla monolith with pooling sand particles.'],
  [33,'AE','United Arab Emirates','الإمارات العربية المتحدة','West Asia','dark','#0B1424','#15233B','#F6F2EA','#B4C2D4','#E2B86E','#F7E2B2','RainOfLightCanopy','Perforated Rain-of-Light Geometric Canopy','perforated_canopy','canvas_2d','ae_sunlight_falcon','Sunlight bokeh flecks & falcon wisps',['#F6DFAA','#D6AE68','#FFFFFF'],'down',95,'palm_aperture','Geometric Palm-Frond Star Aperture','Plus Jakarta Sans','ultrawide_expand',"'wght' 300..800",true,'poly',138.59,['Db3','Eb3','F3','Ab3','Bb3'],'Db2','Oud & Gulf Mirage Harmonics','girih_tile',146,'Floating glass cards beneath a perforated star-dome canopy casting dappled moving light.'],
  [34,'QA','Qatar','دولة قطر','West Asia','light','#F6F0E8','#EAE1D6','#23191D','#5B4A50','#7F1F3A','#B99A74','DesertRoseCrystalDiscs','Interlocking Desert Rose Gypsum Crystal Discs','colliding_discs','canvas_2d','qa_nacre_champagne','Mother-of-pearl nacre & champagne sand',['#E8D5BC','#FFFFFF','#D4A878'],'drift_right',100,'gypsum_iris','Multi-Blade Gypsum Disc Iris Shutter','Playfair Display','fresnel_pearl',"'wght' 400..800",true,'poly',155.56,['Eb3','F3','G3','Bb3','C4'],'Eb2','Sawti Oud & Gulf Pearl Chime','mosaic_snap',152,'Overlapping angled architectural gypsum ellipse discs colliding at 15-deg to 65-deg tilts.'],
  [35,'OM','Oman','سلطنة عُمان','West Asia','light','#F7F2EA','#ECE3D6','#221D1A','#564D46','#8F4E34','#C97F8E','DhowSailArcs','Billowing Triangular Dhow Sail Arcs','sail_arcs','canvas_2d','om_frankincense_rose','Frankincense smoke wisps & mountain roses',['#E8DFD0','#E8BAC4','#B89B7A'],'drift_right',90,'dhow_sweep','Billowing Canvas Dhow-Sail Sweep','Libre Baskerville','ribbon_wave_calligraphy',"'wght' 400..700",true,'duo',146.83,['D3','E3','F3','A3','C4'],'D2','Omani Oud & Wadi Breeze','calligraphy_ink',148,'Curved triangular sail galleries gliding across turquoise wadis on Framer Motion wind springs.'],
  [36,'KW','Kuwait','دولة الكويت','West Asia','dark','#0B1A30','#142B4C','#F4F0E8','#B0C2D8','#E8DCC8','#48C8DC','TriSphereGravityWells','Tri-Sphere Gravitational Orbit Layout','gravity_spheres','canvas_2d','kw_mosaic_sequins','Flashing blue-turquoise-silver sequins',['#3AB6C9','#E8DCC8','#7EC8E3'],'orbit',105,'disc_mosaic','Circular Blue-Green Disc-Mosaic Dissolve','Space Grotesk','arc_block_snap',"'wght' 300..700",true,'poly',164.81,['E3','F#3','G#3','B3','C#4'],'E2','Gulf Pearl-Diver Drone','mosaic_snap',140,'Three 3D patterned Kuwait spheres exerting magnetic gravity pull on surrounding story cards.'],
  [37,'BH','Bahrain','مملكة البحرين','West Asia','light','#F5F1E9','#E8E1D4','#142D34','#3F5E66','#0D626E','#B69362','PearlOysterClamshell','Hinged 3D Pearl-Oyster Clamshell Cards','clamshell_hinge','canvas_2d','bh_champagne_pearlmist','Champagne pearl-mist micro-orbs',['#F2E0C4','#78C9CF','#FFFFFF'],'up',95,'nacre_wash','Iridescent Nacre Light-Wave Wash','Instrument Serif','dilmun_emboss',"'wght' 400..700",true,'poly',174.61,['F3','G3','Ab3','C4','D4'],'F2','Fjeri Pearl-Song & Sea Mist','mosaic_snap',136,'Dual-half 3D clamshell cards opening on scroll proximity to reveal pearl heritage nodes.'],
  [38,'JO','Jordan','المملكة الأردنية الهاشمية','West Asia','dark','#18141E','#261F30','#F8F0EB','#C9B9BC','#EEA992','#F4CF88','PetraSiqGorgeReveal','Narrow-to-Wide Petra Siq Gorge Reveal','siq_gorge_widen','canvas_2d','jo_sandstone_candle','Rose sandstone dust & candle sparks',['#E6A28C','#F2C77E','#C97A64'],'diagonal',105,'siq_cleft','Jagged Rock-Canyon Cleft Parting','Cormorant Garamond','sand_magnetizer',"'wght' 400..700",true,'duo',130.81,['C3','D3','Eb3','G3','Ab3'],'C2','Rababa & Siq Canyon Echo','sand_dune_rake',154,'Rocky canyon foreground walls widening from 18vw to 100vw to unveil rose-carved Petra.'],
  [39,'LB','Lebanon','لبنان','West Asia','light','#F6F1E7','#EAE2D2','#201D1A','#534C44','#784228','#3B704E','CedarTerraceCascade','Stepped Mediterranean Cedar Terrace Cascade','cedar_terrace_wave','canvas_2d','lb_cedar_orangeblossom','Cedar needles & orange-blossom petals',['#3E704D','#FFFFFF','#C8986E'],'down',95,'cedar_bough','Layered Cedar-Bough Parallax Wipe','Playfair Display','phoenician_morph',"'wght' 400..800",true,'poly',155.56,['Eb3','F3','G3','Bb3','C4'],'Eb2','Oud & Levantine Coast Wave','calligraphy_ink',138,'Cascading stone-terrace ledges stepping down from Baalbek to a Mediterranean wave shader.'],
  [40,'SY','Syria','سوريا','West Asia','dark','#141720','#202532','#F4F0E8','#B8C0CC','#E4C082','#FFFFFF','AblaqStoneBands','Alternating Ablaq Black-and-Ivory Bands','ablaq_opposing_bands','canvas_2d','sy_damascene_jasmine','Spinning white Damascene jasmine blossoms',['#FFFFFF','#F0EAE1','#D6B47C'],'down',90,'ablaq_lock','Interlocking Horizontal Ablaq Masonry Lock','Libre Baskerville','brass_stroke_trace',"'wght' 400..700",true,'poly',138.59,['Db3','D3','F3','Gb3','Ab3'],'Db2','Qanun & Courtyard Fountain','girih_tile',142,'Opposing alternating dark-basalt and warm-limestone stripes sliding past one another on scroll.'],
  [41,'IQ','Iraq','جمهورية العراق','West Asia','dark','#0C182E','#15284A','#F6F0E6','#B3C2D6','#E8BE70','#49AAF0','TwinRiverZiggurat','Twin-River (Tigris-Euphrates) Ziggurat','twin_river_ziggurat','canvas_2d','iq_datepalm_earth','Date-palm pollen & baked-earth motes',['#DFB46B','#3B9EE8','#C89A58'],'up',100,'ishtar_gate','Glazed Ishtar Cobalt-Brick Sliding Gate','Noto Serif','cuneiform_assemble',"'wght' 400..700",true,'duo',123.47,['B2','C3','D#3','E3','F#3'],'B1','Iraqi Oud & Twin-River Flow','girih_tile',148,'Stepped pyramidal earthen centerpiece flanked by dual glowing blue river ribbons.'],
  [42,'YE','Yemen','اليمن','West Asia','dark','#171622','#242234','#F6F0E6','#C0B8C8','#E8AB62','#DC6250','QamariyaTowerGrid','Sky-High Mud-Brick Tower & Qamariya Grid','tower_qamariya_grid','canvas_2d','ye_socotra_dragon','Socotra Dragon Blood resin droplets',['#C44A3A','#DF9F57','#8CC9A8'],'down',90,'qamariya_bloom','Qamariya Stained-Glass Half-Moon Bloom','Fraunces','gypsum_cutout',"'wght' 300..800",true,'duo',130.81,['C3','D3','F3','G3','A3'],'C2','Qanbus Lute & Highland Mist','khachkar_carve',136,'Tall vertical Shibam masonry columns crowned with semicircular Qamariya stained-glass arches.'],
  [43,'PS','Palestine','فلسطين','West Asia','light','#F5F0E6','#E9E1D2','#221B1A','#554845','#9B2F2F','#537444','TatreezEmbroideryMatrix','Live-Stitching Tatreez Embroidery Matrix','tatreez_stitch_grid','canvas_2d','ps_olive_leaves','3D flipping silvery-green olive leaves',['#809C6E','#4F6B42','#D6CFC2'],'down',90,'tatreez_wipe','Running Embroidery-Thread Cross-Wipe','Instrument Serif','cross_stitch_morph',"'wght' 400..700",true,'poly',146.83,['D3','E3','F3','A3','Bb3'],'D2','Oud & Ancient Olive Grove','tatreez_loom',140,'Vaulted limestone grid where crimson-and-black Tatreez cross-stitches thread on scroll.'],
  [44,'IL','Israel','ישראל','West Asia','light','#F4F0E6','#E7E1D2','#1B2632','#47596A','#1C5292','#B89448','BauhausLimestoneSplit','White Bauhaus Balcony Meets Golden Stone','bauhaus_limestone_split','canvas_2d','il_limestone_almond','Limestone dust motes & almond blossoms',['#FFFFFF','#E8D09E','#D9B878'],'down',85,'prism_split','Refractive Sun-Prism Chromatic Split','Space Grotesk','balcony_curve_sans',"'wght' 300..700",true,'poly',164.81,['E3','F3','G#3','A3','B3'],'E2','Mediterranean Acoustic Harmonic','origami_fold',150,'Sweeping 80px-radius Tel-Aviv Bauhaus curves paired against textured golden limestone walls.'],
  [45,'CY','Cyprus','Κύπρος','West Asia','light','#F6F2EA','#EAE4D8','#20201C','#545147','#805334','#2E8A86','RomanMosaicWheel','Circular Roman Floor-Mosaic & Sea-Foam Wheel','mosaic_wheel_5','canvas_2d','cy_seaspray_cyclamen','Sea-spray mist & golden cyclamen petals',['#43B3AE','#E8C868','#D4F0F2'],'drift_right',95,'tesserae_snap','2,500-Tesserae Mosaic Tiles Snap','Libre Baskerville','copper_patina_interp',"'wght' 400..700",false,'poly',196.00,['G3','A3','B3','D4','E4'],'G2','Lyra & Mediterranean Surf','mosaic_snap',134,'360-deg Paphos floor-mosaic wheel snapping cleanly into 5 (72-deg) coastal & mountain sectors.'],
  [46,'GE','Georgia','საქართველო','West Asia','dark','#191220','#271D32','#F6EDF0','#C4B4C2','#E07288','#E5B454','QvevriFluidScroll','Deep Burgundy Qvevri Fluid-Swirl Scroll','qvevri_fluid_float','canvas_2d','ge_saperavi_clouds','Ruby Saperavi grape leaves & cloud wisps',['#9E2842','#C95A6E','#DCE4EC'],'down',95,'wine_vortex','Spiral Velvet Wine-Vortex GLSL Entry','Fraunces','mkhedruli_polyphonic',"'wght' 300..800",false,'poly',130.81,['C3','Eb3','F3','G3','Bb3'],'C2','3-Voice Polyphonic Georgian Chord','ebru_marble',124,'Vertical Svaneti stonework cards floating atop a reactive burgundy wine-fluid swirl.'],
  [47,'AM','Armenia','Հայաստան','West Asia','dark','#1A1522','#292134','#F7ECE8','#C4B6BC','#E89A8A','#E05264','KhachkarStoneLace','Volcanic Pink-Tufa Khachkar Stone-Lace Carve','khachkar_carve','canvas_2d','am_pomegranate_apricot','Ruby pomegranate arils & apricot petals',['#C42E42','#F2B8A0','#E89B8C'],'down',95,'khachkar_stencil','Laser-Cut Stone-Lace Stencil Dissolve','Noto Serif','normal_relief_chisel',"'wght' 400..700",false,'duo',146.83,['D3','Eb3','F#3','G3','A3'],'D2','Duduk Apricot-Wood Lament','khachkar_carve',132,'Warm pink-tufa slabs etched with live-drawing Khachkar infinity-knot SVG borders.'],
  [48,'AZ','Azerbaijan','Azərbaycan','West Asia','dark','#0D1728','#162640','#F4F0E8','#B2C2D4','#EEA452','#44C4BE','ZeroCornerFlameCurve','Zero-Corner Fluid Flame-Curve & Shebeke','zero_corner_flame','canvas_2d','az_eternal_flame_shebeke','Upward saffron sparks & stained-glass motes',['#E89B4C','#F2C94C','#38B2AC'],'dual',110,'flame_ribbon','Silk-and-Flame Ribbon Wave GLSL','Space Grotesk','wave_crest_glide',"'wght' 300..700",false,'poly',138.59,['Db3','E3','F#3','Ab3','B3'],'Db2','Tar & Mugham Eternal Flame','ebru_marble',138,'100% zero-corner undulating Bezier ribbons paired with Shebeke colored-glass geometry.'],
]

export const ASIA48_TECH_MANIFEST: CountryTechManifest[] = RAW_SPECS_48.map((e) => ({
  order: e[0],
  iso2: e[1],
  name: e[2],
  nativeName: e[3],
  subregion: e[4],
  surfaceMode: e[5],
  bgHex: e[6],
  elevHex: e[7],
  inkHex: e[8],
  mutedHex: e[9],
  accentHex: e[10],
  secondaryHex: e[11],
  pageMethods: getCountryPageMethods(e[1], e[0]),
  layoutEngine: e[12],
  layoutTitle: e[13],
  layoutDescription: e[34],
  scrollMode: e[14],
  particleEngine: e[15],
  particleShaderPreset: e[16],
  particleMotif: e[17],
  particleColors: e[18],
  particleDirection: e[19],
  particleCount: e[20],
  transitionGLSL: e[21],
  transitionLabel: e[22],
  kineticFontConfig: {
    family: e[23],
    mode: e[24],
    variableAxes: e[25],
    trackingEm: e[24] === 'ultrawide_expand' ? 0.14 : e[24] === 'split_flap_board' ? 0.08 : 0.02,
    rtlSafe: e[26],
  },
  toneHarmony: {
    synth: e[27],
    rootHz: e[28],
    scaleNotes: e[29],
    droneNote: e[30],
    filterCutoffHz: e[5] === 'dark' ? 520 : 780,
    accentLabel: e[31],
  },
  craftSimKind: e[32],
  sunAzimuthDefault: e[33],
  hasNormalMapDepth: true,
}))

export const ASIA48_TECH_BY_ISO: Record<string, CountryTechManifest> = Object.fromEntries(
  ASIA48_TECH_MANIFEST.map((c) => [c.iso2, c])
)

export function getCountryTechManifest(iso2: string | undefined): CountryTechManifest {
  const key = (iso2 ?? 'IN').toUpperCase()
  return ASIA48_TECH_BY_ISO[key] ?? ASIA48_TECH_BY_ISO.IN
}

export const ALL_ASIA48_ISOS = ASIA48_TECH_MANIFEST.map((c) => c.iso2)
