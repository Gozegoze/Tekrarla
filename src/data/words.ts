/**
 * All the content of Tekrarla ! lives here, so words can be edited easily.
 *
 * A word needs: id, emoji (fallback picture), tr (Turkish, spoken), fr (French).
 *  - id: never change it once voices are recorded, a recording is attached to its card by this id.
 *        For a new word, write "<category id>-<word without accents>".
 * Optional:
 *  - sound: spoken after the word and shown on the card ("miyav miyav")
 *  - image: name of an illustration in src/assets/cards/<image>.webp
 *           (without it, or if the file is missing, the emoji is shown)
 *  - blob:  a CSS colour, the picture is a big blob of that colour
 *  - balls: a number, the picture is that many balls
 */
/**
 * For a family whose child learns French (src/lib/content.ts), the same shape is used with
 * `tr` holding the learned text (shown big and spoken) and `fr` the helper translation.
 */
export type Word = {
  /** Stable name of the card, used to attach its recorded voice. */
  id: string;
  emoji: string;
  tr: string;
  fr: string;
  sound?: string;
  image?: string;
  blob?: string;
  balls?: number;
  /** Set by the app for words added from the parent screen (never written in this file). */
  imageUrl?: string;
  addedAt?: string;
  /** Set by the app for family cards: the picture is a round photo. */
  photo?: boolean;
};

export type Category = {
  id: string;
  /** Fallback icon of the category pill. */
  emoji: string;
  /** Illustration used as the pill icon (same naming as Word.image). */
  image?: string;
  tr: string;
  fr: string;
  /** Short Turkish description, shown instead of `fr` when the parent interface is in Turkish. */
  hintTr: string;
  /** Phrases use a smaller Turkish text so they fit on two lines. */
  phrases?: boolean;
  words: Word[];
  /** The phrase game: sentence frames shown instead of a plain list of words. */
  frames?: Frame[];
};

/**
 * One noun of the phrase game. The ending is written here, never computed:
 * root + ending is the word as it appears in the sentence ("elma" + "yı").
 */
export type FrameItem = {
  id: string;
  emoji: string;
  root: string;
  ending: string;
  /** The word alone, spoken before the sentence. */
  base: string;
  /** French sentence. */
  fr: string;
  image?: string;
  /**
   * French game only (frames.fr.ts): the small word(s) shown in colour before the noun, and
   * the full sentence exactly as written. `fr` is then the Turkish meaning.
   */
  lead?: string;
  sentence?: string;
};

/**
 * A sentence frame: "___" is replaced by root + ending.
 * Its colour is the token --frame-<id> in src/styles.css.
 */
export type Frame = {
  id: string;
  tr: string;
  fr: string;
  /** The ending rule, shown in the yellow tag. */
  rule: string;
  /** The same rule for a parent interface in Turkish. */
  ruleTr: string;
  items: FrameItem[];
};

/** Shown under the frame buttons of the phrase game. */
export const FRAME_EXPLANATION =
  "Même phrase, mot différent : la fin du mot change selon son rôle, et la couleur la montre. La voyelle de la fin suit celle du mot (elmayı, kediye, topu), et certaines consonnes s'adoucissent (kitap, kitabı ; köpek, köpeğe).";
export const FRAME_EXPLANATION_TR =
  "Aynı cümle, farklı kelime: kelimenin sonu görevine göre değişir, renk de bunu gösterir. Sondaki ünlü kelimenin ünlüsüne uyar (elmayı, kediye, topu), bazı ünsüzler de yumuşar (kitap, kitabı ; köpek, köpeğe).";

export const DEFAULT_CATEGORY_ID = "hayvanlar";

