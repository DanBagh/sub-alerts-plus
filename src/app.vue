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
</style>
