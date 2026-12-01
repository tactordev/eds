
// data map of location_name to bbox
// west, south, east, north
const data: Record<string, [number, number, number, number]> = {
    "london-uk": [ -0.1350, 51.5040, -0.1190, 51.5105 ],
    "cambridge-uk": [ 0.10775, 52.19711, 0.13526, 52.21328 ],
    "cambridge-me": [ -69.4510, 45.0335, -69.4370, 45.0415 ],
    "london-ky": [ -84.0895, 37.1250, -84.0770, 37.1330 ]
}


// convert an osm pbf file by location name to a bbox
export const bbox_convert = (location_name: string) => {
    if (!Object.keys(data).includes(location_name)) return undefined;

    return data[location_name];
}