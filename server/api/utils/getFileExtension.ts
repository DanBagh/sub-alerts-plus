import path from "path";

export default function (fileName: string) {
	return path.extname(fileName);
}
