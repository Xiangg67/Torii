/** Japanese text-to-speech with the browser's built-in voices (ADR 0001: no recorded audio). */

let voice: SpeechSynthesisVoice | null | undefined;

function japaneseVoice(): SpeechSynthesisVoice | null {
  if (voice !== undefined && voice !== null) return voice;
  const voices = window.speechSynthesis.getVoices();
  voice = voices.find((v) => v.lang === "ja-JP") ?? voices.find((v) => v.lang.startsWith("ja")) ?? null;
  return voice;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speakJapanese(text: string): void {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.9;
  const v = japaneseVoice();
  if (v) u.voice = v;
  synth.speak(u);
}
