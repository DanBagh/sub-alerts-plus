import fs from "fs";
import { JSONFilePreset } from "lowdb/node";

export default defineEventHandler(async (event) => {
	try {
		// get params
		const { name: fileName } = await readBody<{ name: string }>(event);

		// get file location
		const {
			public: {
				fileStorage: { mount },
			},
		} = useRuntimeConfig(event);

		// file exists
		fs.statSync(`${mount}/${fileName}`);

		// delete file
		fs.rmSync(`${mount}/${fileName}`);

		// get database
		const db = await JSONFilePreset("db.json", {
			media: [],
		} as { media: TMediaData[] });

		// remove media from db
		db.data.media = db.data.media.filter((media) => {
			return media.name !== fileName;
		});
		await db.write();

		// success
		return true;
	} catch (err) {}
});
