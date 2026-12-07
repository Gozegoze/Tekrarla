import type { Frame } from "./words";

/**
 * "Jeu des petits mots": the French game of a family whose child learns French, in place of
 * the Turkish ending game. The owner wrote every line. `lead` is the small word(s) shown in
 * the frame's colour before the noun (`root`), `sentence` is the full sentence exactly as it
 * is shown and spoken, `base` is what is said alone before it, `fr` is the Turkish meaning
 * (the helper text of the card). Nothing here is ever computed.
 * Frame colours are the tokens --frame-<id> in src/styles.css.
 */
export const FR_FRAMES: Frame[] = [
  {
    id: "veux",
    tr: "Je veux ___.",
    fr: "… istiyorum.",
    rule: "le, la, l' : le petit mot change avec le mot",
    ruleTr: "Fransızcada her ismin bir cinsiyeti var: le, la, l'",
    items: [
      { id: "mots-veux-pomme", emoji: "🍎", lead: "la", root: "pomme", ending: "", base: "la pomme", sentence: "Je veux la pomme.", fr: "Bu elmayı istiyorum.", image: "elma" },
      { id: "mots-veux-banane", emoji: "🍌", lead: "la", root: "banane", ending: "", base: "la banane", sentence: "Je veux la banane.", fr: "Bu muzu istiyorum.", image: "muz" },
      { id: "mots-veux-balle", emoji: "⚽", lead: "la", root: "balle", ending: "", base: "la balle", sentence: "Je veux la balle.", fr: "Bu topu istiyorum.", image: "top" },
      { id: "mots-veux-livre", emoji: "📖", lead: "le", root: "livre", ending: "", base: "le livre", sentence: "Je veux le livre.", fr: "Bu kitabı istiyorum.", image: "kitap" },
      { id: "mots-veux-voiture", emoji: "🚗", lead: "la", root: "voiture", ending: "", base: "la voiture", sentence: "Je veux la voiture.", fr: "Bu arabayı istiyorum.", image: "araba" },
      { id: "mots-veux-pain", emoji: "🍞", lead: "le", root: "pain", ending: "", base: "le pain", sentence: "Je veux le pain.", fr: "Bu ekmeği istiyorum.", image: "ekmek" },
      { id: "mots-veux-fraise", emoji: "🍓", lead: "la", root: "fraise", ending: "", base: "la fraise", sentence: "Je veux la fraise.", fr: "Bu çileği istiyorum.", image: "cilek" },
      { id: "mots-veux-chapeau", emoji: "👒", lead: "le", root: "chapeau", ending: "", base: "le chapeau", sentence: "Je veux le chapeau.", fr: "Bu şapkayı istiyorum.", image: "sapka" },
      { id: "mots-veux-lait", emoji: "🥛", lead: "le", root: "lait", ending: "", base: "le lait", sentence: "Je veux le lait.", fr: "Bu sütü istiyorum.", image: "sut" },
      { id: "mots-veux-eau", emoji: "💧", lead: "l'", root: "eau", ending: "", base: "l'eau", sentence: "Je veux l'eau.", fr: "Bu suyu istiyorum.", image: "su" },
    ],
  },
  {
    id: "regarde",
    tr: "Regarde ___ !",
    fr: "… bak!",
    rule: "le, la, l'",
    ruleTr: "le, la, l': isme göre değişir",
    items: [
      { id: "mots-regarde-chat", emoji: "🐱", lead: "le", root: "chat", ending: "", base: "le chat", sentence: "Regarde le chat !", fr: "Kediye bak!", image: "kedi" },
      { id: "mots-regarde-chien", emoji: "🐶", lead: "le", root: "chien", ending: "", base: "le chien", sentence: "Regarde le chien !", fr: "Köpeğe bak!", image: "kopek" },
      { id: "mots-regarde-oiseau", emoji: "🐦", lead: "l'", root: "oiseau", ending: "", base: "l'oiseau", sentence: "Regarde l'oiseau !", fr: "Kuşa bak!", image: "kus" },
      { id: "mots-regarde-lune", emoji: "🌙", lead: "la", root: "lune", ending: "", base: "la lune", sentence: "Regarde la lune !", fr: "Aya bak!", image: "ay" },
      { id: "mots-regarde-vache", emoji: "🐮", lead: "la", root: "vache", ending: "", base: "la vache", sentence: "Regarde la vache !", fr: "İneğe bak!", image: "inek" },
      { id: "mots-regarde-bus", emoji: "🚌", lead: "le", root: "bus", ending: "", base: "le bus", sentence: "Regarde le bus !", fr: "Otobüse bak!", image: "otobus" },
      { id: "mots-regarde-fleur", emoji: "🌸", lead: "la", root: "fleur", ending: "", base: "la fleur", sentence: "Regarde la fleur !", fr: "Çiçeğe bak!", image: "cicek" },
      { id: "mots-regarde-arbre", emoji: "🌳", lead: "l'", root: "arbre", ending: "", base: "l'arbre", sentence: "Regarde l'arbre !", fr: "Ağaca bak!", image: "agac" },
    ],
  },
  {
    id: "va",
    tr: "On va ___ !",
    fr: "… gidelim!",
    rule: "au = à + le ; à la ; à l' ; chez",
    ruleTr: "Nereye? au, à la, chez",
    items: [
      { id: "mots-va-parc", emoji: "🎠", lead: "au", root: "parc", ending: "", base: "au parc", sentence: "On va au parc !", fr: "Parka gidelim!", image: "park" },
      { id: "mots-va-maison", emoji: "🏠", lead: "à la", root: "maison", ending: "", base: "à la maison", sentence: "On va à la maison !", fr: "Eve gidelim!", image: "ev" },
      { id: "mots-va-creche", emoji: "🏫", lead: "à la", root: "crèche", ending: "", base: "à la crèche", sentence: "On va à la crèche !", fr: "Kreşe gidelim!", image: "kres" },
      { id: "mots-va-jardin", emoji: "🌷", lead: "au", root: "jardin", ending: "", base: "au jardin", sentence: "On va au jardin !", fr: "Bahçeye gidelim!", image: "bahce" },
      { id: "mots-va-mer", emoji: "🌊", lead: "à la", root: "mer", ending: "", base: "à la mer", sentence: "On va à la mer !", fr: "Denize gidelim!", image: "deniz" },
      { id: "mots-va-mamie", emoji: "👵", lead: "chez", root: "mamie", ending: "", base: "mamie", sentence: "On va chez mamie !", fr: "Neneye gidelim!", image: "nene" },
      { id: "mots-va-magasin", emoji: "🛒", lead: "au", root: "magasin", ending: "", base: "au magasin", sentence: "On va au magasin !", fr: "Markete gidelim!", image: "market" },
      { id: "mots-va-bain", emoji: "🛁", lead: "au", root: "bain", ending: "", base: "le bain", sentence: "On va au bain !", fr: "Banyoya gidelim!", image: "banyo" },
    ],
  },
  {
    id: "chat",
    tr: "Le chat est ___.",
    fr: "Kedi …",
    rule: "dans, sur : où est le chat ?",
    ruleTr: "Nerede? dans (içinde), sur (üstünde)",
    items: [
      { id: "mots-chat-lit", emoji: "🛏️", lead: "dans le", root: "lit", ending: "", base: "le lit", sentence: "Le chat est dans le lit.", fr: "Kedi yatakta.", image: "yatak" },
      { id: "mots-chat-table", emoji: "🪑", lead: "sur la", root: "table", ending: "", base: "sur la table", sentence: "Le chat est sur la table.", fr: "Kedi masada.", image: "masa" },
      { id: "mots-chat-boite", emoji: "📦", lead: "dans la", root: "boîte", ending: "", base: "dans la boîte", sentence: "Le chat est dans la boîte.", fr: "Kedi kutuda.", image: "kutu" },
      { id: "mots-chat-jardin", emoji: "🌷", lead: "dans le", root: "jardin", ending: "", base: "dans le jardin", sentence: "Le chat est dans le jardin.", fr: "Kedi bahçede.", image: "bahce" },
      { id: "mots-chat-sac", emoji: "🎒", lead: "dans le", root: "sac", ending: "", base: "dans le sac", sentence: "Le chat est dans le sac.", fr: "Kedi çantada.", image: "canta" },
      { id: "mots-chat-panier", emoji: "🧺", lead: "dans le", root: "panier", ending: "", base: "dans le panier", sentence: "Le chat est dans le panier.", fr: "Kedi sepette.", image: "sepet" },
      { id: "mots-chat-voiture", emoji: "🚗", lead: "dans la", root: "voiture", ending: "", base: "la voiture", sentence: "Le chat est dans la voiture.", fr: "Kedi arabada.", image: "araba" },
      { id: "mots-chat-arbre", emoji: "🌳", lead: "dans l'", root: "arbre", ending: "", base: "l'arbre", sentence: "Le chat est dans l'arbre.", fr: "Kedi ağaçta.", image: "agac" },
    ],
  },
  {
    id: "revient",
    tr: "On revient ___.",
    fr: "… geldik.",
    rule: "du = de + le ; de la ; de chez",
    ruleTr: "Nereden? du, de la, de chez",
    items: [
      { id: "mots-revient-parc", emoji: "🎠", lead: "du", root: "parc", ending: "", base: "du parc", sentence: "On revient du parc.", fr: "Parktan geldik.", image: "park" },
      { id: "mots-revient-creche", emoji: "🏫", lead: "de la", root: "crèche", ending: "", base: "de la crèche", sentence: "On revient de la crèche.", fr: "Kreşten geldik.", image: "kres" },
      { id: "mots-revient-jardin", emoji: "🌷", lead: "du", root: "jardin", ending: "", base: "du jardin", sentence: "On revient du jardin.", fr: "Bahçeden geldik.", image: "bahce" },
      { id: "mots-revient-mer", emoji: "🌊", lead: "de la", root: "mer", ending: "", base: "de la mer", sentence: "On revient de la mer.", fr: "Denizden geldik.", image: "deniz" },
      { id: "mots-revient-magasin", emoji: "🛒", lead: "du", root: "magasin", ending: "", base: "du magasin", sentence: "On revient du magasin.", fr: "Marketten geldik.", image: "market" },
      { id: "mots-revient-mamie", emoji: "👵", lead: "de chez", root: "mamie", ending: "", base: "mamie", sentence: "On revient de chez mamie.", fr: "Neneden geldik.", image: "nene" },
      { id: "mots-revient-maison", emoji: "🏠", lead: "de la", root: "maison", ending: "", base: "de la maison", sentence: "On revient de la maison.", fr: "Evden geldik.", image: "ev" },
      { id: "mots-revient-bain", emoji: "🛁", lead: "du", root: "bain", ending: "", base: "le bain", sentence: "On sort du bain.", fr: "Banyodan çıktık.", image: "banyo" },
    ],
  },
  {
    id: "joue",
    tr: "On joue avec ___.",
    fr: "… ile oynayalım.",
    rule: "avec : avec qui, avec quoi",
    ruleTr: "avec = ile",
    items: [
      { id: "mots-joue-balle", emoji: "⚽", lead: "avec la", root: "balle", ending: "", base: "la balle", sentence: "On joue avec la balle.", fr: "Topla oynayalım.", image: "top" },
      { id: "mots-joue-chat", emoji: "🐱", lead: "avec le", root: "chat", ending: "", base: "le chat", sentence: "On joue avec le chat.", fr: "Kediyle oynayalım.", image: "kedi" },
      { id: "mots-joue-papa", emoji: "👨", lead: "avec", root: "papa", ending: "", base: "papa", sentence: "On joue avec papa.", fr: "Babayla oynayalım.", image: "baba" },
      { id: "mots-joue-bebe", emoji: "👶", lead: "avec le", root: "bébé", ending: "", base: "le bébé", sentence: "On joue avec le bébé.", fr: "Bebekle oynayalım.", image: "bebek" },
      { id: "mots-joue-voiture", emoji: "🚗", lead: "avec la", root: "voiture", ending: "", base: "la voiture", sentence: "On joue avec la voiture.", fr: "Arabayla oynayalım.", image: "araba" },
      { id: "mots-joue-jouet", emoji: "🧸", lead: "avec le", root: "jouet", ending: "", base: "le jouet", sentence: "On joue avec le jouet.", fr: "Oyuncakla oynayalım.", image: "oyuncak" },
      { id: "mots-joue-chien", emoji: "🐶", lead: "avec le", root: "chien", ending: "", base: "le chien", sentence: "On joue avec le chien.", fr: "Köpekle oynayalım.", image: "kopek" },
    ],
  },
  {
    id: "cest",
    tr: "C'est ___ !",
    fr: "Benim …!",
    rule: "mon, ma, mes : à moi",
    ruleTr: "mon, ma, mes = benim",
    items: [
      { id: "mots-cest-balle", emoji: "⚽", lead: "ma", root: "balle", ending: "", base: "la balle", sentence: "C'est ma balle !", fr: "Benim topum!", image: "top" },
      { id: "mots-cest-bebe", emoji: "👶", lead: "mon", root: "bébé", ending: "", base: "le bébé", sentence: "C'est mon bébé !", fr: "Benim bebeğim!", image: "bebek" },
      { id: "mots-cest-livre", emoji: "📖", lead: "mon", root: "livre", ending: "", base: "le livre", sentence: "C'est mon livre !", fr: "Benim kitabım!", image: "kitap" },
      { id: "mots-cest-voiture", emoji: "🚗", lead: "ma", root: "voiture", ending: "", base: "la voiture", sentence: "C'est ma voiture !", fr: "Benim arabam!", image: "araba" },
      { id: "mots-cest-chaussures", emoji: "👟", lead: "mes", root: "chaussures", ending: "", base: "les chaussures", sentence: "Ce sont mes chaussures !", fr: "Benim ayakkabılarım!", image: "ayakkabi" },
      { id: "mots-cest-chapeau", emoji: "👒", lead: "mon", root: "chapeau", ending: "", base: "le chapeau", sentence: "C'est mon chapeau !", fr: "Benim şapkam!", image: "sapka" },
      { id: "mots-cest-jouet", emoji: "🧸", lead: "mon", root: "jouet", ending: "", base: "le jouet", sentence: "C'est mon jouet !", fr: "Benim oyuncağım!", image: "oyuncak" },
      { id: "mots-cest-lit", emoji: "🛏️", lead: "mon", root: "lit", ending: "", base: "le lit", sentence: "C'est mon lit !", fr: "Benim yatağım!", image: "yatak" },
    ],
  },

];
