

function split(value: string, detector: string): string[] {
    switch (detector) { // detector = case type
        case "capital":
            let count = 0;
            let latestDeletion = 0;
            const chunks: string[] = [];
            for (const char of value) { // loop through every char and find any capitals
                if (char.toLowerCase() !== char) { // if char is not lowercase
                    const chunk = value.slice(latestDeletion, count); // get word
                    chunks.push(chunk); // add old word
                    latestDeletion = count; // move to new word
                }
                count++;
            }

            const finalChunk = value.slice(latestDeletion); // add final word
            chunks.push(finalChunk); // push final word

            return chunks; // return words
        default:
            return value.split(detector); // for custom formatters
    }
}

export function title(value: string, type?: string): string {
    return split(value, type === "camel" ? "capital" : " ").map((v) => {
        return `${v.slice(0, 1).toUpperCase()}${v.length > 1 ? v.slice(1) : ""}`;
    }).join(" "); // return, converting array of words to a full string
};