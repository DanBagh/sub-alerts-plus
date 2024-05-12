<script setup lang="ts">
// Notifications
const toast = useToast();

// File Storage
const { handleFileInput, files } = useFileStorage();

// Emits
const emit = defineEmits<{
	onMediaUpload: [];
}>();

// State
const disabled = ref(false);

// Input References
const fileInput = ref();
const name = ref("");
const file = ref();

// Suggest File Name
const suggestion = ref("");

watch(file, () => {
	// update suggestion
	suggestion.value = file.value
		.substring(0, file.value.lastIndexOf("."))
		.split(/(\\|\/)/g)
		.pop();
});

// Button Functions
const clearInputs = () => {
	// set all input values to an empty string
	name.value = file.value = "";
};
const getFile = () => {};
const submit = async () => {
	// disable inputs
	disabled.value = true;

	// get inputs
	const meta = {
		// if name was set, then use that-- otherwise use suggestion
		name: name.value
			? name.value
			: suggestion.value
			? suggestion.value
			: null,
		file: files.value,
	};

	// clear inputs
	clearInputs();

	// require file
	if (!meta.file) {
		// notification
		toast.add({
			title: "Please select a file to upload.",
			icon: "i-heroicons-x-circle-16-solid",
			color: "red",
		});

		// re-enable inputs
		disabled.value = false;

		// cancel
		return;
	}

	// require name (or suggestion)
	if (!meta.name) {
		// notification
		toast.add({
			title: "Name must not be empty.",
			icon: "i-heroicons-x-circle-16-solid",
			color: "red",
		});

		// re-enable inputs
		disabled.value = false;

		// cancel
		return;
	}

	// determine if name already exists
	else {
	}

	// upload
	const fileName = await $fetch("/api/media-list", {
		method: "POST",
		body: {
			files: meta.file,
			name: meta.name,
		},
	});

	// init notification message
	let notification: {
		title: string;
		icon: string;
		color?: string;
	} = {
		title: `Failed to upload "${meta.name}".`,
		icon: "i-heroicons-x-circle-16-solid",
		color: "red",
	};

	// file successfully uploaded
	if (!fileName) return;
	notification = {
		title: `Uploaded "${fileName}" successfully.`,
		icon: "i-heroicons-check-circle-16-solid",
	};

	// send notification
	toast.add(notification as Partial<Notification>);

	// re-enable inputs
	disabled.value = false;

	// emit event
	emit("onMediaUpload");
};
</script>

<template>
	<!-- Add New Alert -->
	<div class="flex flex-col gap-y-14 min-w-80 m-10">
		<!-- Title -->
		<h1 class="text-4xl font-bold">New Alert</h1>

		<!-- Form -->
		<div class="w-full flex flex-col gap-y-5">
			<!-- Name -->
			<InputGroup label="Name">
				<UInput
					v-model="name"
					autocomplete="off"
					:ui="{ icon: { trailing: { pointer: '' } } }"
					:disabled="disabled"
					:placeholder="suggestion"
					v-on:keyup.enter="submit"
				>
					<template #trailing>
						<UButton
							v-show="name !== ''"
							color="gray"
							variant="link"
							icon="i-heroicons-x-mark-20-solid"
							:padded="false"
							@click="name = ''"
						/>
					</template>
				</UInput>
			</InputGroup>

			<!-- Upload Video -->
			<InputGroup label="Upload Video">
				<UInput
					ref="fileInput"
					v-model="file"
					type="file"
					accept="video/mp4,video/x-m4v,video/*"
					icon="i-heroicons-film"
					:disabled="disabled"
					@change="getFile"
					@input="handleFileInput"
				/>
			</InputGroup>
		</div>

		<!-- Buttons -->
		<div class="flex justify-end items-center gap-x-3">
			<!-- Clear Button -->
			<UButton
				color="gray"
				@click="clearInputs"
				label="Clear"
				:disabled="disabled"
			/>

			<!-- Add Button -->
			<UButton @click="submit" label="Add" :loading="disabled" />
		</div>

		<!-- <p>{{ approveUpload }}</p> -->

		<!-- Uploaded -->
		<!-- <div class="grid m-4 gap-4">
				<video
					v-for="link in fileLinks"
					:key="link"
					:autoplay="true"
					:controls="false"
					:loop="false"
					:playsinline="true"
				>
					<source :src="`/media/${link}`" type="video/mp4" />
				</video>
			</div> -->
	</div>
</template>