export const CATEGORIES: Category[] = [
  {
    id: "aile",
    emoji: "👨‍👩‍👧",
    image: "anne",
    tr: "Aile",
    fr: "famille",
    hintTr: "aile üyeleri",
    words: [
      { id: "aile-anne", emoji: "👩", tr: "anne", fr: "maman", image: "anne" },
      { id: "aile-baba", emoji: "👨", tr: "baba", fr: "papa", image: "baba" },
      { id: "aile-bebek", emoji: "👶", tr: "bebek", fr: "bébé", image: "bebek" },
      { id: "aile-nene", emoji: "👵", tr: "nene", fr: "mamie", image: "nene" },
      { id: "aile-dede", emoji: "👴", tr: "dede", fr: "papi", image: "dede" },
      {
        id: "aile-anneanne",
        emoji: "👵",
        tr: "anneanne",
        fr: "grand-mère (maman de maman)",
        image: "anneanne",
      },
      { id: "aile-teyze", emoji: "👩", tr: "teyze", fr: "tante (sœur de maman)", image: "teyze" },
      { id: "aile-dayi", emoji: "👨", tr: "dayı", fr: "oncle (frère de maman)", image: "dayi" },
      { id: "aile-kuzen", emoji: "🧒", tr: "kuzen", fr: "cousin, cousine", image: "kuzen" },
      { id: "aile-abla", emoji: "👧", tr: "abla", fr: "grande sœur", image: "abla" },
      { id: "aile-abi", emoji: "👦", tr: "abi", fr: "grand frère", image: "abi" },
      { id: "aile-ben", emoji: "🙋", tr: "ben", fr: "moi", image: "ben" },
      { id: "aile-sen", emoji: "🫵", tr: "sen", fr: "toi", image: "sen" },
    ],
  },
  {
    id: "hayvanlar",
    emoji: "🐱",
    image: "kedi",
    tr: "Hayvanlar",
    fr: "animaux",
    hintTr: "hayvanlar ve sesleri",
    words: [
      {
        id: "hayvanlar-kedi",
        emoji: "🐱",
        tr: "kedi",
        fr: "chat",
        sound: "miyav miyav",
        image: "kedi",
      },
      {
        id: "hayvanlar-kopek",
        emoji: "🐶",
        tr: "köpek",
        fr: "chien",
        sound: "hav hav",
        image: "kopek",
      },
      { id: "hayvanlar-kus", emoji: "🐦", tr: "kuş", fr: "oiseau", sound: "cik cik", image: "kus" },
      { id: "hayvanlar-inek", emoji: "🐮", tr: "inek", fr: "vache", sound: "möö", image: "inek" },
      {
        id: "hayvanlar-koyun",
        emoji: "🐑",
        tr: "koyun",
        fr: "mouton",
        sound: "mee",
        image: "koyun",
      },
      {
        id: "hayvanlar-ordek",
        emoji: "🦆",
        tr: "ördek",
        fr: "canard",
        sound: "vak vak",
        image: "ordek",
      },
      {
        id: "hayvanlar-tavuk",
        emoji: "🐔",
        tr: "tavuk",
        fr: "poule",
        sound: "gıt gıdak",
        image: "tavuk",
      },
      {
        id: "hayvanlar-ari",
        emoji: "🐝",
        tr: "arı",
        fr: "abeille",
        sound: "vız vız",
        image: "ari",
      },
      {
        id: "hayvanlar-kurbaga",
        emoji: "🐸",
        tr: "kurbağa",
        fr: "grenouille",
        sound: "vrak vrak",
        image: "kurbaga",
      },
      { id: "hayvanlar-balik", emoji: "🐟", tr: "balık", fr: "poisson", image: "balik" },
      { id: "hayvanlar-tavsan", emoji: "🐰", tr: "tavşan", fr: "lapin", image: "tavsan" },
      { id: "hayvanlar-at", emoji: "🐴", tr: "at", fr: "cheval", image: "at" },
      { id: "hayvanlar-aslan", emoji: "🦁", tr: "aslan", fr: "lion", image: "aslan" },
      { id: "hayvanlar-fil", emoji: "🐘", tr: "fil", fr: "éléphant", image: "fil" },
    ],
  },
  {
    id: "yemek",
    emoji: "🍎",
    image: "elma",
    tr: "Yemek",
    fr: "nourriture",
    hintTr: "yiyecek ve içecekler",
    words: [
      { id: "yemek-su", emoji: "💧", tr: "su", fr: "eau", image: "su" },
      { id: "yemek-sut", emoji: "🥛", tr: "süt", fr: "lait", image: "sut" },
      { id: "yemek-mama", emoji: "🍽️", tr: "mama", fr: "à manger (mot de bébé)", image: "mama" },
      { id: "yemek-ekmek", emoji: "🍞", tr: "ekmek", fr: "pain", image: "ekmek" },
      { id: "yemek-elma", emoji: "🍎", tr: "elma", fr: "pomme", image: "elma" },
      { id: "yemek-muz", emoji: "🍌", tr: "muz", fr: "banane", image: "muz" },
      { id: "yemek-cilek", emoji: "🍓", tr: "çilek", fr: "fraise", image: "cilek" },
      { id: "yemek-uzum", emoji: "🍇", tr: "üzüm", fr: "raisin", image: "uzum" },
      { id: "yemek-portakal", emoji: "🍊", tr: "portakal", fr: "orange", image: "portakal" },
      { id: "yemek-peynir", emoji: "🧀", tr: "peynir", fr: "fromage", image: "peynir" },
      { id: "yemek-yumurta", emoji: "🥚", tr: "yumurta", fr: "œuf", image: "yumurta" },
      { id: "yemek-corba", emoji: "🥣", tr: "çorba", fr: "soupe", image: "corba" },
      { id: "yemek-kurabiye", emoji: "🍪", tr: "kurabiye", fr: "biscuit", image: "kurabiye" },
    ],
  },
  {
    id: "vucut",
    emoji: "👃",
    image: "burun",
    tr: "Vücut",
    fr: "corps",
    hintTr: "vücudumuz",
    words: [
      { id: "vucut-goz", emoji: "👁️", tr: "göz", fr: "œil", image: "goz" },
      { id: "vucut-burun", emoji: "👃", tr: "burun", fr: "nez", image: "burun" },
      { id: "vucut-agiz", emoji: "👄", tr: "ağız", fr: "bouche", image: "agiz" },
      { id: "vucut-kulak", emoji: "👂", tr: "kulak", fr: "oreille", image: "kulak" },
      { id: "vucut-dis", emoji: "🦷", tr: "diş", fr: "dent", image: "dis" },
      { id: "vucut-sac", emoji: "💇", tr: "saç", fr: "cheveux", image: "sac" },
      { id: "vucut-el", emoji: "✋", tr: "el", fr: "main", image: "el" },
      { id: "vucut-parmak", emoji: "☝️", tr: "parmak", fr: "doigt", image: "parmak" },
      { id: "vucut-ayak", emoji: "🦶", tr: "ayak", fr: "pied", image: "ayak" },
    ],
  },
  {
    id: "evde",
    emoji: "🧸",
    image: "oyuncak",
    tr: "Evde",
    fr: "à la maison",
    hintTr: "ev ve çevresi",
    words: [
      { id: "evde-top", emoji: "⚽", tr: "top", fr: "balle", image: "top" },
      { id: "evde-oyuncak", emoji: "🧸", tr: "oyuncak", fr: "jouet", image: "oyuncak" },
      {
        id: "evde-araba",
        emoji: "🚗",
        tr: "araba",
        fr: "voiture",
        sound: "dıt dıt",
        image: "araba",
      },
      { id: "evde-otobus", emoji: "🚌", tr: "otobüs", fr: "bus", image: "otobus" },
      { id: "evde-kitap", emoji: "📖", tr: "kitap", fr: "livre", image: "kitap" },
      { id: "evde-ayakkabi", emoji: "👟", tr: "ayakkabı", fr: "chaussures", image: "ayakkabi" },
      { id: "evde-sapka", emoji: "👒", tr: "şapka", fr: "chapeau", image: "sapka" },
      { id: "evde-yatak", emoji: "🛏️", tr: "yatak", fr: "lit", image: "yatak" },
      { id: "evde-banyo", emoji: "🛁", tr: "banyo", fr: "bain", image: "banyo" },
      { id: "evde-kasik", emoji: "🥄", tr: "kaşık", fr: "cuillère", image: "kasik" },
      { id: "evde-cicek", emoji: "🌸", tr: "çiçek", fr: "fleur", image: "cicek" },
      { id: "evde-agac", emoji: "🌳", tr: "ağaç", fr: "arbre", image: "agac" },
      { id: "evde-gunes", emoji: "☀️", tr: "güneş", fr: "soleil", image: "gunes" },
      { id: "evde-ay", emoji: "🌙", tr: "ay", fr: "lune", image: "ay" },
    ],
  },
  {
    id: "renkler",
    emoji: "🎨",
    image: "palet",
    tr: "Renkler",
    fr: "couleurs, chiffres, contraires",
    hintTr: "renkler, sayılar, zıtlıklar",
    words: [
      { id: "renkler-kirmizi", emoji: "🔴", tr: "kırmızı", fr: "rouge", blob: "#e2393f" },
      { id: "renkler-mavi", emoji: "🔵", tr: "mavi", fr: "bleu", blob: "#2f7fe0" },
      { id: "renkler-sari", emoji: "🟡", tr: "sarı", fr: "jaune", blob: "#ffc83d" },
      { id: "renkler-yesil", emoji: "🟢", tr: "yeşil", fr: "vert", blob: "#3fae5a" },
      { id: "renkler-beyaz", emoji: "⚪", tr: "beyaz", fr: "blanc", blob: "#ffffff" },
      { id: "renkler-siyah", emoji: "⚫", tr: "siyah", fr: "noir", blob: "#1c1c1c" },
      { id: "renkler-bir", emoji: "☝️", tr: "bir", fr: "un", balls: 1 },
      { id: "renkler-iki", emoji: "✌️", tr: "iki", fr: "deux", balls: 2 },
      { id: "renkler-uc", emoji: "🤟", tr: "üç", fr: "trois", balls: 3 },
      { id: "renkler-buyuk", emoji: "🐘", tr: "büyük", fr: "grand", image: "fil" },
      { id: "renkler-kucuk", emoji: "🐭", tr: "küçük", fr: "petit", image: "fare" },
      { id: "renkler-sicak", emoji: "🔥", tr: "sıcak", fr: "chaud", image: "ates" },
      { id: "renkler-soguk", emoji: "🧊", tr: "soğuk", fr: "froid", image: "buz" },
    ],
  },
  {
    id: "sozler",
    emoji: "👋",
    image: "merhaba",
    tr: "Küçük sözler",
    fr: "petits mots",
    hintTr: "kısa sözler",
    words: [
      { id: "sozler-merhaba", emoji: "👋", tr: "merhaba", fr: "bonjour", image: "merhaba" },
      { id: "sozler-bay-bay", emoji: "👋", tr: "bay bay", fr: "au revoir", image: "bay-bay" },
      { id: "sozler-evet", emoji: "👍", tr: "evet", fr: "oui", image: "evet" },
      { id: "sozler-hayir", emoji: "🙅", tr: "hayır", fr: "non", image: "hayir" },
      { id: "sozler-lutfen", emoji: "🙏", tr: "lütfen", fr: "s'il te plaît", image: "lutfen" },
      {
        id: "sozler-tesekkurler",
        emoji: "💛",
        tr: "teşekkürler",
        fr: "merci",
        image: "tesekkurler",
      },
      { id: "sozler-daha", emoji: "➕", tr: "daha", fr: "encore", image: "daha" },
      { id: "sozler-bitti", emoji: "✅", tr: "bitti", fr: "fini", image: "bitti" },
      { id: "sozler-tamam", emoji: "👌", tr: "tamam", fr: "d'accord", image: "tamam" },
      { id: "sozler-aferin", emoji: "👏", tr: "aferin", fr: "bravo", image: "aferin" },
      { id: "sozler-uf", emoji: "🤕", tr: "uf", fr: "bobo", image: "uf" },
      { id: "sozler-kaka", emoji: "🚫", tr: "kaka", fr: "beurk, sale", image: "kaka" },
      { id: "sozler-cici", emoji: "🌟", tr: "cici", fr: "joli, gentil", image: "cici" },
    ],
  },
  {
    id: "cumleler",
    emoji: "💬",
    image: "balon",
    tr: "Cümleler",
    fr: "petites phrases",
    hintTr: "kısa cümleler",
    phrases: true,
    words: [
      {
        id: "cumleler-anne-gel",
        emoji: "🤗",
        tr: "Anne, gel !",
        fr: "Maman, viens !",
        image: "gel",
      },
      {
        id: "cumleler-su-istiyorum",
        emoji: "💧",
        tr: "Su istiyorum.",
        fr: "Je veux de l'eau.",
        image: "su",
      },
      {
        id: "cumleler-biraz-daha",
        emoji: "➕",
        tr: "Biraz daha.",
        fr: "Encore un peu.",
        image: "daha",
      },
      {
        id: "cumleler-hepsi-bitti",
        emoji: "🍽️",
        tr: "Hepsi bitti !",
        fr: "Tout est fini !",
        image: "bos-tabak",
      },
      { id: "cumleler-bu-ne", emoji: "❓", tr: "Bu ne ?", fr: "C'est quoi ?", image: "bu-ne" },
      {
        id: "cumleler-top-nerede",
        emoji: "⚽",
        tr: "Top nerede ?",
        fr: "Où est la balle ?",
        image: "top",
      },
      {
        id: "cumleler-iste-burada",
        emoji: "👉",
        tr: "İşte burada !",
        fr: "Le voilà !",
        image: "iste",
      },
      {
        id: "cumleler-hadi-gidelim",
        emoji: "🚶",
        tr: "Hadi gidelim !",
        fr: "Allez, on y va !",
        image: "hadi",
      },
      {
        id: "cumleler-kucak-anne",
        emoji: "🤱",
        tr: "Kucak, anne !",
        fr: "Dans les bras, maman !",
        image: "kucak",
      },
      {
        id: "cumleler-ben-yaparim",
        emoji: "💪",
        tr: "Ben yaparım.",
        fr: "Je fais toute seule.",
        image: "yaparim",
      },
      {
        id: "cumleler-gunaydin",
        emoji: "🌅",
        tr: "Günaydın !",
        fr: "Bonjour (le matin)",
        image: "gunaydin",
      },
      {
        id: "cumleler-iyi-geceler",
        emoji: "🌙",
        tr: "İyi geceler.",
        fr: "Bonne nuit.",
        image: "ay",
      },
      {
        id: "cumleler-afiyet-olsun",
        emoji: "😋",
        tr: "Afiyet olsun !",
        fr: "Bon appétit !",
        image: "afiyet",
      },
      {
        id: "cumleler-seni-seviyorum",
        emoji: "❤️",
        tr: "Seni seviyorum.",
        fr: "Je t'aime.",
        image: "seviyorum",
      },
      { id: "cumleler-uf-oldu", emoji: "🤕", tr: "Uf oldu.", fr: "J'ai bobo.", image: "uf" },
      {
        id: "cumleler-kedi-uyuyor",
        emoji: "😴",
        tr: "Kedi uyuyor.",
        fr: "Le chat dort.",
        image: "kedi-uyuyor",
      },
      {
        id: "cumleler-araba-gidiyor",
        emoji: "🚗",
        tr: "Araba gidiyor.",
        fr: "La voiture roule.",
        image: "araba",
      },
      {
        id: "cumleler-kus-ucuyor",
        emoji: "🐦",
        tr: "Kuş uçuyor.",
        fr: "L'oiseau vole.",
        image: "kus-ucuyor",
      },
      {
        id: "cumleler-elleri-yikayalim",
        emoji: "🧼",
        tr: "Elleri yıkayalım.",
        fr: "On se lave les mains.",
        image: "yikayalim",
      },
      {
        id: "cumleler-tesekkur-ederim",
        emoji: "🙏",
        tr: "Teşekkür ederim.",
        fr: "Merci beaucoup.",
        image: "lutfen",
      },
    ],
  },
  {
    id: "cumle",
    emoji: "🧩",
    tr: "Cümle oyunu",
    fr: "jeu de phrases",
    hintTr: "ek oyunu",
    words: [],
    frames: [
      {
        id: "acc",
        tr: "Bu ___ istiyorum.",
        fr: "Je veux ce…",
        rule: "-ı, -i, -u, -ü : la chose précise",
        ruleTr: "-ı, -i, -u, -ü: belirli şey",
        items: [
          {
            id: "cumle-acc-elma",
            emoji: "🍎",
            root: "elma",
            ending: "yı",
            base: "elma",
            fr: "Je veux cette pomme.",
            image: "elma",
          },
          {
            id: "cumle-acc-muz",
            emoji: "🍌",
            root: "muz",
            ending: "u",
            base: "muz",
            fr: "Je veux cette banane.",
            image: "muz",
          },
          {
            id: "cumle-acc-top",
            emoji: "⚽",
            root: "top",
            ending: "u",
            base: "top",
            fr: "Je veux cette balle.",
            image: "top",
          },
          {
            id: "cumle-acc-kitap",
            emoji: "📖",
            root: "kitab",
            ending: "ı",
            base: "kitap",
            fr: "Je veux ce livre.",
            image: "kitap",
          },
          {
            id: "cumle-acc-araba",
            emoji: "🚗",
            root: "araba",
            ending: "yı",
            base: "araba",
            fr: "Je veux cette voiture.",
            image: "araba",
          },
          {
            id: "cumle-acc-bebek",
            emoji: "👶",
            root: "bebeğ",
            ending: "i",
            base: "bebek",
            fr: "Je veux ce bébé.",
            image: "bebek",
          },
          {
            id: "cumle-acc-ekmek",
            emoji: "🍞",
            root: "ekmeğ",
            ending: "i",
            base: "ekmek",
            fr: "Je veux ce pain.",
            image: "ekmek",
          },
          {
            id: "cumle-acc-cilek",
            emoji: "🍓",
            root: "çileğ",
            ending: "i",
            base: "çilek",
            fr: "Je veux cette fraise.",
            image: "cilek",
          },
          {
            id: "cumle-acc-sapka",
            emoji: "👒",
            root: "şapka",
            ending: "yı",
            base: "şapka",
            fr: "Je veux ce chapeau.",
            image: "sapka",
          },
          {
            id: "cumle-acc-sut",
            emoji: "🥛",
            root: "süt",
            ending: "ü",
            base: "süt",
            fr: "Je veux ce lait.",
            image: "sut",
          },
        ],
      },
      {
        id: "bak",
        tr: "___ bak !",
        fr: "Regarde…",
        rule: "-a, -e : vers quoi on regarde",
        ruleTr: "-a, -e: neye bakıyoruz",
        items: [
          {
            id: "cumle-bak-kedi",
            emoji: "🐱",
            root: "kedi",
            ending: "ye",
            base: "kedi",
            fr: "Regarde le chat !",
            image: "kedi",
          },
          {
            id: "cumle-bak-kopek",
            emoji: "🐶",
            root: "köpeğ",
            ending: "e",
            base: "köpek",
            fr: "Regarde le chien !",
            image: "kopek",
          },
          {
            id: "cumle-bak-kus",
            emoji: "🐦",
            root: "kuş",
            ending: "a",
            base: "kuş",
            fr: "Regarde l'oiseau !",
            image: "kus",
          },
          {
            id: "cumle-bak-ay",
            emoji: "🌙",
            root: "ay",
            ending: "a",
            base: "ay",
            fr: "Regarde la lune !",
            image: "ay",
          },
          {
            id: "cumle-bak-araba",
            emoji: "🚗",
            root: "araba",
            ending: "ya",
            base: "araba",
            fr: "Regarde la voiture !",
            image: "araba",
          },
          {
            id: "cumle-bak-otobus",
            emoji: "🚌",
            root: "otobüs",
            ending: "e",
            base: "otobüs",
            fr: "Regarde le bus !",
            image: "otobus",
          },
          {
            id: "cumle-bak-cicek",
            emoji: "🌸",
            root: "çiçeğ",
            ending: "e",
            base: "çiçek",
            fr: "Regarde la fleur !",
            image: "cicek",
          },
          {
            id: "cumle-bak-agac",
            emoji: "🌳",
            root: "ağac",
            ending: "a",
            base: "ağaç",
            fr: "Regarde l'arbre !",
            image: "agac",
          },
          {
            id: "cumle-bak-anne",
            emoji: "👩",
            root: "anne",
            ending: "ye",
            base: "anne",
            fr: "Regarde maman !",
            image: "anne",
          },
          {
            id: "cumle-bak-baba",
            emoji: "👨",
            root: "baba",
            ending: "ya",
            base: "baba",
            fr: "Regarde papa !",
            image: "baba",
          },
        ],
      },
      {
        id: "gidelim",
        tr: "Hadi ___ gidelim !",
        fr: "Allez, on va…",
        rule: "-a, -e : là où on va",
        ruleTr: "-a, -e: nereye gidiyoruz",
        items: [
          {
            id: "cumle-gidelim-park",
            emoji: "🎠",
            root: "park",
            ending: "a",
            base: "park",
            fr: "Allez, on va au parc !",
            image: "park",
          },
          {
            id: "cumle-gidelim-ev",
            emoji: "🏠",
            root: "ev",
            ending: "e",
            base: "ev",
            fr: "Allez, on va à la maison !",
            image: "ev",
          },
          {
            id: "cumle-gidelim-kres",
            emoji: "🏫",
            root: "kreş",
            ending: "e",
            base: "kreş",
            fr: "Allez, on va à la crèche !",
            image: "kres",
          },
          {
            id: "cumle-gidelim-bahce",
            emoji: "🌷",
            root: "bahçe",
            ending: "ye",
            base: "bahçe",
            fr: "Allez, on va au jardin !",
            image: "bahce",
          },
          {
            id: "cumle-gidelim-deniz",
            emoji: "🌊",
            root: "deniz",
            ending: "e",
            base: "deniz",
            fr: "Allez, on va à la mer !",
            image: "deniz",
          },
          {
            id: "cumle-gidelim-nene",
            emoji: "👵",
            root: "nene",
            ending: "ye",
            base: "nene",
            fr: "Allez, on va chez mamie !",
            image: "nene",
          },
          {
            id: "cumle-gidelim-market",
            emoji: "🛒",
            root: "market",
            ending: "e",
            base: "market",
            fr: "Allez, on va au magasin !",
            image: "market",
          },
          {
            id: "cumle-gidelim-banyo",
            emoji: "🛁",
            root: "banyo",
            ending: "ya",
            base: "banyo",
            fr: "Allez, on va au bain !",
            image: "banyo",
          },
        ],
      },
      {
        id: "kedi",
        tr: "Kedi ___.",
        fr: "Le chat est…",
        rule: "-da, -de, -ta, -te : là où on est",
        ruleTr: "-da, -de, -ta, -te: neredeyiz",
        items: [
          {
            id: "cumle-kedi-yatak",
            emoji: "🛏️",
            root: "yatak",
            ending: "ta",
            base: "yatak",
            fr: "Le chat est dans le lit.",
            image: "yatak",
          },
          {
            id: "cumle-kedi-masa",
            emoji: "🪑",
            root: "masa",
            ending: "da",
            base: "masa",
            fr: "Le chat est sur la table.",
            image: "masa",
          },
          {
            id: "cumle-kedi-kutu",
            emoji: "📦",
            root: "kutu",
            ending: "da",
            base: "kutu",
            fr: "Le chat est dans la boîte.",
            image: "kutu",
          },
          {
            id: "cumle-kedi-bahce",
            emoji: "🌷",
            root: "bahçe",
            ending: "de",
            base: "bahçe",
            fr: "Le chat est dans le jardin.",
            image: "bahce",
          },
          {
            id: "cumle-kedi-canta",
            emoji: "🎒",
            root: "çanta",
            ending: "da",
            base: "çanta",
            fr: "Le chat est dans le sac.",
            image: "canta",
          },
          {
            id: "cumle-kedi-sepet",
            emoji: "🧺",
            root: "sepet",
            ending: "te",
            base: "sepet",
            fr: "Le chat est dans le panier.",
            image: "sepet",
          },
          {
            id: "cumle-kedi-araba",
            emoji: "🚗",
            root: "araba",
            ending: "da",
            base: "araba",
            fr: "Le chat est dans la voiture.",
            image: "araba",
          },
          {
            id: "cumle-kedi-agac",
            emoji: "🌳",
            root: "ağaç",
            ending: "ta",
            base: "ağaç",
            fr: "Le chat est dans l'arbre.",
            image: "agac",
          },
        ],
      },
      {
        id: "geldik",
        tr: "___ geldik.",
        fr: "On revient de…",
        rule: "-dan, -den, -tan, -ten : d'où on vient",
        ruleTr: "-dan, -den, -tan, -ten: nereden geliyoruz",
        items: [
          {
            id: "cumle-geldik-park",
            emoji: "🎠",
            root: "park",
            ending: "tan",
            base: "park",
            fr: "On revient du parc.",
            image: "park",
          },
          {
            id: "cumle-geldik-kres",
            emoji: "🏫",
            root: "kreş",
            ending: "ten",
            base: "kreş",
            fr: "On revient de la crèche.",
            image: "kres",
          },
          {
            id: "cumle-geldik-bahce",
            emoji: "🌷",
            root: "bahçe",
            ending: "den",
            base: "bahçe",
            fr: "On revient du jardin.",
            image: "bahce",
          },
          {
            id: "cumle-geldik-deniz",
            emoji: "🌊",
            root: "deniz",
            ending: "den",
            base: "deniz",
            fr: "On revient de la mer.",
            image: "deniz",
          },
          {
            id: "cumle-geldik-market",
            emoji: "🛒",
            root: "market",
            ending: "ten",
            base: "market",
            fr: "On revient du magasin.",
            image: "market",
          },
          {
            id: "cumle-geldik-nene",
            emoji: "👵",
            root: "nene",
            ending: "den",
            base: "nene",
            fr: "On revient de chez mamie.",
            image: "nene",
          },
          {
            id: "cumle-geldik-ev",
            emoji: "🏠",
            root: "ev",
            ending: "den",
            base: "ev",
            fr: "On revient de la maison.",
            image: "ev",
          },
          {
            id: "cumle-geldik-banyo",
            emoji: "🛁",
            root: "banyo",
            ending: "dan",
            base: "banyo",
            fr: "On sort du bain.",
            image: "banyo",
          },
        ],
      },
      {
        id: "oynayalim",
        tr: "___ oynayalım.",
        fr: "Jouons avec…",
        rule: "-la, -le : avec qui, avec quoi",
        ruleTr: "-la, -le: kiminle, neyle",
        items: [
          {
            id: "cumle-oynayalim-top",
            emoji: "⚽",
            root: "top",
            ending: "la",
            base: "top",
            fr: "Jouons avec la balle.",
            image: "top",
          },
          {
            id: "cumle-oynayalim-kedi",
            emoji: "🐱",
            root: "kedi",
            ending: "yle",
            base: "kedi",
            fr: "Jouons avec le chat.",
            image: "kedi",
          },
          {
            id: "cumle-oynayalim-baba",
            emoji: "👨",
            root: "baba",
            ending: "yla",
            base: "baba",
            fr: "Jouons avec papa.",
            image: "baba",
          },
          {
            id: "cumle-oynayalim-abla",
            emoji: "👧",
            root: "abla",
            ending: "yla",
            base: "abla",
            fr: "Jouons avec la grande sœur.",
            image: "abla",
          },
          {
            id: "cumle-oynayalim-bebek",
            emoji: "👶",
            root: "bebek",
            ending: "le",
            base: "bebek",
            fr: "Jouons avec le bébé.",
            image: "bebek",
          },
          {
            id: "cumle-oynayalim-araba",
            emoji: "🚗",
            root: "araba",
            ending: "yla",
            base: "araba",
            fr: "Jouons avec la voiture.",
            image: "araba",
          },
          {
            id: "cumle-oynayalim-oyuncak",
            emoji: "🧸",
            root: "oyuncak",
            ending: "la",
            base: "oyuncak",
            fr: "Jouons avec le jouet.",
            image: "oyuncak",
          },
          {
            id: "cumle-oynayalim-kopek",
            emoji: "🐶",
            root: "köpek",
            ending: "le",
            base: "köpek",
            fr: "Jouons avec le chien.",
            image: "kopek",
          },
        ],
      },
      {
        id: "benim",
        tr: "Benim ___ !",
        fr: "C'est à moi !",
        rule: "-m, -ım, -im, -um, -üm : à moi",
        ruleTr: "-m, -ım, -im, -um, -üm: benim",
        items: [
          {
            id: "cumle-benim-top",
            emoji: "⚽",
            root: "top",
            ending: "um",
            base: "top",
            fr: "Ma balle !",
            image: "top",
          },
          {
            id: "cumle-benim-bebek",
            emoji: "👶",
            root: "bebeğ",
            ending: "im",
            base: "bebek",
            fr: "Mon bébé !",
            image: "bebek",
          },
          {
            id: "cumle-benim-kitap",
            emoji: "📖",
            root: "kitab",
            ending: "ım",
            base: "kitap",
            fr: "Mon livre !",
            image: "kitap",
          },
          {
            id: "cumle-benim-araba",
            emoji: "🚗",
            root: "araba",
            ending: "m",
            base: "araba",
            fr: "Ma voiture !",
            image: "araba",
          },
          {
            id: "cumle-benim-ayakkabi",
            emoji: "👟",
            root: "ayakkabı",
            ending: "m",
            base: "ayakkabı",
            fr: "Mes chaussures !",
            image: "ayakkabi",
          },
          {
            id: "cumle-benim-sapka",
            emoji: "👒",
            root: "şapka",
            ending: "m",
            base: "şapka",
            fr: "Mon chapeau !",
            image: "sapka",
          },
          {
            id: "cumle-benim-oyuncak",
            emoji: "🧸",
            root: "oyuncağ",
            ending: "ım",
            base: "oyuncak",
            fr: "Mon jouet !",
            image: "oyuncak",
          },
          {
            id: "cumle-benim-yatak",
            emoji: "🛏️",
            root: "yatağ",
            ending: "ım",
            base: "yatak",
            fr: "Mon lit !",
            image: "yatak",
          },
        ],
      },
    ],
  },
];

