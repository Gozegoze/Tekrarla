# Textes à relire avant publication

Tous les textes que j'ai écrits pour l'application « Répète ! » (enfant qui apprend le français) et pour la création d'une famille, côte à côte en français et en turc.
Ce fichier est produit à partir du code : chaque ligne est exactement ce que l'application affiche. La clé est le nom du texte dans le fichier indiqué sous chaque titre.

- En français, l'espace devant ! ? : ; est insécable (le signe ne passe jamais seul à la ligne). En turc, il n'y a pas d'espace devant ! et ?.
- `{child}`, `{name}`, `{n}`, `{link}`, `{code}`, `{app}` sont remplacés par la vraie valeur.
- Une case « (sans objet) » veut dire que ce texte n'existe que dans une langue : chaque écran d'enregistrement n'est écrit que dans la langue des personnes qui enregistrent.
- Vos mots, vos phrases et les phrases du Jeu des petits mots ne sont pas repris ici : ils viennent de votre liste (src/data/words.fr.ts et src/data/frames.fr.ts).

## 1. Imagier de l'enfant

Fichiers : `src/lib/family-space.ts` (`APP_NAME`), `src/lib/content.ts` (`greeting`, `familyTitles`). La colonne française est ce que voit une famille « Répète ! », la colonne turque ce que voit une famille « Tekrarla ! ».

| Clé | Français | Türkçe |
| --- | --- | --- |
| `APP_NAME` | Répète ! | Tekrarla ! |
| `greeting.hello (avec prénom)` | Bonjour {child} ! | Merhaba {child}! |
| `greeting.hello (sans prénom)` | Bonjour ! | Merhaba! |
| `greeting.question` | On apprend quoi aujourd'hui ? | Bugün ne öğrenelim? |
| `familyTitles.tr (titre de la catégorie des vraies cartes famille)` | Ma famille | Ailem |
| `familyTitles.fr (sous-titre)` | ailem | ma famille |
| `familyTitles.hintTr (sous-titre, interface en turc)` | (sans objet) | gerçek ailemiz |

## 2. Conseils au parent, application « Répète ! »

Fichier : `src/lib/content.ts` (`FR_TIPS`). Le parent les lit dans la langue de l'interface qu'il a choisie.

| Clé | Français | Türkçe |
| --- | --- | --- |
| `FR_TIPS[1]` | Touchez la carte, attendez qu'elle répète, puis dites le mot vous-même : votre voix compte plus que celle du téléphone. | Karta dokunun, tekrar etmesini bekleyin, sonra kelimeyi kendiniz söyleyin: sizin sesiniz telefonun sesinden daha önemlidir. |
| `FR_TIPS[2]` | Quelques cartes par jour suffisent. Revenez aux mêmes plutôt que d'en ajouter. | Günde birkaç kart yeter. Yenilerini eklemek yerine aynı kartlara dönün. |
| `FR_TIPS[3]` | Reprenez les mots dans la vraie vie : « Tu veux de l'eau ? » au moment de boire. | Kelimeleri günlük hayatta tekrarlayın: su içme zamanı "Tu veux de l'eau ?" deyin. |
| `FR_TIPS[4]` | Si votre enfant dit « eau » pour « Je veux de l'eau », c'est gagné. Répondez avec la phrase complète, sans corriger. | "Je veux de l'eau" yerine "eau" derse bu bir başarıdır. Düzeltmeden, tam cümleyle cevap verin. |
| `FR_TIPS[5]` | Félicitez : « Bravo ! » ou « Super ! ». | Tebrik edin: "Bravo !" ya da "Super !". |

## 3. Jeu des petits mots : explications

Fichiers : `src/lib/content.ts` (`FR_GAME_EXPLANATION`) et `src/data/frames.fr.ts` (pour chaque phrase modèle : `fr` = sens en turc, `rule` = règle en français, `ruleTr` = règle en turc).

