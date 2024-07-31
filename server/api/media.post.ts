import { serverSupabaseServiceRole } from "#supabase/server";
import filenamify from "filenamify";
import { uploadFileToCDN } from "../utils/s3";

// get runtime variables
const {
	supabaseMediaTable,
	public: { awsS3MediaPath },
} = useRuntimeConfig();

export default defineEventHandler(async (event) => {
	// get body
	const { file } = await readBody<{
		// name: string;
		file: IFile;
	}>(event);

	// // no name provided
	// if (!name)
	// 	throw createError({
	// 		statusCode: 500,
	// 		statusMessage: "Body 'name' must be provided.",
	// 	});

	// // get file (currently only supporting one file upload at a time)
	// let file = files[0];

	// no file provided
	if (!file)
		throw createError({
			statusCode: 500,
			statusMessage: "Body 'file' must be provided.",
		});

	// get extension
	let extension = file.type.split("/")[1];

	// get database
	const db = serverSupabaseServiceRole(event);

	// convert name
	let _name = file.name;
	if (file.name) _name = filenamify(file.name);

	// media already exists
	const { data: existingFile } = await db
		.from(supabaseMediaTable)
		.select("name")
		.eq("name", _name);
	if (existingFile && existingFile.length > 0)
		throw createError({
			statusCode: 500,
			statusMessage: `Alert with name '${_name}' already exists.`,
		});

	// upload to CDN
	await uploadFileToCDN(
		parseDataUrl(file.content).binaryString,
		awsS3MediaPath + _name + "." + extension,
		file.type
	);

	// format meta data
	let mediaMeta = {
		name: _name,
		extension,
		size: file.size,

		// defaults
		enabled: true,
		volume: 1,
		weight: 1,
	} as never;

	// upload to database
	let response = await db.from(supabaseMediaTable).insert(mediaMeta);

	// return media meta data
	return {
		statusCode: response.status,
		statusMessage: response.statusText,
		data: mediaMeta as TMediaMeta,
	};
});
