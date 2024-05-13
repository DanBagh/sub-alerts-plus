import fs from "fs";

export default defineEventHandler(async (event) => {
	// get params
	const { name } = await readBody<{ name: string }>(event);

	// get file locations
	const {
		public: {
			fileStorage: { mount },
		},
	} = useRuntimeConfig(event);

	// status of deletion
	let status = false;

	// attempt deletion
	try {
		// file exists
		fs.statSync(`${mount}/${name}`);

		// delete file
		fs.rmSync(`${mount}/${name}`);

		// success
		status = true;
	} catch (err) {}

	return status;
});