| Clé | Français | Türkçe |
| --- | --- | --- |
| `FR_GAME_EXPLANATION` | Même phrase, mot différent : le petit mot placé devant change selon le mot (le, la, l') et selon la question (où, d'où, avec qui), et la couleur le montre. Devant une voyelle, le et la deviennent l' (l'eau, l'arbre) ; à + le devient au, de + le devient du. | Aynı cümle, farklı kelime: ismin önündeki küçük kelime isme (le, la, l') ve soruya (nereye, nereden, kiminle) göre değişir, renk de bunu gösterir. Ünlüyle başlayan kelimelerin önünde le ve la, l' olur (l'eau, l'arbre); à + le au olur, de + le du olur. |
| `frame veux : rule / ruleTr` | le, la, l' : le petit mot change avec le mot | Fransızcada her ismin bir cinsiyeti var: le, la, l' |
| `frame veux : fr (sens de « Je veux ___. »)` | (sans objet) | … istiyorum. |
| `frame regarde : rule / ruleTr` | le, la, l' | le, la, l': isme göre değişir |
| `frame regarde : fr (sens de « Regarde ___ ! »)` | (sans objet) | … bak! |
| `frame va : rule / ruleTr` | au = à + le ; à la ; à l' ; chez | Nereye? au, à la, chez |
| `frame va : fr (sens de « On va ___ ! »)` | (sans objet) | … gidelim! |
| `frame chat : rule / ruleTr` | dans, sur : où est le chat ? | Nerede? dans (içinde), sur (üstünde) |
| `frame chat : fr (sens de « Le chat est ___. »)` | (sans objet) | Kedi … |
| `frame revient : rule / ruleTr` | du = de + le ; de la ; de chez | Nereden? du, de la, de chez |
| `frame revient : fr (sens de « On revient ___. »)` | (sans objet) | … geldik. |
| `frame joue : rule / ruleTr` | avec : avec qui, avec quoi | avec = ile |
| `frame joue : fr (sens de « On joue avec ___. »)` | (sans objet) | … ile oynayalım. |
| `frame cest : rule / ruleTr` | mon, ma, mes : à moi | mon, ma, mes = benim |
| `frame cest : fr (sens de « C'est ___ ! »)` | (sans objet) | Benim …! |

## 4. Page d'enregistrement

Fichier : `src/lib/recorder-text.ts`. Colonne française : la page d'une famille « Répète ! » (nouvelle, écrite par moi). Colonne turque : la page de votre famille (vos textes, inchangés), sauf les lignes de la partie 5 qui sont nouvelles dans les deux langues.

