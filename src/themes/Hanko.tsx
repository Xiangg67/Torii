/** A red hanko-style seal, set vertically. Decorative; the text is also in the page title. */
export function Hanko({ text = "鳥居", className = "" }: { text?: string; className?: string }) {
  return (
    <span
      aria-hidden
      lang="ja"
      className={`font-jp inline-flex h-16 w-16 rotate-[-6deg] items-center justify-center rounded-[5px] border-2 border-hanko bg-hanko text-xl leading-none font-bold text-on-hanko shadow-[inset_0_0_0_3px_var(--hanko),inset_0_0_0_4px_var(--on-hanko)] [writing-mode:vertical-rl] ${className}`}
    >
      {text}
    </span>
  );
}
