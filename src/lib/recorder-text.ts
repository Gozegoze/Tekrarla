// Every word of the recording page, in the language of the people who record: Turkish for a
// family whose child learns Turkish, French for a family whose child learns French. The page
// never mixes the two. Both sets have the same keys, so a missing sentence is a type error.
import type { LearnLang } from "./family-space";
import { frenchPunctuation, frenchTexts } from "./punctuation";

const tr = {
  wait: "Bir saniye…",
  badLink: "Bu bağlantı çalışmıyor.",
  badLinkHelp: "Bağlantıyı size gönderen kişiden yenisini isteyin.",
  noNetwork: "İnternet bağlantısı yok.",
  noNetworkHelp: "Telefonun bağlantısını kontrol edip tekrar deneyin.",
  retry: "Tekrar dene",
  micTitle: "Mikrofon",
  micNote: 'Telefonunuz mikrofon izni isteyecek. Lütfen "İzin ver"e dokunun.',
  micRefused: "Mikrofon izni verilmedi. Lütfen telefon ayarlarından mikrofona izin verin.",
  hello: "Merhaba!",
  helloName: (name: string) => `Merhaba ${name}!`,
  intro: "Türkçe kelimeleri tek tek sesli okuyacaksınız.",
  name: "Adınız",
  nameMissing: "Başlamak için adınızı yazın.",
  start: "Başla",
  notMe: "Ben değilim",
  say: "Söyleyin:",
  ownCard: (child: string) =>
    child
      ? `Bu sizin kartınız! ${child} için kendinizi tanıtın:`
      : "Bu sizin kartınız! Kendinizi tanıtın:",
  ownTag: "Sizin kartınız",
  tapToSpeak: "Konuşmak için dokunun",
  listening: "Dinliyorum… bitince dokunun",
  unheard: "Sizi duyamadım. Telefona daha yakın konuşun.",
  playback: "Dinleyin…",
  good: "Güzel ✓ Kaydet",
  confirmHelp: 'Kaydınız güzelse kaydetmek için "Güzel ✓ Kaydet" düğmesine dokunun.',
  again: "Tekrar",
  saved: "Kaydedildi!",
  progress: (n: number, total: number) => `${n} / ${total}`,
  progressLabel: "Kaydedilen kelimeler",
  offline: "İnternet bağlantısı yok. Birazdan kendiliğinden tekrar denenecek.",
  review: "Tüm kelimelere tekrar bak",
  undo: "Geri al",
  resume: "Devam et",
  listenMine: "▶ Kaydınızı dinleyin",
  remove: "🗑 Sil",
  removeAsk: "Bu kaydı silmek istiyor musunuz?",
  removeYes: "Evet, sil",
  removeNo: "Vazgeç",
  removed: "Silindi.",
  removeFailed: "Silinemedi. İnternet bağlantısını kontrol edip tekrar deneyin.",
  recorded: "kaydedildi",
  finished: "Hepsi bitti! Çok teşekkürler ❤️",
  keepOpen: "Bu sayfayı biraz daha açık tutun, gönderim bitmek üzere.",
  canClose: "Bu sayfayı kapatabilirsiniz.",
  notSent: (n: number) => `${n} kayıt henüz gönderilmedi. Lütfen bu sayfayı açık tutun.`,
  sendNow: "Şimdi gönder",
  sending: "Gönderiliyor…",
  allSent: "Tüm kayıtlar gönderildi ✓",
  waitingToSend: "henüz gönderilmedi",
  newWords: (n: number) => `${n} yeni kelime var!`,
  isNew: "Yeni",

  // "The same app for my child": shown to a Turkish speaker, it opens a French-learning app.
  createButton: "Çocuğum için de Fransızca öğrenme uygulaması istiyorum",
  createTeaser:
    "Çocuğunuz da Fransızca öğrensin mi? Aynı uygulamayı onun için de oluşturabilirsiniz.",
  createHow: "Nasıl?",
  createTitle: "Çocuğunuz için Fransızca uygulaması",
  createIntro:
    "Aynı uygulama, bu kez çocuğunuz Fransızca öğrensin diye. Kendi gizli kodunuz, kendi kayıtlarınız ve kendi aile kartlarınız olur.",
  createChild: "Çocuğunuzun adı",
  createParent: "Adınız",
  createCode: "Gizli kodunuz",
  createCodeHelp:
    "Bu kodu saklayın: ebeveyn alanına girmek ve kayıt bağlantısı için gerekir. İsterseniz değiştirebilirsiniz (en az 8 karakter).",
  createNotice:
    "Kayıtlarınız ve fotoğraflarınız, bu uygulamayı oluşturan ailenin alanında saklanır. Teknik olarak bu aile onlara erişebilir.",
  create: "Uygulamayı oluştur",
  creating: "Oluşturuluyor…",
  createMissing: "Çocuğunuzun adını, adınızı ve en az 8 karakterlik bir kod yazın.",
  createLimit: "Bugün daha fazla uygulama oluşturulamıyor. Lütfen yarın tekrar deneyin.",
  createFailed: "Olmadı. Biraz sonra tekrar deneyin.",
  createBack: "Vazgeç",
  doneTitle: "Uygulamanız hazır! 🎉",
  doneCode: "Gizli kodunuz (yalnızca şimdi gösteriliyor, bir yere not edin):",
  linkChild: "Çocuğunuzun uygulaması",
  linkParent: "Ebeveyn alanı",
  linkRecord: "Fransızca konuşanlara gönderilecek kayıt bağlantısı",
  copy: "Kopyala",
  copied: "Kopyalandı",
  sendToMe: "WhatsApp ile kendime gönder",
  backToRecording: "Kayda dön",
  noteToSelf: (app: string, links: { child: string; parent: string; record: string }, code: string) =>
    `${app} uygulamam hazır 🌟
Çocuğumun uygulaması: ${links.child}
Ebeveyn alanı: ${links.parent}
Kayıt bağlantısı (Fransızca konuşanlara): ${links.record}
Gizli kod: ${code}`,
};

