import fs from "fs";
import path from "path";
import filenamify from "filenamify";
import { JSONFilePreset } from "lowdb/node";

export default defineEventHandler(async (event) => {
	try {
		// get params
		const { files, name } = await readBody<{
			files: IFile[];
			name: string;
		}>(event);

		// get file location
		const {
			public: {
				fileStorage: { mount },
			},
		} = useRuntimeConfig(event);

		// convert user input file name to valid safe file name (unix/windows) and store file
		const fileName = await storeFileLocally(
			// only one video at a time
			files[0].content,

			// if no name provided, then random string
			name ? filenamify(name) : 12,
			"/"
		);

		// get database
		const db = await JSONFilePreset("db.json", {
			media: [],
		} as { media: TMediaData[] });

		// get media data
		const mediaData = {
			name: fileName.substring(0, fileName.lastIndexOf(".")) || fileName,
			extension: path.extname(fileName),
			size: fs.statSync(`${mount}/${fileName}`).size,
			archived: false,
			volume: 1,
		};

		// add to database
		db.data.media.push(mediaData);
		await db.write();

		// return the file name (without extension)
		return mediaData;
	} catch (err) {}
});
