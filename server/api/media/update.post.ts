import { JSONFilePreset } from "lowdb/node";
import clamp from "../utils/clamp";

export default defineEventHandler(async (event) => {
	// get query (target media)
	const { name: targetName } = getQuery(event);

	try {
		// no target provided
		if (!targetName)
			throw createError({
				statusCode: 500,
				statusMessage: "Please provide a name.",
			});

		// get database
		const db = await JSONFilePreset("db.json", {
			media: [],
		} as { media: TMediaData[] });

		// get params (new media data)
		const newData = await readBody<{
			enabled?: boolean;
			volume?: number;
			weight?: number;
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
						newData.volume != null
							? clamp(newData.volume, 0, 1)
							: clamp(entry.volume, 0, 1),
					weight:
						newData.weight != null
							? Math.max(Math.trunc(newData.weight), 0)
							: Math.max(Math.trunc(entry.weight), 0),
				};
			else return entry;
		});
		await db.write();

		// success
		return {
			statusCode: 200,
			statusMessage: `Successfully updated '${targetName}'.`,
		};
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to update '${targetName}'.`,
		});
	}
});
