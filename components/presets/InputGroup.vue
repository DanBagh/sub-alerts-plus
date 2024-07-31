<script setup lang="ts">
const props = defineProps<{
	label: string;
}>();
</script>

<template>
	<h6 class="text-xl">{{ props.label }}</h6>
	<div class="flex flex-col gap-y-2 overflow-y-scroll max-h-96 px-2 py-1">
		<slot />
	</div>
</template>
