import { MultiDirectedGraph } from "graphology";
import { PQueue } from "./pqueue";
import { routerServerGlobal } from "next/dist/server/lib/router-utils/router-server-context";

// graph types
export type GraphEdge = Record<string, number>;
export type GraphT = Record<string, GraphEdge>;

// class used for traversing a graph
export class GraphTraversal { 
    // storing heuristic: node_name, value
    private heuristics: Record<string, number> = {};
    
    // for temporarily storing the shortest path between two nodes
    private path_cache: Record<string, Record<string, number>> = {};
    
    private start_node: string | undefined = undefined;
    private end_node: string | undefined = undefined;
    private graph: MultiDirectedGraph | undefined = undefined;
    
    // external factors
    private weather_impact: number = 0;
    private traffic_impact: number = 0;

    constructor ( // class initialiser
        start_node: string,
        end_node: string,
        graph: MultiDirectedGraph,
        weather_impact: number,
        traffic_impact: number
    ) {
        this.start_node = start_node;
        this.end_node = end_node;
        this.graph = graph;
        this.weather_impact = weather_impact
        this.traffic_impact = traffic_impact
    };

    // euclidean distance heuristics
    calculateHeuristics(
        start_coords: [long: number, lat: number],
        end_coords: [long: number, lat: number]
    ) {
        return Math.sqrt(
            Math.pow((end_coords[0] - start_coords[0]), 2) +
            Math.pow((end_coords[1] - start_coords[1]), 2)
        );
    };

    // a* pathfinding algorithm implementation
    getPath() {

        // checks
        if (!this.graph) return { error: "No graph found to traverse." };
        if (!this.start_node || !this.end_node) {
            return { error: "No declared start or end node." }; 
        }

        if (!this.graph.hasNode(this.start_node) || !this.graph.hasNode(this.end_node)) {
            return { error: "Selected nodes not found (start or destination)." };
        }


        // initialise priority queue
        const queue = new PQueue();
        queue.enqueue([0, this.start_node]); // priority: f = g + h
        // g = cost from start, h = heuristic value

        // g-cost dict
        const gCost: Record<string, number> = {

        };
        gCost[this.start_node] = 1;

        // store previous nodes
        const prevNodes: Record<string, string> = {

        };

        // set of visited nodes
        const visited: Set<string> = new Set([]);

        // loop through all nodes to find shortest path
        let route: string[] = [];
        let curItem = queue.dequeue()!.value;
        while (true) {
            // check if already reached destination
            if (curItem === this.end_node) {
                break;
            }

            // get values for curItem
            const cLong = this.graph.getNodeAttributes(curItem).x;
            const cLat = this.graph.getNodeAttributes(curItem).y;

            // get all out-going neighbours of cur node
            const neighbours = this.graph.outNeighbors(curItem);
            for (const neighbour of neighbours) {
                if (visited.has(neighbour)) continue;

                // get values for neighbour
                const nLong = this.graph.getNodeAttributes(neighbour).x;
                const nLat = this.graph.getNodeAttributes(neighbour).y;

                // find shortest edge between the two nodes
                const edges = this.graph.outEdges(curItem, neighbour);
                if (edges.length === 0) continue; // no road connecting the two nodes
                let shortest: number = Number.POSITIVE_INFINITY;

                // find shortest value
                for (const edge of edges) {
                    const weight = this.graph.getEdgeAttributes(edge).length;
                    if (weight < shortest) {
                        shortest = weight;
                    }
                }

                // calculate new values
                const newG = gCost[curItem] + shortest;
                const h = this.calculateHeuristics([cLong, cLat], [nLong, nLat]);
                const f = newG + h;

                // already visited via a shorter path
                if (visited.has(neighbour) && (!Object.keys(gCost).includes(neighbour) || gCost[neighbour] <= newG)) continue;


                // update values
                gCost[neighbour] = newG;
                prevNodes[neighbour] = curItem;

                // add to queue
                queue.enqueue([f, neighbour]);
            }

            // check queue and iterate
            if (queue.items.length === 0) { // no more nodes to check
                break;
            }
            
            // iterate to next node
            visited.add(curItem);
            curItem = queue.dequeue()!.value;
        }

        console.log(`Last node checked: ${curItem}\nExpected end node: ${this.end_node}`);
        // check if there's a route
        if (curItem !== this.end_node) {
            return { error: "No route found." };
        } else {
            // reconstruct the route
            let node: string = curItem;
            route.push(node);
            while (true) {
                if (node === this.start_node) break;
                node = prevNodes[node];
                route = [node, ...route];
            }
            return route;
        }
    };

    updateStartNode(n: string) {
        return this.start_node = n;
    }

    updateEndNode(n: string) {
        return this.end_node = n;
    }

    // updating the effect of a factor
    updateEffect(type: string, value: number) {
        switch (type) {
            case "weather":
                this.weather_impact = value;
                break;
            case "traffic":
                this.traffic_impact = value;
                break;
            default: return false;
        }

        return true;
    };
};
