import { JSONFilePreset } from "lowdb/node";

export default async function () {
	return await JSONFilePreset("db.json", {
		media: [],
	} as { media: TMediaData[] });
}
