import fs from "fs";
import path from "path";
import { JSONFilePreset } from "lowdb/node";

export default defineEventHandler(async (event) => {
	try {
		// get query (target media)
		const { name: targetName } = getQuery(event);

		// no target provided
		if (!targetName) return;

		// get database
		const db = await JSONFilePreset("db.json", {
			media: [],
		} as { media: TMediaData[] });

		// get params (new media data)
		const newData = await readBody<{
			enabled?: boolean;
			volume?: number;
		}>(event);

		// update entry
		db.data.media = db.data.media.map((entry) => {
			if (entry.name === targetName)
				return {
					name: entry.name,
					extension: entry.extension,
					size: entry.size,
					enabled:
						newData.enabled != null
							? newData.enabled
							: entry.enabled,
					volume:
						newData.volume != null ? newData.volume : entry.volume,
				};
			else return entry;
		});
		await db.write();

		// success
		return true;
	} catch (err) {}
});
