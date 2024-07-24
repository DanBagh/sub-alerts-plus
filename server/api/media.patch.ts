import { serverSupabaseServiceRole } from "#supabase/server";

// get runtime variables
const { supabaseMediaTable } = useRuntimeConfig();

export default defineEventHandler(async (event) => {
	// get query
	const { name: fileName } = getQuery(event);

	// no target file provided
	if (!fileName)
		throw createError({
			statusCode: 500,
			statusMessage: "Query 'name' must be provided.",
		});

	try {
		// get database
		const db = serverSupabaseServiceRole(event);

		// get body
		let newMediaMeta = await readBody<{
			enabled?: boolean;
			volume?: number;
			weight?: number;
		}>(event);

		// verify new data
		if (newMediaMeta.volume != null)
			newMediaMeta.volume = clamp(newMediaMeta.volume, 0, 1);
		if (newMediaMeta.weight != null)
			newMediaMeta.weight = Math.max(Math.trunc(newMediaMeta.weight), 0);

		// get media data from database
		const { data } = await db
			.from(supabaseMediaTable)
			.select()
			.eq("name", fileName);
		const mediaMeta = data ? (data[0] as TMediaMeta) : null;

		// media not found
		if (!mediaMeta)
			throw createError({
				statusCode: 500,
				statusMessage: `Alert with name '${fileName}' does not seem to exist.`,
			});

		// update database
		await db
			.from(supabaseMediaTable)
			.update(newMediaMeta as never)
			.eq("name", fileName);

		// success
		return {
			statusCode: 200,
			statusMessage: `Successfully updated '${fileName}'.`,
		};
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to update '${fileName}'.`,
		});
	}
});
