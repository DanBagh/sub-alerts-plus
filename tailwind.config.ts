import type { Config } from "tailwindcss";

export default <Partial<Config>>{
	content: [
		"components/**/*.{vue,js,ts}",
		"layouts/**/*.vue",
		"pages/**/*.vue",
		"utils/**/*.{js,ts}",
		"app.{js,ts,vue}",
		"app.config.{js,ts}",
	],

	theme: {
		screens: {
			xs: "0px",
			md: "968px",
			lg: "1024px",
			xl: "1280px",
			"2xl": "1536px",
		},
	},
};
