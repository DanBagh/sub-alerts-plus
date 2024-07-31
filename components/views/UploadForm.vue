<script setup lang="ts">
import type { NuxtError } from "#app";

// Notifications
const toast = useToast();

// Emits
const emit = defineEmits<{
	onMediaUpload: [];
}>();

// State
const disabled = ref(false);
const submitted = ref(false);

// File Storage
const { handleFileInput, files } = useFileStorage();

interface IMediaFile {
	content: any;
	name: string;
	lastModified: string;
	readonly size: number;
	readonly type: string;
	arrayBuffer: () => Promise<ArrayBuffer>;
	slice: (
		start?: number | undefined,
		end?: number | undefined,
		contentType?: string | undefined
	) => Blob;
	stream: () => ReadableStream<Uint8Array>;
	text: () => Promise<string>;
	originalName: string;
	uploaded: boolean | null | undefined;
}

// file input
const file = ref();
const clearFiles = () => {
	// set all input values to an empty string
	file.value = "";

	// clear files
	files.value = [];

	// change submitted and disabled state
	submitted.value = disabled.value = false;
};

// Media Data
let mediaData: Ref<IMediaFile[]> = ref([]);
watch(file, () => {
	// wait for files to populate
	setTimeout(() => {
		// save files
		mediaData.value = files.value as IMediaFile[];

		// update properties
		mediaData.value.forEach((media) => {
			// remove extension from name
			media.name =
				media.name.substring(0, media.name.lastIndexOf(".")) ||
				media.name;

			// add extra properties
			(media as any).originalName = media.name;
			(media as any).uploaded = undefined;
		});
	}, 200);
});

// submit
const submit = async () => {
	// failure state
	let failed = false;

	// disable inputs
	disabled.value = true;

	// no file(s) provided
	if (mediaData.value.length <= 0) {
		// notification
		toast.add({
			title: "Please select at least one file to upload.",
			icon: "i-heroicons-x-circle-20-solid",
			color: "red",
		});
	}

	// loop through files
	else {
		for (const media of mediaData.value) {
			// name not provided
			if (!media.name) {
				// notification
				toast.add({
					title: "Please provide a name for all alerts.",
					icon: "i-heroicons-x-circle-20-solid",
					color: "red",
				});

				// cancel
				break;
			}

			// beginning to load this media file
			media.uploaded = null;

			// attempt to upload this file
			await $fetch("/api/media", {
				method: "POST",
				body: {
					file: media,
				},
			})
				// successfully uploaded
				.then((response) => {
					if (
						response.statusCode >= 200 &&
						response.statusCode <= 299
					) {
						// toast.add({
						// 	title: `Uploaded "${media.name}" successfully.`,
						// 	icon: "i-heroicons-check-circle-20-solid",
						// });

						// set as uploaded
						media.uploaded = true;
					}
				})
				// failed to upload
				.catch((error: NuxtError) => {
					toast.add({
						title: error.statusMessage,
						icon: "i-heroicons-x-circle-20-solid",
						color: "red",
					});

					// failed
					failed = true;

					// set as not uploaded
					media.uploaded = false;
				});
		}

		// failed
		if (failed)
			toast.add({
				title: "Some alerts failed to upload.",
				icon: "i-heroicons-exclamation-circle-20-solid",
				color: "orange",
			});
		// success
		else
			toast.add({
				title: `All alerts uploaded successfully.`,
				icon: "i-heroicons-check-circle-20-solid",
			});
	}

	// submitted state
	submitted.value = true;

	// emit event
	emit("onMediaUpload");
};
</script>

<template>
	<!-- Add New Alert -->
	<div class="background flex flex-col gap-y-14 min-w-80 m-10">
		<!-- Title -->
		<h1 class="text-4xl font-bold">Add New Alert(s)</h1>

		<!-- Form -->
		<div class="w-full flex flex-col gap-y-5">
			<!-- File Input -->
			<InputGroup label="Upload">
				<UInput
					v-model="file"
					type="file"
					accept="video/mp4,video/x-m4v,video/*"
					multiple
					icon="i-heroicons-film"
					:disabled="disabled"
					@change="(e: any) => {
						if (e && e.length > 0) disabled = false
						else disabled = true
					}"
					@input="handleFileInput"
				/>
			</InputGroup>

			<!-- Media -->
			<InputGroup label="Alerts" v-if="mediaData.length > 0">
				<div
					v-for="(media, index) in mediaData"
					:key="index"
					:class="[
						'flex items-center gap-x-2 w-full pl-1 pr-2 py-1',
						disabled && !media.uploaded ? 'bg-gray-800' : '',
					]"
				>
					<!-- Status Icon -->
					<span
						class="w-5 h-5 text-black dark:text-white flex items-center justify-center ml-2"
					>
						<Icon
							v-if="media.uploaded"
							name="heroicons:check-circle-20-solid"
							class="w-full h-full text-green-400"
						/>
						<Icon
							v-else-if="media.uploaded === false"
							name="heroicons:x-circle-20-solid"
							class="w-full h-full text-red-400"
						/>
						<Icon
							v-else-if="media.uploaded === null"
							name="heroicons:arrow-path-20-solid"
							class="w-full h-full animate-spin"
						/>
						<Icon
							v-else
							name="heroicons:film"
							class="w-full h-full"
						/>
					</span>

					<!-- Name Input Field -->
					<UInput
						:key="index"
						v-model="media.name"
						autocomplete="off"
						:ui="{ icon: { trailing: { pointer: '' } } }"
						:disabled="disabled"
						class="w-full"
					>
						<template #trailing>
							<UButton
								v-show="media.name != media.originalName"
								color="gray"
								variant="link"
								icon="i-heroicons-x-mark-20-solid"
								:padded="false"
								@click="media.name = media.originalName"
							/>
						</template>
					</UInput>

					<!-- Remove Media -->
					<span
						class="w-2 h-2 text-black dark:text-white flex items-center justify-center ml-2"
					>
						<UButton
							icon="i-heroicons-minus-circle-20-solid"
							color="red"
							variant="link"
							class="h-full"
							@click="
								() => {
									// last entry
									if (mediaData.length <= 1) clearFiles();
									// remove entry
									else mediaData.splice(index, 1);
								}
							"
						/>
					</span>
				</div>
			</InputGroup>
		</div>

		<!-- Buttons -->
		<div class="flex justify-end items-center gap-x-3">
			<!-- Clear Button -->
			<UButton
				color="gray"
				@click="clearFiles"
				label="Clear"
				:disabled="files.length <= 0 || (disabled && !submitted)"
			/>

			<!-- Add Button -->
			<UButton
				v-if="!submitted"
				@click="submit"
				label="Add"
				:loading="disabled"
				:disabled="files.length <= 0"
			/>
		</div>
	</div>
</template>