| Clé | Français | Türkçe |
| --- | --- | --- |
| `wait` | Un instant… | Bir saniye… |
| `badLink` | Ce lien ne fonctionne pas. | Bu bağlantı çalışmıyor. |
| `badLinkHelp` | Demandez un nouveau lien à la personne qui vous l'a envoyé. | Bağlantıyı size gönderen kişiden yenisini isteyin. |
| `noNetwork` | Pas de connexion internet. | İnternet bağlantısı yok. |
| `noNetworkHelp` | Vérifiez la connexion du téléphone, puis réessayez. | Telefonun bağlantısını kontrol edip tekrar deneyin. |
| `retry` | Réessayer | Tekrar dene |
| `micTitle` | Micro | Mikrofon |
| `micNote` | Votre téléphone va demander l'accès au micro. Touchez « Autoriser ». | Telefonunuz mikrofon izni isteyecek. Lütfen "İzin ver"e dokunun. |
| `micRefused` | L'accès au micro a été refusé. Autorisez le micro dans les réglages du téléphone. | Mikrofon izni verilmedi. Lütfen telefon ayarlarından mikrofona izin verin. |
| `hello` | Bonjour ! | Merhaba! |
| `helloName ` | Bonjour {name} ! | Merhaba {name}! |
| `intro` | Vous allez lire des mots français à voix haute, un par un. | Türkçe kelimeleri tek tek sesli okuyacaksınız. |
| `name` | Votre prénom | Adınız |
| `nameMissing` | Écrivez votre prénom pour commencer. | Başlamak için adınızı yazın. |
| `start` | Commencer | Başla |
| `notMe` | Ce n'est pas moi | Ben değilim |
| `say` | Dites : | Söyleyin: |
| `ownCard (avec prénom de l'enfant)` | C'est votre carte ! Présentez-vous à {child} : | Bu sizin kartınız! {child} için kendinizi tanıtın: |
| `ownCard (sans prénom)` | C'est votre carte ! Présentez-vous : | Bu sizin kartınız! Kendinizi tanıtın: |
| `ownTag` | Votre carte | Sizin kartınız |
| `tapToSpeak` | Touchez pour parler | Konuşmak için dokunun |
| `listening` | J'écoute… touchez quand c'est fini | Dinliyorum… bitince dokunun |
| `unheard` | Je ne vous ai pas bien entendu. Parlez plus près du téléphone. | Sizi duyamadım. Telefona daha yakın konuşun. |
| `playback` | Écoutez… | Dinleyin… |
| `good` | C'est bien ✓ Enregistrer | Güzel ✓ Kaydet |
| `confirmHelp` | Si votre enregistrement est bon, touchez « C'est bien ✓ Enregistrer » pour le garder. | Kaydınız güzelse kaydetmek için "Güzel ✓ Kaydet" düğmesine dokunun. |
| `again` | Recommencer | Tekrar |
| `saved` | Enregistré ! | Kaydedildi! |
| `progress ` | 12 / 166 | 12 / 166 |
| `progressLabel` | Mots enregistrés | Kaydedilen kelimeler |
| `offline` | Pas de connexion internet. Un nouvel essai se fera tout seul dans un instant. | İnternet bağlantısı yok. Birazdan kendiliğinden tekrar denenecek. |
| `review` | Revoir tous les mots | Tüm kelimelere tekrar bak |
| `undo` | Annuler | Geri al |
| `resume` | Continuer | Devam et |
| `listenMine` | ▶ Écouter votre enregistrement | ▶ Kaydınızı dinleyin |
| `remove` | 🗑 Supprimer | 🗑 Sil |
| `removeAsk` | Voulez-vous supprimer cet enregistrement ? | Bu kaydı silmek istiyor musunuz? |
| `removeYes` | Oui, supprimer | Evet, sil |
| `removeNo` | Non, garder | Vazgeç |
| `removed` | Supprimé. | Silindi. |
| `removeFailed` | La suppression n'a pas marché. Vérifiez la connexion internet, puis réessayez. | Silinemedi. İnternet bağlantısını kontrol edip tekrar deneyin. |
| `recorded` | enregistré | kaydedildi |
| `finished` | Tout est fini ! Merci beaucoup ❤️ | Hepsi bitti! Çok teşekkürler ❤️ |
| `keepOpen` | Gardez cette page ouverte encore un peu, l'envoi se termine. | Bu sayfayı biraz daha açık tutun, gönderim bitmek üzere. |
| `canClose` | Vous pouvez fermer cette page. | Bu sayfayı kapatabilirsiniz. |
| `notSent (n = 1)` | 1 enregistrement n'est pas encore envoyé. Gardez cette page ouverte. | 1 kayıt henüz gönderilmedi. Lütfen bu sayfayı açık tutun. |
| `notSent (n = 3)` | 3 enregistrements ne sont pas encore envoyés. Gardez cette page ouverte. | 3 kayıt henüz gönderilmedi. Lütfen bu sayfayı açık tutun. |
| `sendNow` | Envoyer maintenant | Şimdi gönder |
| `sending` | Envoi en cours… | Gönderiliyor… |
| `allSent` | Tous les enregistrements sont envoyés ✓ | Tüm kayıtlar gönderildi ✓ |
| `waitingToSend` | pas encore envoyé | henüz gönderilmedi |
| `newWords (n = 1)` | 1 nouveau mot ! | 1 yeni kelime var! |
| `newWords (n = 3)` | 3 nouveaux mots ! | 3 yeni kelime var! |
| `isNew` | Nouveau | Yeni |
| `creating` | Création… | Oluşturuluyor… |

