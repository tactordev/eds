"use client";
import { useEffect, useRef } from "react";
import { Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Section from "./section";
import { Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";


// overlay image urls
const overlays = {
    'disabled-area': "https://raw.githubusercontent.com/tactordev/eds/main/media/disabled-area.png"
}


// convert bbox to geojson polygon coordinates
function bbox_to_polygon(
    [west, south, east, north]: [number, number, number, number]
) {
    return [
        [
            [west, south],
            [east, south],
            [east, north],
            [west, north],
            [west, south]
        ]
    ];
}


// get disabled area polygon
function disabled_polygon(bbox: [number, number, number, number]) {
    const workingArea = bbox_to_polygon(bbox);

    return [
        [
            [-180, -85],
            [180, -85],
            [180, 85],
            [-180, 85],
            [-180, -85]
        ],
        workingArea[0]
    ];
}

// map component
export default function Map(
    {
        units,
        setUnitPane,
        center,
        bbox
    }: {
        units: RecordUnit[],
        setUnitPane: (unit_id: number | null) => void;
        center: [number, number];
        bbox: [number, number, number, number]
    }
) {
    // component references
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<MapLibreMap | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // add overlays to map
        const addOverlays = async (map: MapLibreMap) => {
            const disabledArea = await map.loadImage(overlays['disabled-area']);


            // disabled area overlay
            map.addImage('disabled-area', disabledArea.data, {
                stretchX: [
                    [25, 55],
                    [85, 115]
                ],
                stretchY: [
                    [25, 100]
                ],
                content: [25, 25, 115, 100],
                pixelRatio: 2
            });

            // working area overlay
            map.addSource("working-area", {
                type: "geojson",
                data: {
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "Polygon",
                        coordinates: bbox_to_polygon(bbox),
                    },
                },
            });

            // disabled area overlay
            map.addSource("disabled-area", {
                type: "geojson",
                data: {
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "Polygon",
                        coordinates: disabled_polygon(bbox),
                    },
                },
            });

            // working area outline
            map.addLayer({
                id: "working-area-outline",
                type: "line",
                source: "working-area",
                paint: {
                    "line-color": "white",
                    "line-width": 2
                },
            });

            // disabled area fill
            map.addLayer({
                id: "disabled-area-fill",
                type: "fill",
                source: "disabled-area",
                paint: {
                    "fill-pattern": "disabled-area",
                    "fill-opacity": 1,
                },
            });


            // add unit and scene overlays
            for (const unit of units) {
                const sourceId = `${unit.department}-unit-${unit.unitId}`;

                map.addSource(sourceId, {
                    type: "geojson",
                    data: {
                        type: "Feature",
                        properties: {
                            name: `${unit.department} Unit ${unit.unitId}`
                        },
                        geometry: {
                            type: "Point",
                            coordinates: [unit.location_coords[1], unit.location_coords[0]]
                        }
                    }
                });

                const color = unit.department === "police" ? "#4e8afa"
                            : unit.department === "ambulance"  ? "#ebdddd"
                            : "#e25454";
                map.addLayer({
                    id: `${sourceId}-layer`,
                    type: 'circle',
                    source: sourceId,
                    paint: {
                        "circle-radius": 7,
                        "circle-color": color,
                        "circle-stroke-width": 1,
                        "circle-stroke-color": "#000"
                    }
                });

                map.on("click", `${sourceId}-layer`, (e) => {
                    const features = e.features;
                    if (!features || features.length === 0) return;

                    const feature = features[0];
                    setUnitPane(parseInt(feature.properties.name.split("Unit ")[1]));
                })
            }



        }

        // worker for the map
        setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        

        // initialise map
        const map = new MapLibreMap({
            container: containerRef.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: center,
            zoom: 14
        });

        map.once("load", () => addOverlays(map));

        mapRef.current = map;

        return () => map.remove();
    }, []);

    return <Section title="Map">
        <div
            ref={containerRef}
            className="h-full w-full rounded-md
                overflow-hidden"
        />
    </Section>
}