import { JSONFilePreset } from "lowdb/node";

export default defineEventHandler(async (event) => {
	// get query (target media)
	const { name: targetName } = getQuery(event);

	try {
		// no target provided
		if (!targetName)
			return {
				error: { code: 500, message: `Please provide a name.` },
			};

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
		return {
			success: {
				code: 200,
				message: `Successfully updated '${targetName}'.`,
			},
		};
	} catch (err) {}
	return {
		error: { code: 500, message: `Failed to update '${targetName}'.` },
	};
});
