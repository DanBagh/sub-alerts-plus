<template>
	<!-- Main Layout/Page -->
	<div class="h-screen w-screen">
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</div>

	<!-- Nuxt UI Notifications -->
	<UNotifications />
</template>

<style>
/* * {
	@apply outline outline-1 outline-red-500;
} */

body {
	@apply overflow-hidden;
}

.background {
	@apply bg-gray-100 dark:bg-gray-900 text-primary-500 dark:text-primary-400;
}
</style>
