import { name, version, author } from "./package.json";

export default defineNuxtConfig({
	runtimeConfig: {
		awsAccessKeyId: "",
		awsAccessKeySecret: "",
		awsS3BucketName: "",
		awsRegion: "",
		supabaseMediaTable: "",
		public: {
			version,
			userAgent: `${name}/${version} (${author.email})`,
			mediaCdnUrl: "",
			awsS3MediaPath: "",
		},
	},

	modules: [
		"@nuxt/ui",
		"@hypernym/nuxt-anime",
		"nuxt-file-storage",
		"@nuxtjs/supabase",
	],

	fileStorage: {
		mount: "public/media",
	},

	supabase: {
		redirect: false,
	},

	components: [
		{
			path: "components", // gets nested components
			pathPrefix: false,
			extensions: [".vue"],
		},
	],
	devtools: { enabled: true },
	compatibilityDate: "2024-07-22",
});