export const PARENT_TIPS: string[] = [
  "Touchez la carte, attendez qu'elle répète, puis dites le mot vous-même : votre voix compte plus que celle du téléphone.",
  "Quelques cartes par jour suffisent. Revenez aux mêmes plutôt que d'en ajouter.",
  "Reprenez les mots dans la vraie vie : « Su istiyor musun ? » au moment de boire.",
  "Si elle dit « su » pour « Su istiyorum », c'est gagné. Répondez avec la phrase complète, sans corriger.",
  "Félicitez : « Aferin ! » ou « Bravo canım ! ».",
];

/** The same tips for a parent interface in Turkish. */
export const PARENT_TIPS_TR: string[] = [
  "Karta dokunun, tekrar etmesini bekleyin, sonra kelimeyi kendiniz söyleyin: sizin sesiniz telefonun sesinden daha önemlidir.",
  "Günde birkaç kart yeter. Yenilerini eklemek yerine aynı kartlara dönün.",
  'Kelimeleri günlük hayatta tekrarlayın: su içme zamanı "Su istiyor musun?" deyin.',
  '"Su istiyorum" yerine "su" derse bu bir başarıdır. Düzeltmeden, tam cümleyle cevap verin.',
  'Tebrik edin: "Aferin!" ya da "Bravo canım!".',
];
