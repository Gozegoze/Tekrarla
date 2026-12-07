/**
 * The French side of the cards, for a family whose child learns French.
 * Keyed by the card ids of words.ts, which never change. The owner wrote these forms:
 * they are shown and spoken exactly as written here, never generated.
 */
export type FrenchWord = {
  /** The French form shown big and spoken, with its article when it has one. */
  fr: string;
  /** Spoken after the word and shown on the card ("miaou miaou"). */
  sound?: string;
};

export const FR_WORDS: Record<string, FrenchWord> = {
  // Aile
  "aile-anne": { fr: "maman" }, // anne
  "aile-baba": { fr: "papa" }, // baba
  "aile-bebek": { fr: "le bébé" }, // bebek
  "aile-nene": { fr: "mamie" }, // nene
  "aile-dede": { fr: "papi" }, // dede
  "aile-anneanne": { fr: "mamie" }, // anneanne
  "aile-teyze": { fr: "tata" }, // teyze
  "aile-dayi": { fr: "tonton" }, // dayı
  "aile-kuzen": { fr: "le cousin" }, // kuzen
  "aile-abla": { fr: "la grande sœur" }, // abla
  "aile-abi": { fr: "le grand frère" }, // abi
  "aile-ben": { fr: "moi" }, // ben
  "aile-sen": { fr: "toi" }, // sen
  // Hayvanlar
  "hayvanlar-kedi": { fr: "le chat", sound: "miaou miaou" }, // kedi
  "hayvanlar-kopek": { fr: "le chien", sound: "ouaf ouaf" }, // köpek
  "hayvanlar-kus": { fr: "l'oiseau", sound: "cui-cui" }, // kuş
  "hayvanlar-inek": { fr: "la vache", sound: "meuh" }, // inek
  "hayvanlar-koyun": { fr: "le mouton", sound: "bêê" }, // koyun
  "hayvanlar-ordek": { fr: "le canard", sound: "coin-coin" }, // ördek
  "hayvanlar-tavuk": { fr: "la poule", sound: "cot cot codet" }, // tavuk
  "hayvanlar-ari": { fr: "l'abeille", sound: "bzzz" }, // arı
  "hayvanlar-kurbaga": { fr: "la grenouille", sound: "croâ croâ" }, // kurbağa
  "hayvanlar-balik": { fr: "le poisson" }, // balık
  "hayvanlar-tavsan": { fr: "le lapin" }, // tavşan
  "hayvanlar-at": { fr: "le cheval", sound: "hiii" }, // at
  "hayvanlar-aslan": { fr: "le lion", sound: "roaaar" }, // aslan
  "hayvanlar-fil": { fr: "l'éléphant" }, // fil
  // Yemek
  "yemek-su": { fr: "l'eau" }, // su
  "yemek-sut": { fr: "le lait" }, // süt
  "yemek-mama": { fr: "miam miam" }, // mama
  "yemek-ekmek": { fr: "le pain" }, // ekmek
  "yemek-elma": { fr: "la pomme" }, // elma
  "yemek-muz": { fr: "la banane" }, // muz
  "yemek-cilek": { fr: "la fraise" }, // çilek
  "yemek-uzum": { fr: "le raisin" }, // üzüm
  "yemek-portakal": { fr: "l'orange" }, // portakal
  "yemek-peynir": { fr: "le fromage" }, // peynir
  "yemek-yumurta": { fr: "l'œuf" }, // yumurta
  "yemek-corba": { fr: "la soupe" }, // çorba
  "yemek-kurabiye": { fr: "le biscuit" }, // kurabiye
  // Vücut
  "vucut-goz": { fr: "l'œil" }, // göz
  "vucut-burun": { fr: "le nez" }, // burun
  "vucut-agiz": { fr: "la bouche" }, // ağız
  "vucut-kulak": { fr: "l'oreille" }, // kulak
  "vucut-dis": { fr: "la dent" }, // diş
  "vucut-sac": { fr: "les cheveux" }, // saç
  "vucut-el": { fr: "la main" }, // el
  "vucut-parmak": { fr: "le doigt" }, // parmak
  "vucut-ayak": { fr: "le pied" }, // ayak
  // Evde
  "evde-top": { fr: "la balle" }, // top
  "evde-oyuncak": { fr: "le jouet" }, // oyuncak
  "evde-araba": { fr: "la voiture", sound: "vroum vroum" }, // araba
  "evde-otobus": { fr: "le bus" }, // otobüs
  "evde-kitap": { fr: "le livre" }, // kitap
  "evde-ayakkabi": { fr: "les chaussures" }, // ayakkabı
  "evde-sapka": { fr: "le chapeau" }, // şapka
  "evde-yatak": { fr: "le lit" }, // yatak
  "evde-banyo": { fr: "le bain" }, // banyo
  "evde-kasik": { fr: "la cuillère" }, // kaşık
  "evde-cicek": { fr: "la fleur" }, // çiçek
  "evde-agac": { fr: "l'arbre" }, // ağaç
  "evde-gunes": { fr: "le soleil" }, // güneş
  "evde-ay": { fr: "la lune" }, // ay
  // Renkler
  "renkler-kirmizi": { fr: "rouge" }, // kırmızı
  "renkler-mavi": { fr: "bleu" }, // mavi
  "renkler-sari": { fr: "jaune" }, // sarı
  "renkler-yesil": { fr: "vert" }, // yeşil
  "renkler-beyaz": { fr: "blanc" }, // beyaz
  "renkler-siyah": { fr: "noir" }, // siyah
  "renkler-bir": { fr: "un" }, // bir
  "renkler-iki": { fr: "deux" }, // iki
  "renkler-uc": { fr: "trois" }, // üç
  "renkler-buyuk": { fr: "grand" }, // büyük
  "renkler-kucuk": { fr: "petit" }, // küçük
  "renkler-sicak": { fr: "chaud" }, // sıcak
  "renkler-soguk": { fr: "froid" }, // soğuk
  // Küçük sözler
  "sozler-merhaba": { fr: "bonjour" }, // merhaba
  "sozler-bay-bay": { fr: "au revoir" }, // bay bay
  "sozler-evet": { fr: "oui" }, // evet
  "sozler-hayir": { fr: "non" }, // hayır
  "sozler-lutfen": { fr: "s'il te plaît" }, // lütfen
  "sozler-tesekkurler": { fr: "merci" }, // teşekkürler
  "sozler-daha": { fr: "encore" }, // daha
  "sozler-bitti": { fr: "fini !" }, // bitti
  "sozler-tamam": { fr: "d'accord" }, // tamam
  "sozler-aferin": { fr: "bravo !" }, // aferin
  "sozler-uf": { fr: "bobo" }, // uf
  "sozler-kaka": { fr: "beurk !" }, // kaka
  "sozler-cici": { fr: "joli" }, // cici
  // Cümleler
  "cumleler-anne-gel": { fr: "Maman, viens !" }, // Anne, gel !
  "cumleler-su-istiyorum": { fr: "Je veux de l'eau." }, // Su istiyorum.
  "cumleler-biraz-daha": { fr: "Encore un peu." }, // Biraz daha.
  "cumleler-hepsi-bitti": { fr: "Tout est fini !" }, // Hepsi bitti !
  "cumleler-bu-ne": { fr: "C'est quoi ?" }, // Bu ne ?
  "cumleler-top-nerede": { fr: "Où est la balle ?" }, // Top nerede ?
  "cumleler-iste-burada": { fr: "Le voilà !" }, // İşte burada !
  "cumleler-hadi-gidelim": { fr: "Allez, on y va !" }, // Hadi gidelim !
  "cumleler-kucak-anne": { fr: "Dans les bras, maman !" }, // Kucak, anne !
  "cumleler-ben-yaparim": { fr: "C'est moi qui fais !" }, // Ben yaparım.
  "cumleler-gunaydin": { fr: "Bonjour !" }, // Günaydın !
  "cumleler-iyi-geceler": { fr: "Bonne nuit." }, // İyi geceler.
  "cumleler-afiyet-olsun": { fr: "Bon appétit !" }, // Afiyet olsun !
  "cumleler-seni-seviyorum": { fr: "Je t'aime." }, // Seni seviyorum.
  "cumleler-uf-oldu": { fr: "J'ai bobo." }, // Uf oldu.
  "cumleler-kedi-uyuyor": { fr: "Le chat dort." }, // Kedi uyuyor.
  "cumleler-araba-gidiyor": { fr: "La voiture roule." }, // Araba gidiyor.
  "cumleler-kus-ucuyor": { fr: "L'oiseau vole." }, // Kuş uçuyor.
  "cumleler-elleri-yikayalim": { fr: "On se lave les mains." }, // Elleri yıkayalım.
  "cumleler-tesekkur-ederim": { fr: "Merci beaucoup." }, // Teşekkür ederim.
};

/** Big title of each category for a French-learning family; the Turkish name is the subtitle. */
export const FR_CATEGORY_TITLES: Record<string, string> = {
  ailem: "Ma famille",
  aile: "La famille",
  hayvanlar: "Les animaux",
  yemek: "À manger",
  vucut: "Le corps",
  evde: "À la maison",
  renkler: "Couleurs et chiffres",
  sozler: "Petits mots",
  cumleler: "Petites phrases",
  cumle: "Jeu des petits mots",
};
