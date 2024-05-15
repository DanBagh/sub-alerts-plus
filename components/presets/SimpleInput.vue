<script setup lang="ts">
// props
const props = defineProps<{
	value: string;
}>();

// emits
const emit = defineEmits<{
	onInput: [input: string | undefined];
}>();

// input value reference
const input: Ref<string | undefined> = ref();

// submit
const submit = () => {
	// send input up
	emit("onInput", input.value);

	// clear input
	input.value = "";
};
</script>

<template>
	<UButton
		color="gray"
		variant="ghost"
		class="h-full flex justify-start items-center gap-x-1 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-500 hover:dark:text-gray-400"
		@click.stop
	>
		<slot name="leading" />

		<UInput
			v-model="input"
			type="text"
			inputmode="numeric"
			:placeholder="props.value"
			variant="none"
			:padded="false"
			class="w-10 focus:text-white"
			:ui="{
				placeholder:
					'text-end placeholder-gray-500 dark:placeholder-gray-400',
				variant: {
					none: 'text-gray-900 dark:text-white',
				},
				form: 'input',
			}"
			@keyup.enter="submit"
			@blur="input = ''"
		/>

		<slot name="trailing" />
	</UButton>
</template>
