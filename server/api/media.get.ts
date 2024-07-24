import { serverSupabaseServiceRole } from "#supabase/server";

// get runtime variables
const { supabaseMediaTable } = useRuntimeConfig();

export default defineEventHandler(async (event) => {
	try {
		// get database
		const db = serverSupabaseServiceRole(event);

		// get all media meta data
		const { data: mediaMeta } = await db
			.from(supabaseMediaTable)
			.select("*");

		// success
		return {
			statusCode: 200,
			statusMessage: "Successfully retrieved all media.",
			data: mediaMeta as TMediaMeta[],
		};
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to retrieve all media.`,
		});
	}
});