## 5. Créer la même application pour son enfant

Fichier : `src/lib/recorder-text.ts`. Une carte discrète (`createTeaser` et le lien `createHow`) apparaît sur l'écran d'accueil de la page d'enregistrement, sous le bouton pour commencer, et sur l'écran de fin ; elle ouvre le formulaire. Colonne turque : ce que voit une personne qui enregistre pour vous (elle crée une application « Répète ! »). Colonne française : ce que voit une personne qui enregistre pour une famille « Répète ! » (elle crée une application « Tekrarla ! »). `createNotice` est la ligne d'information sur l'hébergement.

| Clé | Français | Türkçe |
| --- | --- | --- |
| `createButton` | Je veux aussi une application pour que mon enfant apprenne le turc | Çocuğum için de Fransızca öğrenme uygulaması istiyorum |
| `createTeaser` | Votre enfant aussi pourrait apprendre le turc ? Vous pouvez créer la même application pour lui. | Çocuğunuz da Fransızca öğrensin mi? Aynı uygulamayı onun için de oluşturabilirsiniz. |
| `createHow` | Comment ? | Nasıl? |
| `createTitle` | L'application en turc pour votre enfant | Çocuğunuz için Fransızca uygulaması |
| `createIntro` | La même application, cette fois pour que votre enfant apprenne le turc. Vous aurez votre propre code secret, vos enregistrements et vos cartes famille. | Aynı uygulama, bu kez çocuğunuz Fransızca öğrensin diye. Kendi gizli kodunuz, kendi kayıtlarınız ve kendi aile kartlarınız olur. |
| `createChild` | Prénom de votre enfant | Çocuğunuzun adı |
| `createParent` | Votre prénom | Adınız |
| `createCode` | Votre code secret | Gizli kodunuz |
| `createCodeHelp` | Gardez ce code : il sert à entrer dans l'espace parent et au lien d'enregistrement. Vous pouvez le changer (8 caractères au minimum). | Bu kodu saklayın: ebeveyn alanına girmek ve kayıt bağlantısı için gerekir. İsterseniz değiştirebilirsiniz (en az 8 karakter). |
| `createNotice` | Vos enregistrements et vos photos sont conservés dans l'espace de la famille qui a créé cette application. Techniquement, cette famille peut y accéder. | Kayıtlarınız ve fotoğraflarınız, bu uygulamayı oluşturan ailenin alanında saklanır. Teknik olarak bu aile onlara erişebilir. |
| `create` | Créer l'application | Uygulamayı oluştur |
| `createMissing` | Écrivez le prénom de votre enfant, le vôtre et un code d'au moins 8 caractères. | Çocuğunuzun adını, adınızı ve en az 8 karakterlik bir kod yazın. |
| `createLimit` | Il n'est plus possible de créer d'application aujourd'hui. Réessayez demain. | Bugün daha fazla uygulama oluşturulamıyor. Lütfen yarın tekrar deneyin. |
| `createFailed` | Cela n'a pas marché. Réessayez dans un instant. | Olmadı. Biraz sonra tekrar deneyin. |
| `createBack` | Annuler | Vazgeç |
| `doneTitle` | Votre application est prête ! 🎉 | Uygulamanız hazır! 🎉 |
| `doneCode` | Votre code secret (affiché seulement maintenant, notez-le) : | Gizli kodunuz (yalnızca şimdi gösteriliyor, bir yere not edin): |
| `linkChild` | L'application de votre enfant | Çocuğunuzun uygulaması |
| `linkParent` | L'espace parent | Ebeveyn alanı |
| `linkRecord` | Le lien d'enregistrement à envoyer aux personnes qui parlent turc | Fransızca konuşanlara gönderilecek kayıt bağlantısı |
| `copy` | Copier | Kopyala |
| `copied` | Copié | Kopyalandı |
| `sendToMe` | Me l'envoyer sur WhatsApp | WhatsApp ile kendime gönder |
| `backToRecording` | Retour à l'enregistrement | Kayda dön |
| `noteToSelf ` | Mon application {app} est prête 🌟<br>L'application de mon enfant : {link}<br>L'espace parent : {link}<br>Le lien d'enregistrement (pour les personnes qui parlent turc) : {link}<br>Code secret : {code} | {app} uygulamam hazır 🌟<br>Çocuğumun uygulaması: {link}<br>Ebeveyn alanı: {link}<br>Kayıt bağlantısı (Fransızca konuşanlara): {link}<br>Gizli kod: {code} |

