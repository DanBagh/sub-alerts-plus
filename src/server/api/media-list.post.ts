import filenamify from "filenamify";

export default defineEventHandler(async (event) => {
	// get params
	const { files, name } = await readBody<{ files: File[]; name: string }>(
		event
	);

	// convert user input file name to valid safe file name (unix/windows) and store file
	const fileName = await storeFileLocally(
		// only one video at a time
		files[0].content,

		// if no name provided, then random string
		name ? filenamify(name) : 12,
		"/"
	);

	// return the file name (without extension)
	return fileName.substring(0, fileName.lastIndexOf(".")) || fileName;
});

interface File {
	name: string;
	content: string;
}
