<script setup lang="ts">
const props = defineProps<{
	label: string;
}>();
</script>

<template>
	<div class="flex flex-col gap-y-2">
		<h6 class="text-xl">{{ props.label }}</h6>
		<slot />
	</div>
</template>
