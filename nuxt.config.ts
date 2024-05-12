// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	devtools: { enabled: true },
	srcDir: "src",

	components: [
		{
			path: "~/components", // gets nested components
			pathPrefix: false,
		},
	],

	modules: ["@nuxt/ui", "@hypernym/nuxt-anime", "nuxt-file-storage"],

	fileStorage: {
		mount: "src/public/media",
	},
});
