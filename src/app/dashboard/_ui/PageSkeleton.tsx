export default function PageSkeleton() {
  return (
    <div className="content k-page-skel" aria-busy="true" aria-label="Chargement">
      <div className="ks-line ks-title" />
      <div className="ks-line ks-sub" />
      <div className="ks-card" />
      <div className="ks-row">
        <div className="ks-card ks-small" />
        <div className="ks-card ks-small" />
      </div>
      <div className="ks-card ks-tall" />
    </div>
  );
}
