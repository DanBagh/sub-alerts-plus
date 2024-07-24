import { serverSupabaseServiceRole } from "#supabase/server";
import { deleteFileFromCDN } from "../utils/s3";

// get runtime variables
const {
	supabaseMediaTable,
	public: { awsS3MediaPath },
} = useRuntimeConfig();

export default defineEventHandler(async (event) => {
	// get query
	const { name: fileName } = getQuery(event);

	// required params
	if (!fileName)
		throw createError({
			statusCode: 400,
			statusMessage: "Query 'name' must be provided.",
		});

	try {
		// get database
		const db = serverSupabaseServiceRole(event);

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

		// get full file name
		let fullFileName = mediaMeta.name + "." + mediaMeta.extension;

		// delete media from CDN
		await deleteFileFromCDN(awsS3MediaPath + fullFileName);

		// delete media meta from database
		await db.from(supabaseMediaTable).delete().eq("name", fileName);

		// success
		return {
			statusCode: 204,
			statusMessage: `Successfully deleted '${fileName}'.`,
		};
	} catch (err) {
		// error
		throw createError({
			statusCode: 500,
			statusMessage: `Failed to delete '${fileName}'.`,
		});
	}
});