const frenchWritten: typeof tr = {
  wait: "Un instant…",
  badLink: "Ce lien ne fonctionne pas.",
  badLinkHelp: "Demandez un nouveau lien à la personne qui vous l'a envoyé.",
  noNetwork: "Pas de connexion internet.",
  noNetworkHelp: "Vérifiez la connexion du téléphone, puis réessayez.",
  retry: "Réessayer",
  micTitle: "Micro",
  micNote: "Votre téléphone va demander l'accès au micro. Touchez « Autoriser ».",
  micRefused: "L'accès au micro a été refusé. Autorisez le micro dans les réglages du téléphone.",
  hello: "Bonjour !",
  helloName: (name) => `Bonjour ${name} !`,
  intro: "Vous allez lire des mots français à voix haute, un par un.",
  name: "Votre prénom",
  nameMissing: "Écrivez votre prénom pour commencer.",
  start: "Commencer",
  notMe: "Ce n'est pas moi",
  say: "Dites :",
  ownCard: (child) =>
    child ? `C'est votre carte ! Présentez-vous à ${child} :` : "C'est votre carte ! Présentez-vous :",
  ownTag: "Votre carte",
  tapToSpeak: "Touchez pour parler",
  listening: "J'écoute… touchez quand c'est fini",
  unheard: "Je ne vous ai pas bien entendu. Parlez plus près du téléphone.",
  playback: "Écoutez…",
  good: "C'est bien ✓ Enregistrer",
  confirmHelp:
    "Si votre enregistrement est bon, touchez « C'est bien ✓ Enregistrer » pour le garder.",
  again: "Recommencer",
  saved: "Enregistré !",
  progress: (n, total) => `${n} / ${total}`,
  progressLabel: "Mots enregistrés",
  offline: "Pas de connexion internet. Un nouvel essai se fera tout seul dans un instant.",
  review: "Revoir tous les mots",
  undo: "Annuler",
  resume: "Continuer",
  listenMine: "▶ Écouter votre enregistrement",
  remove: "🗑 Supprimer",
  removeAsk: "Voulez-vous supprimer cet enregistrement ?",
  removeYes: "Oui, supprimer",
  removeNo: "Non, garder",
  removed: "Supprimé.",
  removeFailed: "La suppression n'a pas marché. Vérifiez la connexion internet, puis réessayez.",
  recorded: "enregistré",
  finished: "Tout est fini ! Merci beaucoup ❤️",
  keepOpen: "Gardez cette page ouverte encore un peu, l'envoi se termine.",
  canClose: "Vous pouvez fermer cette page.",
  notSent: (n) =>
    n === 1
      ? "1 enregistrement n'est pas encore envoyé. Gardez cette page ouverte."
      : `${n} enregistrements ne sont pas encore envoyés. Gardez cette page ouverte.`,
  sendNow: "Envoyer maintenant",
  sending: "Envoi en cours…",
  allSent: "Tous les enregistrements sont envoyés ✓",
  waitingToSend: "pas encore envoyé",
  newWords: (n) => (n === 1 ? "1 nouveau mot !" : `${n} nouveaux mots !`),
  isNew: "Nouveau",

  // Shown to a French speaker, it opens a Turkish-learning app.
  createButton: "Je veux aussi une application pour que mon enfant apprenne le turc",
  createTeaser:
    "Votre enfant aussi pourrait apprendre le turc ? Vous pouvez créer la même application pour lui.",
  createHow: "Comment ?",
  createTitle: "L'application en turc pour votre enfant",
  createIntro:
    "La même application, cette fois pour que votre enfant apprenne le turc. Vous aurez votre propre code secret, vos enregistrements et vos cartes famille.",
  createChild: "Prénom de votre enfant",
  createParent: "Votre prénom",
  createCode: "Votre code secret",
  createCodeHelp:
    "Gardez ce code : il sert à entrer dans l'espace parent et au lien d'enregistrement. Vous pouvez le changer (8 caractères au minimum).",
  createNotice:
    "Vos enregistrements et vos photos sont conservés dans l'espace de la famille qui a créé cette application. Techniquement, cette famille peut y accéder.",
  create: "Créer l'application",
  creating: "Création…",
  createMissing: "Écrivez le prénom de votre enfant, le vôtre et un code d'au moins 8 caractères.",
  createLimit: "Il n'est plus possible de créer d'application aujourd'hui. Réessayez demain.",
  createFailed: "Cela n'a pas marché. Réessayez dans un instant.",
  createBack: "Annuler",
  doneTitle: "Votre application est prête ! 🎉",
  doneCode: "Votre code secret (affiché seulement maintenant, notez-le) :",
  linkChild: "L'application de votre enfant",
  linkParent: "L'espace parent",
  linkRecord: "Le lien d'enregistrement à envoyer aux personnes qui parlent turc",
  copy: "Copier",
  copied: "Copié",
  sendToMe: "Me l'envoyer sur WhatsApp",
  backToRecording: "Retour à l'enregistrement",
  noteToSelf: (app, links, code) =>
    `Mon application ${app} est prête 🌟
L'application de mon enfant : ${links.child}
L'espace parent : ${links.parent}
Le lien d'enregistrement (pour les personnes qui parlent turc) : ${links.record}
Code secret : ${code}`,
};

// The French rule (non-breaking space before "!", "?", ":" and ";") is applied to every
// sentence. The note to oneself is rebuilt line by line so that the links and the secret
// code inside it are never altered.
const fr: typeof tr = {
  ...frenchTexts(frenchWritten),
  noteToSelf: (app, links, code) =>
    [
      `${frenchPunctuation(`Mon application ${app} est prête`)} 🌟`,
      `${frenchPunctuation("L'application de mon enfant :")} ${links.child}`,
      `${frenchPunctuation("L'espace parent :")} ${links.parent}`,
      `${frenchPunctuation("Le lien d'enregistrement (pour les personnes qui parlent turc) :")} ${links.record}`,
      `${frenchPunctuation("Code secret :")} ${code}`,
    ].join("\n"),
};

export type RecorderText = typeof tr;
export const RECORDER_TEXT: Record<LearnLang, RecorderText> = { tr, fr };
