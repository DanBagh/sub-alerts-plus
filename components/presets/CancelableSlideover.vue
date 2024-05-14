<script setup lang="ts">
// props
const props = withDefaults(
	defineProps<{
		overlay?: boolean;
		transition?: boolean;
	}>(),
	{
		overlay: true,
		transition: true,
	}
);

// state
const visible: Ref<boolean> = ref(false);

// expose state to parent
defineExpose({
	visible,
});
</script>

<template>
	<USlideover
		v-model="visible"
		:overlay="props.overlay"
		:transition="props.transition"
	>
		<!-- Wrapper -->
		<div class="p-4 flex-1">
			<!-- Header -->
			<div class="w-full flex justify-end items-center">
				<!-- Exit Button -->
				<UButton
					color="gray"
					variant="ghost"
					icon="i-heroicons-x-mark-20-solid"
					@click="visible = false"
				/>
			</div>

			<!-- Form -->
			<slot />
		</div>
	</USlideover>
</template>
