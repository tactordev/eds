"use client";
import { useEffect, useRef } from "react";
import { Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Section from "./section";

const overlays = {
    'disabled-area': "https://raw.githubusercontent.com/tactordev/eds/main/media/disabled-area.png"
}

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


export default function Map(
    {
        center,
        bbox
    }: {
        center: [number, number];
        bbox: [number, number, number, number]
    }
) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<MapLibreMap | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const addOverlays = async (map: MapLibreMap) => {
            const disabledArea = await map.loadImage(overlays['disabled-area']);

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

            map.addLayer({
                id: "working-area-outline",
                type: "line",
                source: "working-area",
                paint: {
                    "line-color": "white",
                    "line-width": 2
                },
            });

            map.addLayer({
                id: "disabled-area-fill",
                type: "fill",
                source: "disabled-area",
                paint: {
                    "fill-pattern": "disabled-area",
                    "fill-opacity": 1,
                },
            });


        }
        setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        
        const map = new MapLibreMap({
            container: containerRef.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: center,
            zoom: 14
        });

        addOverlays(map);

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