## 6. Espace parent : libellés propres à « Répète ! »

Fichier : `src/lib/i18n.ts` (`learnFrench`, et `wordsFull` qui vaut pour toutes les familles). Tous les autres libellés de l'espace parent sont les vôtres, inchangés.

| Clé | Français | Türkçe |
| --- | --- | --- |
| `noVoice` | Aucune voix française trouvée : la prononciation sera fausse. Sur iPhone : Réglages, Accessibilité, Contenu énoncé, Voix, Français. Sur Android : paramètres de synthèse vocale, langue française. | Fransızca ses bulunamadı: telaffuz yanlış olacak. iPhone'da: Ayarlar, Erişilebilirlik, Sesli İçerik, Sesler, Fransızca. Android'de: metin okuma ayarları, Fransızca dili. |
| `turkish` | Mot en français | Fransızca kelime |
| `french` | Traduction en turc | Türkçe çevirisi |
| `bulkHelp` | Une ligne par mot : français \| turc, et si besoin \| son | Her satıra bir kelime: fransızca \| türkçe, gerekirse \| ses |
| `missingWord` | Écrivez le mot en français et sa traduction. | Fransızca kelimeyi ve çevirisini yazın. |
| `relation` | Lien de parenté (en turc) | Yakınlık (Türkçe) |
| `introLabel` | Phrase à dire (en français) | Söyleyeceği cümle (Fransızca) |
| `skipped (n = 1)` | 1 ligne ignorée : il faut « français \| turc ». | 1 satır atlandı: "fransızca \| türkçe" şeklinde olmalı. |
| `skipped (n = 3)` | 3 lignes ignorées : il faut « français \| turc ». | 3 satır atlandı: "fransızca \| türkçe" şeklinde olmalı. |
| `wordsFull` | La liste est pleine : 200 mots ajoutés au maximum. | Liste dolu: en fazla 200 kelime eklenebilir. |

## 7. Messages WhatsApp et phrase de présentation

Fichiers : `src/lib/family-message.ts`, `src/lib/family.ts` (`defaultIntro`). Ces textes sont écrits dans la langue que l'enfant apprend : colonne française pour « Répète ! », colonne turque pour « Tekrarla ! » (votre texte, avec le prénom de l'enfant de la famille).

