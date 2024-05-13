import fs from "fs";

export default defineEventHandler(async (event) => {
	// get params
	const { name: fileName } = await readBody<{ name: string }>(event);

	// get file location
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
		fs.statSync(`${mount}/${fileName}`);

		// delete file
		fs.rmSync(`${mount}/${fileName}`);

		// success
		status = true;
	} catch (err) {}

	return status;
});
