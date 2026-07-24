interface Props { projects: number; features: number; subFeatures: number; total: number; }
export function StatisticsCard({ projects, features, subFeatures, total }: Props) {
  return <div className="hierarchy-statistics" aria-label="Hierarchy statistics">{[
    ["Projects", projects], ["Features", features], ["Sub features", subFeatures], ["Total nodes", total],
  ].map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>;
}
