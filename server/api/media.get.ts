import fs from "fs";
import path from "path";
import { JSONFilePreset } from "lowdb/node";

export default defineEventHandler(async (event) => {
	// get media list
	try {
		// get file location
		const {
			public: {
				fileStorage: { mount },
			},
		} = useRuntimeConfig(event);

		// get database
		const db = await JSONFilePreset("db.json", {
			media: [],
		} as { media: TMediaData[] });

		// get list of files in public/media directory
		let mediaList = fs.readdirSync(mount);

		// init new media data
		let newMediaData: TMediaData[] = [];

		// get file data
		for (const fileName of mediaList) {
			// find original file data in db
			let originalData = db.data.media.find(
				(media) =>
					media.name ===
					fileName.substring(0, fileName.lastIndexOf("."))
			);

			// update entry
			newMediaData.push({
				// regenerate data
				name:
					fileName.substring(0, fileName.lastIndexOf(".")) ||
					fileName,
				extension: path.extname(fileName),
				size: fs.statSync(`${mount}/${fileName}`).size,

				// persist existing data
				archived:
					originalData != null && originalData.archived != null
						? originalData.archived
						: // default value
						  false,
				volume:
					originalData != null && originalData.volume
						? // clamp volume between 0 and 1
						  originalData.volume >= 0 && originalData.volume <= 1
							? originalData.volume
							: Math.max(0, Math.min(originalData.volume, 1))
						: // default value
						  1,
			});
		}

		// update media data
		db.data.media = newMediaData;
		await db.write();

		// return data
		return newMediaData as TMediaData[];
	} catch (err) {}
});
