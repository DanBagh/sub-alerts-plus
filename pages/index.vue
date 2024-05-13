<script setup lang="ts">
// route
definePageMeta({
	validate: async () => {
		return false;
	},
	redirect(_to) {
		return { path: "/manage" };
	},
});
</script>

<template />
