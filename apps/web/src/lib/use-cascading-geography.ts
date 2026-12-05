"use client";

import { useEffect, useState } from "react";
import type {
  HydratedPollingUnit,
  LocalGovernment,
  Ward,
} from "@votetrace/shared";

interface UseCascadingGeographyArgs {
  stateId: number | "";
  lgaId: number | "";
  wardId: number | "";
  searchQuery?: string;
  initialLgas?: LocalGovernment[];
  initialWards?: Ward[];
  initialPollingUnits?: HydratedPollingUnit[];
}

export function useCascadingGeography({
  stateId,
  lgaId,
  wardId,
  searchQuery = "",
  initialLgas = [],
  initialWards = [],
  initialPollingUnits = [],
}: UseCascadingGeographyArgs) {
  const [lgas, setLgas] = useState<LocalGovernment[]>(initialLgas);
  const [wards, setWards] = useState<Ward[]>(initialWards);
  const [pollingUnits, setPollingUnits] =
    useState<HydratedPollingUnit[]>(initialPollingUnits);

  const [loadingLgas, setLoadingLgas] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);
  const [loadingPus, setLoadingPus] = useState(false);

  // Fetch LGAs whenever State changes
  useEffect(() => {
    if (!stateId) {
      setLgas(initialLgas);
      setLoadingLgas(false);
      return;
    }

    const controller = new AbortController();
    setLoadingLgas(true);
    fetch(`/api/v1/lgas?state_id=${stateId}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) {
          setLgas(json.data as LocalGovernment[]);
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setLgas(initialLgas.filter((l) => l.stateId === stateId));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingLgas(false);
      });

    return () => controller.abort();
  }, [stateId, initialLgas]);

  // Fetch Wards whenever LGA or State changes
  useEffect(() => {
    if (!lgaId && !stateId) {
      setWards(initialWards);
      setLoadingWards(false);
      return;
    }

    const controller = new AbortController();
    setLoadingWards(true);
    const params = new URLSearchParams();
    if (lgaId) params.set("lga_id", String(lgaId));
    else if (stateId) params.set("state_id", String(stateId));

    fetch(`/api/v1/wards?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) {
          setWards(json.data as Ward[]);
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setWards(
            initialWards.filter((w) => {
              if (lgaId && w.localGovernmentId !== lgaId) return false;
              if (stateId && w.stateId !== stateId) return false;
              return true;
            })
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingWards(false);
      });

    return () => controller.abort();
  }, [lgaId, stateId, initialWards]);

  // Fetch Polling Units whenever Ward, LGA, State, or Search Query changes
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!wardId && !lgaId && !stateId && !trimmed) {
      setPollingUnits(initialPollingUnits);
      setLoadingPus(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoadingPus(true);
      const params = new URLSearchParams();
      if (stateId) params.set("state_id", String(stateId));
      if (lgaId) params.set("lga_id", String(lgaId));
      if (wardId) params.set("ward_id", String(wardId));

      const endpoint = trimmed
        ? `/api/v1/polling-units/search?q=${encodeURIComponent(trimmed)}&${params.toString()}`
        : `/api/v1/polling-units?${params.toString()}`;

      fetch(endpoint, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.data) {
            setPollingUnits(json.data as HydratedPollingUnit[]);
          }
        })
        .catch((err) => {
          if (err?.name !== "AbortError") {
            setPollingUnits(initialPollingUnits);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingPus(false);
        });
    }, trimmed ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [stateId, lgaId, wardId, searchQuery, initialPollingUnits]);

  return {
    availableLgas: lgas,
    availableWards: wards,
    availablePus: pollingUnits,
    loadingLgas,
    loadingWards,
    loadingPus,
  };
}
