// The Turkish WhatsApp messages the parent sends to the family. Always Turkish, never translated.

const MAX_WORDS = 5;

/** To everyone: how many words were added, a few of them, and the recording link. */
export function familyMessage(input: { words: readonly string[]; link: string }): string {
  const n = input.words.length;
  const shown = input.words.slice(0, MAX_WORDS).join(", ");
  const more = n > MAX_WORDS ? " ve diğerleri" : "";
  return `Merhaba! 🌟 Elif'nın uygulamasına ${n} yeni kelime ekledim: ${shown}${more}. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏
${input.link}
Çok teşekkürler ❤️`;
}

/** To one person: how many of the new words they have not recorded yet. */
export function nudgeMessage(input: { name: string; count: number; link: string }): string {
  return `Merhaba ${input.name}! Elif için ${input.count} yeni kelime var, kaydetmek istersen link burada: ${input.link} Çok teşekkürler ❤️`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
