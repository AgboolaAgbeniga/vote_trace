"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type {
  NationalOverviewResult,
  PuVerificationState,
  StateCoverageRollup,
} from "@/lib/results-repo";
import { NIGERIA_STATE_CENTROIDS } from "@/data/nigeria-states-centroids";
import { StatusPill } from "@/components/status-pill";
import { ArrowRight } from "lucide-react";

const STATE_COLOR: Record<PuVerificationState, string> = {
  CORROBORATED_EVIDENCE: "#2ED47A",
  CONFLICTING_SUBMISSIONS: "#F97316",
  UNDER_VERIFICATION: "#F59E0B",
  SUBMISSION_RECEIVED: "#FFFFFF",
  NO_SUBMISSIONS: "#525252",
};

interface NigeriaMapClientProps {
  overview: NationalOverviewResult;
}

export function NigeriaMapClient({ overview }: NigeriaMapClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [selectedState, setSelectedState] =
    useState<StateCoverageRollup | null>(
      overview.states.find((s) => s.reportingPuCount > 0) ??
        overview.states[23] ??
        null
    );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "OpenStreetMap contributors | INEC Nigeria Reference Data",
          },
        },
        layers: [
          {
            id: "osm-tiles",
            type: "raster",
            source: "osm",
            paint: {
              "raster-saturation": -0.75,
              "raster-brightness-max": 0.45,
            },
          },
        ],
      },
      center: [8.6753, 9.082],
      zoom: 5.3,
      minZoom: 4.5,
      maxZoom: 15,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("load", () => {
      const features = overview.states
        .map((st) => {
          const coords = NIGERIA_STATE_CENTROIDS[st.stateId];
          if (!coords) return null;
          return {
            type: "Feature" as const,
            geometry: {
              type: "Point" as const,
              coordinates: coords,
            },
            properties: {
              stateId: st.stateId,
              name: st.name,
              reportingPuCount: st.reportingPuCount,
              officialPuCount: st.officialPuCount,
              submissionCount: st.submissionCount,
              color: STATE_COLOR[st.dominantState],
              radius: st.reportingPuCount > 0 ? 13 : 8,
            },
          };
        })
        .filter((f): f is NonNullable<typeof f> => f !== null);

      map.addSource("nigeria-states", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features,
        },
      });

      map.addLayer({
        id: "state-circles",
        type: "circle",
        source: "nigeria-states",
        paint: {
          "circle-radius": ["get", "radius"],
          "circle-color": ["get", "color"],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#131313",
          "circle-opacity": 0.92,
        },
      });

      map.on("click", "state-circles", (e: maplibregl.MapLayerMouseEvent) => {
        const sid = e.features?.[0]?.properties?.stateId;
        const found = overview.states.find((s) => s.stateId === Number(sid));
        if (found) setSelectedState(found);
      });

      map.on("mouseenter", "state-circles", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "state-circles", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [overview]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Interactive Map Canvas */}
      <div className="rounded-feature border border-vt-white bg-vt-canvas p-4 lg:col-span-8">
        <div
          ref={containerRef}
          className="h-[540px] w-full overflow-hidden rounded-tile border border-vt-frame"
        />

        {/* 5-State Accessible Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-muted">
          {(
            [
              ["CORROBORATED_EVIDENCE", "Corroborated"],
              ["UNDER_VERIFICATION", "Under Verification"],
              ["CONFLICTING_SUBMISSIONS", "Conflicting"],
              ["SUBMISSION_RECEIVED", "Received"],
              ["NO_SUBMISSIONS", "No Reports Yet"],
            ] as const
          ).map(([key, label]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-3 rounded-full border border-vt-black"
                style={{ backgroundColor: STATE_COLOR[key] }}
              />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Selected State Drawer */}
      <aside className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:col-span-4">
        {selectedState ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="vt-mono-label text-vt-green">
                STATE [{selectedState.inecCode}] · {selectedState.geopoliticalZone}
              </span>
              <StatusPill variant={selectedState.dominantState} />
            </div>

            <h2 className="font-display text-4xl uppercase tracking-[1px] text-vt-white">
              {selectedState.name}
            </h2>

            <dl className="grid grid-cols-2 gap-3 border-y border-vt-frame py-4 font-mono text-xs">
              <div>
                <dt className="text-vt-secondary">OFFICIAL LGAS</dt>
                <dd className="mt-1 text-lg font-bold text-vt-white tabular-nums">
                  {selectedState.officialLgaCount}
                </dd>
              </div>
              <div>
                <dt className="text-vt-secondary">OFFICIAL WARDS</dt>
                <dd className="mt-1 text-lg font-bold text-vt-white tabular-nums">
                  {selectedState.officialWardCount}
                </dd>
              </div>
              <div>
                <dt className="text-vt-secondary">POLLING UNITS</dt>
                <dd className="mt-1 text-lg font-bold text-vt-white tabular-nums">
                  {selectedState.officialPuCount.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-vt-secondary">REPORTING PUS</dt>
                <dd className="mt-1 text-lg font-bold text-vt-green tabular-nums">
                  {selectedState.reportingPuCount.toLocaleString()} (
                  {selectedState.submissionCount})
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-2">
              <Link
                href={`/dashboard?state_id=${selectedState.stateId}`}
                className="flex w-full items-center justify-between rounded-full bg-vt-green px-5 py-3 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-black transition hover:bg-vt-hover"
              >
                <span>OPEN {selectedState.name} DRILL-DOWN</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/polling-units?state_id=${selectedState.stateId}`}
                className="flex w-full items-center justify-between rounded-full border border-vt-white px-5 py-3 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-white transition hover:border-vt-green hover:text-vt-green"
              >
                <span>BROWSE {selectedState.name} POLLING UNITS</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <p className="font-sans text-sm text-vt-muted">
            Click any State marker on the map to inspect live reporting coverage.
          </p>
        )}
      </aside>
    </div>
  );
}
