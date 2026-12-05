import { Fragment, type CSSProperties } from "react";

/** Real text, generous masks for Vietnamese accents, one transform per word. */
export function RevealWords({ text }: { text: string }) {
  return <span className="reveal-words">
    {text.split(/\s+/).map((word, index) => <Fragment key={index}>
      {index > 0 && " "}
      <span className="reveal-word" style={{ "--word-index": index } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>)}
  </span>;
}
