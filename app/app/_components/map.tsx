"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Feature, GeoJSONSource, Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Section from "./section";
import { RecordUnit } from "@/types/units";
import { MultiDirectedGraph } from "graphology";
import { Attributes, SerializedGraph } from "graphology-types";
import { GraphTraversal } from "@/types/graph";
import { Routes } from "./simulation";
import { RecordScene } from "@/types/scenes";
import { geometry } from "drizzle-orm/cockroach-core";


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

function get_closest_node(
    graph: MultiDirectedGraph,
    lat: number,
    long: number
) {
    // cur nearest node
    let nearest: string | null = null;
    // min distance found
    let distance = Number.POSITIVE_INFINITY;

    graph.forEachNode((node, attributes) => {
        const dist = Math.sqrt(
            Math.pow(lat - attributes.y, 2)
            + Math.pow(long - attributes.x, 2)
        );

        if (dist < distance) {
            distance = dist;
            nearest = node;
        }
    });

    return nearest;
}

// map component
export default function Map(
    {
        units,
        scenes,
        removeUnitFromScene,
        unitPane,
        setUnitPane,
        scenePane,
        setScenePane,
        center,
        bbox,
        graph,
        routes,
        setRoutes
    }: {
        units: RecordUnit[];
        scenes: RecordScene[];
        removeUnitFromScene: (unit_id: number) => void;
        unitPane: number | null;
        setUnitPane: (unit_id: number | null) => void;
        scenePane: number | null;
        setScenePane: (scene_id: number | null) => void;
        center: [number, number];
        bbox: [number, number, number, number];
        graph: object;
        routes: Routes[];
        setRoutes: (route: Routes) => void;
    }
) {
    const [mapReady, setMapReady] = useState<boolean>(false);

    // component references
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<MapLibreMap | null>(null);
    const mDGraph = useMemo(() => MultiDirectedGraph.from(graph as SerializedGraph<Attributes, Attributes, Attributes>), [graph]);
    const unitsRef = useRef(units);
    const scenesRef = useRef(scenes);
    const scenePaneRef = useRef(scenePane);
    const unitPaneRef = useRef(unitPane);

    // update refs
    useEffect(() => {
        unitsRef.current = units;
        scenesRef.current = scenes;
        scenePaneRef.current = scenePane;
        unitPaneRef.current = unitPane;
    }, [units, scenes, scenePane, unitPane]);


    // load base map
    useEffect(() => {
        if (!containerRef.current) return;
        let cancelled = false;
        setMapReady(false);

        // add overlays to map
        const addBaseOverlays = async (map: MapLibreMap) => {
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

            // check for interaction with map (e.g. dispatching units)
            map.on("click", (e) => {
                // check if a unit or poi was clicked
                const unit_layers = unitsRef.current.map(
                    unit => `${unit.department}-unit-${unit.unitId}-layer`
                );

                const unit_features = map.queryRenderedFeatures(e.point, { layers: unit_layers });
                if (unit_features.length > 0) return; // clicked a unit

                // otherwise continue to work out unit dispatch
                // get relevant unit
                const unit = unitsRef.current.find((unit) => unit.unitId === unitPaneRef.current);
                if (!unit) return;

                // fetch scene layers
                const scene_layers = scenesRef.current.map(
                    scene => `${scene.sceneId}-scene-${scene.type.replace(" ", ".")}-layer`
                );
                const all_layers = map.getStyle().sources;
                const scene_features = map.queryRenderedFeatures(e.point, { layers: scene_layers });
                const scene = scene_features.length > 0 ? true : false;
                let scene_id: number | undefined = undefined;
                if (scene) scene_id = parseInt(scene_features[0].layer.id.split("-")[0]);
                // find node nearest to user's click
                const nearest = get_closest_node(mDGraph, e.lngLat.lat, e.lngLat.lng);
                // get node nearest to selected unit
                const unit_node = get_closest_node(mDGraph, unit.location_coords[0] , unit.location_coords[1]);

                if (!unit_node || !nearest) return;

                // graph traversal
                const graphT = new GraphTraversal(
                    unit_node,
                    nearest,
                    mDGraph,
                    0,
                    0                  
                );
                const route = graphT.getPath();
                if (!Array.isArray(route) || !route.every(item => typeof item === "string")) {
                    return  
                };
                
                const outgoing_ids = mDGraph.outEdges(unit_node, route[1]);
                const shortest = outgoing_ids.reduce((prev, cur) => mDGraph.getEdgeAttributes(cur).length < mDGraph.getEdgeAttributes(prev).length ? cur : prev);
                const shortest_weight = mDGraph.getEdgeAttributes(shortest).length;
                removeUnitFromScene(unitPaneRef.current!);
                setRoutes(
                    {
                        involved_unit: unitPaneRef.current!,
                        start: unit_node,
                        end: nearest,
                        cur_node: unit_node,
                        node_duration: parseFloat(shortest_weight),
                        time_started_moving: new Date().getTime(),
                        nodes: route as string[],
                        destination_type: (scene) ? "scene" : "node",
                        destination_scene_id: scene_id
                    }
                );

            });

            // load route overlays (source only)
            map.addSource("unit-routes", {
                type: "geojson",
                data: {
                    type: "FeatureCollection",
                    features: []
                }
            });

            map.addLayer({
                id: "unit-routes-layer",
                type: "line",
                source: "unit-routes",
                layout: {
                    "line-join": "round",
                    "line-cap": "round"
                },
                paint: {
                    "line-color": ["get", "color"],
                    "line-width": 4,
                    "line-opacity": 0.35
                }
            });

            // add unit and scene overlays
            for (const unit of units) {
                const sourceId = `${unit.department}-unit-${unit.unitId}`;

                // create polygon (circle)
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

                // choose colour for unit
                const color = unit.department === "police" ? "#4e8afa"
                            : unit.department === "ambulance"  ? "#ebdddd"
                            : "#e25454";

                // add polygon to the map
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


                // check for clicks on the polygons
                map.on("click", `${sourceId}-layer`, (e) => {
                    const features = e.features;

                    if (!features || features.length === 0) return;

                    setUnitPane(parseInt(String(unit.unitId)));
                    unitPaneRef.current = unit.unitId;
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

        map.once("load", () => {
            void (async () => {
                await addBaseOverlays(map);
                if (!cancelled) setMapReady(true)
            })();
        });

        mapRef.current = map;

        return () => {
            cancelled = true;
            setMapReady(false);
            map.remove();
        }
    }, []);


    // update/load scene overlays
    useEffect(() => {
        if (!mapRef.current || !mapReady) return;
        const map: MapLibreMap = mapRef.current;

        const load_scenes = (map: MapLibreMap) => {
            const loaded_scenes = Object.keys(map.getStyle().sources).filter((key) => key.includes("scene"));

            for (const scene of scenes) {
                const sceneId = `${scene.sceneId}-scene-${scene.type.replace(" ", ".")}`;
                const source: GeoJSONSource | undefined = map.getSource(sceneId);

                // new scene, create source
                if (!source) {
                    map.addSource(sceneId, {
                        type: "geojson",
                        data: {
                            type: "Feature",
                            properties: {
                                name: `Scene ${scene.sceneId} ${scene.type} ${scene.location}`
                            },
                            geometry: {
                                type: "Point",
                                coordinates: [...scene.location]
                            }
                        }
                    });

                    map.addLayer({
                        id: `${sceneId}-layer`,
                        type: 'symbol',
                        source: sceneId,
                        layout: {
                            'text-field': '▼',
                            'text-size': 24,
                            'text-allow-overlap': true,
                        },
                        paint: {
                            'text-color': '#9771ff',
                            'text-halo-color': '#ffffff',
                            'text-halo-width': 2
                        }
                    });

                    map.on("click", `${sceneId}-layer`, (e) => {
                        setScenePane(scene.sceneId);
                    });
                    continue;
                }
                
                // remove scene from loaded ones
                const index = loaded_scenes.indexOf(sceneId);
                if (index !== -1) {
                    loaded_scenes.splice(index, 1);
                }
            }

            for (const loaded of loaded_scenes) {
                map.removeLayer(`${loaded}-layer`);
                map.removeSource(loaded);
            }
        }

        load_scenes(map);
    }, [scenes, mapReady]);

    // update unit overlays
    useEffect(() => {    
        if (!mapRef.current || !mapReady) return;

        const map: MapLibreMap = mapRef.current;
        const overlays = (map: MapLibreMap) => {

            for (const unit of units) {
                // get source
                const sourceId = `${unit.department}-unit-${unit.unitId}`;
                const source: GeoJSONSource | undefined = map.getSource(sourceId);
                if (!source) continue;

                // update source information
                source.setData({
                    type: "Feature",
                    properties: {
                        name: `${unit.department} Unit ${unit.unitId}`,
                    },
                    geometry: {
                        type: "Point",
                        coordinates: [
                            unit.location_coords[1],
                            unit.location_coords[0]
                        ]
                    }
                });


            }
        };

        overlays(map);
    }, [units]);

    // update unit routing highlights
    useEffect(() => {
        if (!mapRef.current || !mapReady) return;
        const map = mapRef.current;

        const source = map.getSource("unit-routes") as GeoJSONSource || undefined;
        if (!source) return;


        // generate unit lines
        const features = routes.map((route) => {
            const unit = unitsRef.current.find((u) => u.unitId === route.involved_unit);
            const color = unit?.department === "police" ? "#4e8afa"
            : unit?.department === "ambulance" ? "#ebdddd"
            : "#e25454";

            const cur_index = Math.max(0, route.nodes.indexOf(route.cur_node));
            const remaining = route.nodes.slice(cur_index);

            const coordinates = remaining.map((node) => {
                if (!mDGraph.hasNode(node)) return null;

                const attributes = mDGraph.getNodeAttributes(node);
                return [attributes.x, attributes.y];
            }).filter((coord) => coord !== null);

            return {
                type: "Feature" as const,
                properties: {
                    unitId: route.involved_unit,
                    color
                },
                geometry: {
                    type: "LineString" as const,
                    coordinates
                }
            };
        }).filter((feature) => feature.geometry.coordinates.length > 2);


        source.setData({
            type: "FeatureCollection",
            features
        });


        // produce more pronounced lines for the select unit
        if (map.getLayer("unit-routes-layer")) {
            const id = unitPane ?? -1;

            map.setPaintProperty("unit-routes-layer", "line-opacity", [
                "case",
                ["==", ["get", "unitId"], id],
                1.0,
                0.35
            ]);

            map.setPaintProperty("unit-routes-layer", "line-width", [
                "case",
                ["==", ["get", "unitId"], id],
                6,
                3
            ]);
        }
    }, [routes, unitPane, mapReady, mDGraph]);


    return <Section title="Map">
        <div
            ref={containerRef}
            className="h-full w-full rounded-md
                overflow-hidden"
        />
    </Section>
}