| Clé | Français | Türkçe |
| --- | --- | --- |
| `familyMessage (2 mots)` | Bonjour ! 🌟 J'ai ajouté 2 nouveaux mots à l'application d'Elif : l'avion, le zèbre. Si vous avez un moment, pourriez-vous en enregistrer quelques-uns ? Pas besoin de tout faire, même quelques mots, c'est déjà très bien 🙏<br>{link}<br>Merci beaucoup ❤️ | Merhaba! 🌟 Elif'in uygulamasına 2 yeni kelime ekledim: uçak, zebra. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏<br>{link}<br>Çok teşekkürler ❤️ |
| `familyMessage (1 mot)` | Bonjour ! 🌟 J'ai ajouté 1 nouveau mot à l'application de Léa : l'avion. Si vous avez un moment, pourriez-vous l'enregistrer ? Pas besoin de tout faire, même quelques mots, c'est déjà très bien 🙏<br>{link}<br>Merci beaucoup ❤️ | Merhaba! 🌟 Ayla'nın uygulamasına 1 yeni kelime ekledim: uçak. Vaktiniz olursa kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏<br>{link}<br>Çok teşekkürler ❤️ |
| `familyMessage (plus de 5 mots)` | Bonjour ! 🌟 J'ai ajouté 6 nouveaux mots à l'application d'Elif : a, b, c, d, e et d'autres. Si vous avez un moment, pourriez-vous en enregistrer quelques-uns ? Pas besoin de tout faire, même quelques mots, c'est déjà très bien 🙏<br>{link}<br>Merci beaucoup ❤️ | Merhaba! 🌟 Elif'in uygulamasına 6 yeni kelime ekledim: a, b, c, d, e ve diğerleri. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏<br>{link}<br>Çok teşekkürler ❤️ |
| `familyMessage (prénom sans terminaison turque possible)` | (sans objet) | Merhaba! 🌟 Max için uygulamaya 2 yeni kelime ekledim: uçak, zebra. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏<br>{link}<br>Çok teşekkürler ❤️ |
| `familyMessage (sans prénom)` | Bonjour ! 🌟 J'ai ajouté 2 nouveaux mots à notre application : l'avion, le zèbre. Si vous avez un moment, pourriez-vous en enregistrer quelques-uns ? Pas besoin de tout faire, même quelques mots, c'est déjà très bien 🙏<br>{link}<br>Merci beaucoup ❤️ | Merhaba! 🌟 Uygulamamıza 2 yeni kelime ekledim: uçak, zebra. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏<br>{link}<br>Çok teşekkürler ❤️ |
| `nudgeMessage (n = 3)` | Bonjour {name} ! Il y a 3 nouveaux mots pour {child}, si tu veux les enregistrer, le lien est ici : {link} Merci beaucoup ❤️ | Merhaba {name}! {child} için 3 yeni kelime var, kaydetmek istersen link burada: {link} Çok teşekkürler ❤️ |
| `nudgeMessage (n = 1)` | Bonjour {name} ! Il y a 1 nouveau mot pour {child}, si tu veux l'enregistrer, le lien est ici : {link} Merci beaucoup ❤️ | Merhaba {name}! {child} için 1 yeni kelime var, kaydetmek istersen link burada: {link} Çok teşekkürler ❤️ |
| `defaultIntro` | Bonjour {child}, c'est {name} ! | Merhaba {child}, ben {name}! |
| `defaultIntro (sans prénom de l'enfant)` | Bonjour, c'est {name} ! | Merhaba, ben {name}! |

## 8. Terminaison turque du prénom (« de {child} »)

Fichier : `src/lib/family-message.ts` (`ofChildTr`). Exemples : Elif'in, Umut'un, Ece'nin, Ayla'nın, Zoé'nin, Gül'ün. Si le prénom finit par une lettre que le turc n'a pas (q, w, x, autre alphabet), le message commence par « {child} için uygulamaya … », comme à la ligne « prénom sans terminaison turque possible » ci-dessus.

## 9. Espace parent : « Ajouter un son pour quelqu'un »

Fichier : `src/lib/i18n.ts`. Colonne française : interface en français ; colonne turque : interface en turc. Sous le bouton d'enregistrement (gris tant qu'il manque quelque chose), une seule ligne dit ce qui manque.

| Clé | Français | Türkçe |
| --- | --- | --- |
| `changeCard` | Changer de carte | Kartı değiştir |
| `cardChosen` | Carte choisie | Seçilen kart |
| `pickCardForSound` | Choisissez la carte de ce son | Bu sesin kartını seçin |
| `missingPerson` | Choisissez qui parle | Kimin konuştuğunu seçin |
| `missingFile` | Choisissez un fichier | Bir dosya seçin |
| `missingCard` | Choisissez une carte | Bir kart seçin |
| `missingTooLong` | Le son est trop long (maximum 60 s) | Ses çok uzun (en fazla 60 sn) |
| `clipsWithoutCard (1)` | 1 extrait n'a pas encore de carte : il ne sera pas enregistré. | 1 parçanın henüz kartı yok: kaydedilmeyecek. |
| `clipsWithoutCard (plusieurs)` | {n} extraits n'ont pas encore de carte : ils ne seront pas enregistrés. | {n} parçanın henüz kartı yok: kaydedilmeyecek. |
