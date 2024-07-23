import fs from "fs";
import filenamify from "filenamify";
import getFileExtension from "../utils/getFileExtension";
import removeFileExtension from "../utils/removeFileExtension";
import getDatabase from "../utils/getDatabase";

export default defineEventHandler(async (event) => {
	// get params
	const { files, name } = await readBody<{
		files: IFile[];
		name: string;
	}>(event);

	try {
		// convert name
		let _name = name;
		if (name) _name = filenamify(name);

		// get database
		const db = await getDatabase();

		// media already exists
		if (db.data.media.find((media) => media.name == name))
			throw createError({
				statusCode: 500,
				statusMessage: `Alert with name '${_name}' already exists.`,
			});

		// store file
		const fileName = await storeFileLocally(
			// only one video at a time
			files[0],

			// if no name provided, then random string
			_name ? _name : 12,
			"/"
		);

		// get file location
		const {
			public: {
				fileStorage: { mount },
			},
		} = useRuntimeConfig(event);

		// get media data
		const mediaData = {
			name: removeFileExtension(fileName),
			extension: getFileExtension(fileName),
			size: fs.statSync(`${mount}/${fileName}`).size,
			enabled: true,
			volume: 1,
			weight: 1,
		};

		// add to database
		db.data.media.push(mediaData);
		await db.write();

		// return file data
		return { statusCode: 200, data: mediaData };
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to upload '${name}'.`,
		});
	}
});
