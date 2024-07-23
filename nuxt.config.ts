// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	devtools: { enabled: true },

	components: [
		{
			path: "components", // gets nested components
			pathPrefix: false,
			extensions: [".vue"],
		},
	],

	modules: ["@nuxt/ui", "@hypernym/nuxt-anime", "nuxt-file-storage"],

	fileStorage: {
		mount: "public/media",
	},

	compatibilityDate: "2024-07-22",
});
