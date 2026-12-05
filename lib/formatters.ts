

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

export function timeify(total: number) {
    const format = (val: number) => {
        // round down for floating point errors
        let new_val: string | number = Math.floor(val);
        
        // add leading 0
        if (new_val < 10) { new_val = `0${new_val}` } 

        return String(new_val);
    }
    const seconds = ((total / 60) - Math.floor(total / 60)) * 60;
    
    const totalMinutes = Math.floor(total / 60);
    const minutes = ((totalMinutes / 60) - Math.floor(totalMinutes / 60)) * 60;
    const hours = Math.floor(totalMinutes / 60);

    const string = (hours > 0 ? `${format(hours)}:` : ``)
    + `${format(minutes)}:${format(seconds)}`;

    return string;
}