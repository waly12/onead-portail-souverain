/** Mot-marque « ONEAD » : « A » en vert (charte), autres lettres en currentColor (fond clair ou sombre). */
export function OneadName({ className }: { className?: string }) {
  return (
    <span className={className}>
      ONE<span className="text-onead-green">A</span>D
    </span>
  );
}
