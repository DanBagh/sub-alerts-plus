import fs from "fs";
import getDatabase from "../utils/getDatabase";

export default defineEventHandler(async (event) => {
	// get params
	const { name: fileName } = await readBody<{ name: string }>(event);

	try {
		// get file location
		const {
			public: {
				fileStorage: { mount },
			},
		} = useRuntimeConfig(event);

		// get database
		const db = await getDatabase();

		// get file data
		const fileData = db.data.media.find((media) => media.name == fileName);

		// file does not exist
		if (
			!fileData ||
			!fs.existsSync(`${mount}/${fileName}${fileData.extension}`)
		)
			return {
				error: {
					code: 500,
					message: `Alert with name '${fileName}' does not seem to exist.`,
				},
			};

		// delete file
		fs.rmSync(`${mount}/${fileName}${fileData.extension}`);

		// remove media from db
		db.data.media = db.data.media.filter((media) => {
			return media.name !== fileName;
		});
		await db.write();

		// success
		return {
			success: {
				code: 200,
				message: `Successfully deleted '${fileName}'.`,
			},
		};
	} catch (err) {}
	return {
		error: { code: 500, message: `Failed to delete '${fileName}'.` },
	};
});
