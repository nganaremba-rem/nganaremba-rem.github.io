/** Heading whose words rise into place, one after another, when it appears. */
export function Heading({ children }: { children: string }) {
  return (
    <h2 className="rise" data-reveal>
      {children.split(" ").map((word, i, all) => (
        <span key={i}>
          <span className="word">
            <span style={{ transitionDelay: `${i * 55}ms` }}>{word}</span>
          </span>
          {i < all.length - 1 && " "}
        </span>
      ))}
    </h2>
  );
}
