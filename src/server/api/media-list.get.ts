import fs from "fs";
import path from "path";

export default defineEventHandler(async (event) => {
	// get media list
	try {
		// get list of files in public/media directory
		let mediaList = fs.readdirSync("./src/public/media");

		// remove file extension
		let mediaData = mediaList.map((fileName) => {
			return {
				name:
					fileName.substring(0, fileName.lastIndexOf(".")) ||
					fileName,
				extension: path.extname(fileName),
				size: fs.statSync(`./src/public/media/${fileName}`).size,
			};
		});

		// return data
		return mediaData as { name: string; extension: string; size: number }[];
	} catch (error) {
		console.log("Error: ", error);
	}
});
