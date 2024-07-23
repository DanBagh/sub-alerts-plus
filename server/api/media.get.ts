import fs from "fs";
import getDatabase from "./utils/getDatabase";
import removeFileExtension from "./utils/removeFileExtension";
import getFileExtension from "./utils/getFileExtension";
import clamp from "./utils/clamp";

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
		const db = await getDatabase();

		// get list of files in public/media directory
		let mediaList = fs.readdirSync(mount);

		// init new media data
		let newMediaData: TMediaData[] = [];

		// get file data
		for (const fileName of mediaList) {
			// find original file data in db
			let originalData = db.data.media.find(
				(media) => media.name === removeFileExtension(fileName)
			);

			// update entry
			newMediaData.push({
				// regenerate data
				name: removeFileExtension(fileName),
				extension: getFileExtension(fileName),
				size: fs.statSync(`${mount}/${fileName}`).size,

				// persist existing data
				enabled:
					originalData != null && originalData.enabled != null
						? originalData.enabled
						: // default value
						  true,
				volume:
					originalData != null && originalData.volume != null
						? // clamp volume between 0 and 1
						  clamp(originalData.volume, 0, 1)
						: // default value
						  1,
				weight:
					originalData != null && originalData.weight != null
						? Math.max(Math.trunc(originalData.weight), 0)
						: // default value
						  1,
			});
		}

		// update media data
		db.data.media = newMediaData;
		await db.write();

		return { statusCode: 200, data: newMediaData as TMediaData[] };
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to retrieve media list.`,
		});
	}
});
