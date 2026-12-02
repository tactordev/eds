import fs from "fs";
import tinyosmpbf from "tiny-osmpbf";

const genJsons = async () => {
    const tilerama = require('tilerama') as typeof import ("tilerama");

    const directoryPath = "../../data/";
    const directory = fs.readdirSync(directoryPath);
    const perFileReview: any = {};
    for (const fileName of directory) {
        console.log(`Loading file: ${fileName}...`);
        const file = fs.readFileSync(`${directoryPath}${fileName}`);

        const data = tinyosmpbf(file);
        const review: Record<string, "police" | "fire_station" | "hospital"> = {};

        console.log("Finding relevant elements...")
        for (const element of data["elements"]) {
            if (Object.keys(element.tags).length === 0) continue;

            if (Object.keys(element.tags).includes("amenity")) {
                if (!["police", "fire_station", "hospital"].includes(element.tags.amenity)) continue;

                if (!element.lat || !element.lon) {
                    console.log(`Unknown long/lat for ${element.tags.name}`);
                    continue;
                }
                review[`${element.lat}//${element.lon}`] = element.tags.amenity;
            }
        }

        perFileReview[fileName.slice(0, -8)] = review;
    }

    const parsed = JSON.parse(JSON.stringify(perFileReview));
    console.log(parsed);
    fs.writeFileSync("./out.json", JSON.stringify(perFileReview));
}

genJsons();