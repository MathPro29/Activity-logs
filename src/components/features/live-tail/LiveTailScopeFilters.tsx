import { MAX_LIVE_LOGS } from "@/features/live-tail/hooks/useLiveTail";
import type {
  LiveTailEnvironment,
  LiveTailProduct,
} from "@/features/live-tail/types/liveTail.types";

interface LiveTailScopeFiltersProps {
  products: LiveTailProduct[];
  environments: LiveTailEnvironment[];
  selectedProductId: number | null;
  selectedEnvironmentId: number | null;
  isLoadingProducts: boolean;
  logCount: number;
  onProductChange: (productId: number | null) => void;
  onEnvironmentChange: (environmentId: number | null) => void;
}

export function LiveTailScopeFilters(props: LiveTailScopeFiltersProps) {
  return (
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-3">
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-700">Product</span>
        <select
          value={props.selectedProductId ?? ""}
          onChange={(event) =>
            props.onProductChange(
              event.target.value ? Number(event.target.value) : null,
            )
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
        >
          <option value="">
            {props.isLoadingProducts ? "Loading products..." : "Select product"}
          </option>
          {props.products.map((product) => (
            <option key={product.productId} value={product.productId}>
              {product.productName} ({product.productCode})
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-700">Environment</span>
        <select
          value={props.selectedEnvironmentId ?? ""}
          onChange={(event) =>
            props.onEnvironmentChange(
              event.target.value ? Number(event.target.value) : null,
            )
          }
          disabled={!props.selectedProductId || props.environments.length === 0}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900 disabled:bg-slate-100"
        >
          <option value="">All / Default</option>
          {props.environments.map((environment) => (
            <option
              key={environment.environmentId}
              value={environment.environmentId}
            >
              {environment.environmentName} ({environment.environmentCode})
            </option>
          ))}
        </select>
      </label>
      <div className="space-y-2 text-sm">
        <span className="font-medium text-slate-700">Window</span>
        <div className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-slate-500">
          Showing latest {props.logCount} / {MAX_LIVE_LOGS} logs
        </div>
      </div>
    </section>
  );
}
