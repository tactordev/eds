import { RecordScene } from "./scenes";
import { RecordUnit } from "./units";
import { MultiDirectedGraph } from "graphology";

// map type
export type Map = {
    id: number,
    name: string,
    url: string,
    unit_positions: [RecordUnit, number][],
    scene_positions: [RecordScene, number][],
    activeRoutes: [RecordUnit, number][],
    centre_coordinate: [number, number],
    bbox: [number, number, number, number],
    raw_graph?: MultiDirectedGraph,
    graph: MultiDirectedGraph
}

// long,lat coordinate dict to place names
export const locationPathNames: Record<string, string> = {
    "42.37,-71.10": "cambridge-me",
    "37.13,-84.08": "london-ky",
    "51.51,-0.13": "london-uk",
    "52.21,0.12": "cambridge-uk"
}


// "long,lat": "name,identifier"
export const locations: Record<string, string> = {
    "42.37,-71.10": "Cambridge, ME",
    "37.13,-84.08": "London, KY",
    "51.51,-0.13": "London, UK",
    "52.21,0.12": "Cambridge, UK"
};

export const buildingLocations: Record<string, number[]> = {
    
}