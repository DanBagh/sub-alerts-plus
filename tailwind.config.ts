/** @type {import('tailwindcss').Config} */

export default {
	content: ["./src/**/*.{vue,ts}"],

	darkMode: "class",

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
