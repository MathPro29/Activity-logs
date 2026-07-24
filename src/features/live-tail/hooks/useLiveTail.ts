import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import { useAppStore, useAuthStore } from "@/store";
import { liveTailService } from "../services/liveTail.service";
import type {
  LiveLog,
  LiveTailConnectionState,
} from "../types/liveTail.types";
import { normalizeLiveLog } from "../utils/liveTailNormalizer";

export const MAX_LIVE_LOGS = 200;

export function useLiveTail() {
  const setBreadcrumbs = useAppStore((state) => state.setBreadcrumbs);
  const accessToken = useAuthStore((state) => state.accessToken);
  const eventSourceRef = useRef<EventSource | null>(null);
  const pausedRef = useRef(false);
  const productsQuery = useQuery({
    queryKey: ["products", "live-tail"],
    queryFn: liveTailService.listProducts,
  });
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedEnvironmentId, setSelectedEnvironmentId] = useState<
    number | null
  >(null);
  const [logs, setLogs] = useState<LiveLog[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [connectionState, setConnectionState] =
    useState<LiveTailConnectionState>("idle");
  const [streamError, setStreamError] = useState<string | null>(null);

  useEffect(() => {
    setBreadcrumbs([
      { title: "Dashboard", path: ROUTES.DASHBOARD },
      { title: "Live Tail" },
    ]);
  }, [setBreadcrumbs]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  const selectedProduct = useMemo(
    () =>
      productsQuery.data?.find(
        (product) => product.productId === selectedProductId,
      ) ?? null,
    [productsQuery.data, selectedProductId],
  );
  const environments = selectedProduct?.productEnvironments ?? [];

  useEffect(() => {
    if (!isLive || !selectedProductId || !accessToken) return;

    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    const params = new URLSearchParams({
      product_id: String(selectedProductId),
      token: accessToken,
    });
    if (selectedEnvironmentId) {
      params.set("environment_id", String(selectedEnvironmentId));
    }

    const source = new EventSource(`${apiBase}/v1/logs/live?${params}`);
    eventSourceRef.current = source;
    source.onopen = () => setConnectionState("connected");
    source.onmessage = (event) => {
      if (pausedRef.current) return;
      try {
        const payload: unknown = JSON.parse(event.data);
        const nextLogs = (Array.isArray(payload) ? payload : [payload]).map(
          normalizeLiveLog,
        );
        setLogs((current) =>
          [...nextLogs, ...current].slice(0, MAX_LIVE_LOGS),
        );
      } catch (error) {
        setConnectionState("error");
        setStreamError(
          error instanceof Error ? error.message : "Failed to parse live logs",
        );
      }
    };
    source.onerror = () => {
      setConnectionState("error");
      setStreamError("Live stream disconnected or unavailable");
    };

    return () => {
      source.close();
      if (eventSourceRef.current === source) eventSourceRef.current = null;
    };
  }, [accessToken, isLive, selectedEnvironmentId, selectedProductId]);

  const selectProduct = useCallback(
    (productId: number | null) => {
      const product = productsQuery.data?.find(
        (item) => item.productId === productId,
      );
      setSelectedProductId(productId);
      setSelectedEnvironmentId(
        product?.productEnvironments[0]?.environmentId ?? null,
      );
      setIsLive(false);
      setIsPaused(false);
      setConnectionState("idle");
      setStreamError(null);
    },
    [productsQuery.data],
  );

  const toggleLive = useCallback(() => {
    setIsLive((current) => {
      const next = !current;
      setConnectionState(next ? "connecting" : "idle");
      if (!next) setIsPaused(false);
      return next;
    });
    setStreamError(null);
  }, []);

  return {
    products: productsQuery.data ?? [],
    isLoadingProducts: productsQuery.isLoading,
    selectedProductId,
    selectedEnvironmentId,
    environments,
    logs,
    isLive,
    isPaused,
    connectionState,
    errorMessage:
      streamError ??
      (productsQuery.error instanceof Error ? productsQuery.error.message : null),
    selectProduct,
    selectEnvironment: setSelectedEnvironmentId,
    toggleLive,
    togglePaused: () => setIsPaused((current) => !current),
    clearLogs: () => setLogs([]),
  };
}
