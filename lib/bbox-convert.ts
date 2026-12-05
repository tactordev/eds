
// data map of location_name to bbox
// west, south, east, north
const data: Record<string, [number, number, number, number]> = {
    "london-uk": [ -0.1407, 51.5015, -0.1113, 51.5169 ],
}


// convert an osm pbf file by location name to a bbox
export const bbox_convert = (location_name: string) => {
    if (!Object.keys(data).includes(location_name)) return undefined;

    return data[location_name];
}