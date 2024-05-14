<script setup lang="ts">
// notifications
const toast = useToast();

// props
const props = defineProps<{
	volume: number;
}>();

// emits
const emit = defineEmits<{
	onInput: [input: number];
}>();

// internal
const input: Ref<string | undefined> = ref();
const _volume = ref(props.volume);

// submit
const submit = () => {
	// verify input
	const newVolume = Math.max(0, Math.min(Number(input.value) / 100, 1));

	// clear input
	input.value = "";

	// input failure
	if (newVolume == null) {
		toast.add({
			title: `Please enter a number between 0 and 100.`,
			icon: "i-heroicons-x-circle-20-solid",
			color: "red",
		});
		return;
	}

	// send input up
	emit("onInput", newVolume);
};
</script>

<template>
	<UButton
		color="gray"
		variant="ghost"
		class="h-full flex justify-start items-center gap-x-1 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-500 hover:dark:text-gray-400"
		@click.stop
	>
		<UIcon
			:name="
				_volume > 0
					? 'i-heroicons-speaker-wave-20-solid'
					: 'i-heroicons-speaker-x-mark-20-solid'
			"
			class="h-4 w-4 text-center"
		/>
		<UInput
			v-model="input"
			type="text"
			inputmode="numeric"
			:placeholder="String(Number((_volume * 100).toFixed(2)))"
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

		<span>%</span>
	</UButton>
</template>
