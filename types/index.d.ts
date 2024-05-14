export {};

declare global {
	type TVariant =
		| null
		| "noir"
		| "reverse"
		| "holo"
		| "prismatic"
		| "fried"
		| "forbidden";

	type TMediaData = {
		name: string;
		extension: string;
		size: number;
		enabled: boolean;
		volume: number;
	};

	interface IFile {
		name: string;
		content: string;
	}
}
