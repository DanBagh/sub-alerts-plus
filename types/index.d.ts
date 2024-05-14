export {};

declare global {
	type TRarity = "rare" | "super_rare" | "ultra_rare" | null;

	type TMediaData = {
		name: string;
		extension: string;
		size: number;
		archived: boolean;
		volume: number;
	};

	interface IFile {
		name: string;
		content: string;
	}
}
