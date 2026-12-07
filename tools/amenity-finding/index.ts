import fs from "fs";
import tinyosmpbf from "tiny-osmpbf";

const genJsons = async () => {

    // setup
    const directoryPath = "../../data/";
    const directory = fs.readdirSync(directoryPath);
    const perFileReview: any = {};

    // loop through the osm.pbf files
    for (const fileName of directory) {
        if (!fileName.includes("osm.pbf")) continue;

        // load file and parse
        console.log(`Loading file: ${fileName}...`);
        const file = fs.readFileSync(`${directoryPath}${fileName}`);
        const data = tinyosmpbf(file);
        
        // loop through elements
        console.log("Finding relevant elements...")
        const review: Record<string, { id: string; name: string; type: "police" | "fire_station" | "hospital"; }> = {};
        for (const element of data["elements"]) {

            // if no tags, skip
            if (Object.keys(element.tags).length === 0) continue;

            // if the element is an amenity
            if (Object.keys(element.tags).includes("amenity")) {
                // skip unrequired amenities
                if (!["police", "fire_station", "hospital"].includes(element.tags.amenity)) continue;

                // if no lat/long stored in file
                if (!element.lat || !element.lon) {
                    console.log(`Unknown long/lat for ${element.tags.name}`);
                    continue;
                }
                
                // add amenities to the review
                console.log(element);
                review[`${element.lat}//${element.lon}`] = { id: element.id, type: element.tags.amenity, name: element.tags.name };
            }
        }

        // concat all reviews to one
        perFileReview[fileName.slice(0, -8)] = review;
    }

    // parse and store
    const parsed = JSON.parse(JSON.stringify(perFileReview));
    fs.writeFileSync("./out.json", JSON.stringify(perFileReview));

    console.log("Successfully found all amenities and stored in /out.json");
}

genJsons();