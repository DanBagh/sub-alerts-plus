<script setup lang="ts">
// set title
useHead({
	title: "Manage Alerts",
});

// Notifications
const toast = useToast();

// Media Data Type
type TMediaData = {
	id: number;
	name: string;
	extension: string;
	size: number;
	archived: boolean;
};

// References
const search = ref("");

// Media Data
const mediaData: Ref<TMediaData[]> = ref([]);

// State
const loading = ref(true);
const selected: Ref<TMediaData[]> = ref([]);
const sort = ref({
	column: "name",
	direction: "asc",
});
const currentAlert: Ref<number> = ref(0);
const currentAlertName: Ref<string> = ref("");
const addAlertFormOpen = ref(false);

// Media Actions
const mediaActions = (media: TMediaData) => [
	[
		{
			label: "Edit",
			icon: "i-heroicons-pencil-square-20-solid",
			click: () => console.log("Edit", media.id),
		},
		{
			label: media.archived ? "Unarchive" : "Archive",
			icon: media.archived
				? "i-heroicons-arrow-uturn-up-20-solid"
				: "i-heroicons-archive-box-20-solid",
			click: () => {
				// toggle archived state
				media.archived = !media.archived;
			},
		},
		{
			label: "Delete",
			icon: "i-heroicons-trash-20-solid",
			click: async () => {
				// init notification message
				let notification: {
					title: string;
					icon: string;
					color?: string;
				} = {
					title: `Failed to delete "${media.name}".`,
					icon: "i-heroicons-x-circle-20-solid",
					color: "red",
				};

				// delete file
				let success = await $fetch("/api/media/delete", {
					method: "POST",
					body: {
						name: media.name + media.extension,
					},
				});

				// file successfully deleted
				if (success)
					notification = {
						title: `Deleted "${media.name}" successfully.`,
						icon: "i-heroicons-check-circle-20-solid",
					};

				// send notification
				toast.add(notification as Partial<Notification>);

				// refresh media data
				updateMediaData();
			},
		},
	],
];

// Get Media List
const updateMediaData = async () => {
	// set as loading
	loading.value = true;

	// get list of file names
	const data = await $fetch("/api/media", {
		method: "GET",
	});

	// no files found
	if (!data) return;

	// create row for each file
	mediaData.value = data.map((media, index) => {
		// format data
		return {
			id: index + 1,
			archived: false,
			name: media.name,
			extension: media.extension,
			size: media.size,
		};
	});

	// done loading
	loading.value = false;
};

// Apply search to visible data
const filteredMedia = computed(() => {
	if (!search.value) {
		return mediaData.value;
	}

	return mediaData.value.filter((mediaData) => {
		return Object.values(mediaData).some((value) => {
			return String(value)
				.toLowerCase()
				.includes(search.value.toLowerCase());
		});
	});
});

// Select row
function select(row: TMediaData) {
	// FIXME: Disabled due to overlapping clicks on row and action button
	// const index = selected.value.findIndex(
	// 	(media: TMediaData) => media.id === row.id
	// );
	// if (index === -1) {
	// 	selected.value.push(row);
	// } else {
	// 	selected.value.splice(index, 1);
	// }
}

// on mount
onMounted(() => {
	// reset current alert
	currentAlert.value = 0;

	// client only
	if (process.server) return;

	// get media data
	updateMediaData();
});
</script>

<template>
	<!-- Outer Container -->
	<div class="background w-full h-full flex justify-center items-center">
		<!-- Manage Existing Alerts -->
		<div class="w-full h-full flex flex-col gap-y-4">
			<!-- Header -->
			<div
				class="flex justify-between px-3 py-3.5 border-b border-gray-200 dark:border-gray-700"
			>
				<!-- Search -->
				<UInput
					v-model="search"
					autocomplete="off"
					placeholder="Search Alerts..."
					:ui="{ icon: { trailing: { pointer: '' } } }"
				>
					<template #trailing>
						<UButton
							v-show="search !== ''"
							color="gray"
							variant="link"
							icon="i-heroicons-x-mark-20-solid"
							:padded="false"
							@click="search = ''"
						/>
					</template>
				</UInput>

				<!-- Buttons -->
				<div class="flex gap-x-2 justify-end items-center">
					<!-- Refresh -->
					<UButton
						v-if="!loading"
						icon="i-heroicons-arrow-path-20-solid"
						color="gray"
						variant="ghost"
						@click="updateMediaData"
					/>

					<!-- Add New Alert -->
					<UButton
						v-if="!loading"
						icon="i-heroicons-plus-circle-20-solid"
						size="xl"
						variant="link"
						square
						:padded="false"
						@click="addAlertFormOpen = true"
					/>
				</div>
			</div>

			<!-- Alert Data -->
			<div class="h-full mx-5 overflow-y-scroll">
				<UTable
					v-model="selected"
					:loading="loading"
					:sort="sort"
					:columns="[
						// TODO: Implement thumbnails for each row
						// {
						// 	key: 'preview',
						// },
						{
							key: 'name',
							label: 'Name',
							sortable: true,
						},
						{
							key: 'extension',
							label: 'Type',
							sortable: true,
						},
						{
							key: 'size',
							label: 'Size',
							sortable: true,
						},
						{
							key: 'archived',
							label: 'Enabled',
							sortable: true,
						},
						{
							key: 'actions',
						},
					]"
					:rows="filteredMedia"
					@select="select"
				>
					<!-- Select -->
					<template #name-data="{ row }">
						<span
							:class="[
								selected.find((media: TMediaData) => media.name === row.name) &&
									'text-primary-500 dark:text-primary-400',
							]"
							>{{ row.name }}</span
						>
					</template>

					<!-- Size -->
					<template #size-data="{ row }">
						{{ formatBytes(row.size) }}
					</template>

					<!-- Enabled -->
					<template #archived-data="{ row }">
						<UIcon
							v-if="!row.archived"
							name="i-heroicons-check-circle-20-solid"
							class="text-2xl text-emerald-500"
						/>

						<UIcon
							v-else
							name="i-heroicons-archive-box-20-solid"
							class="text-2xl text-red-500"
						/>
					</template>

					<!-- Actions -->
					<template #actions-data="{ row }">
						<UDropdown :items="mediaActions(row)">
							<UButton
								color="gray"
								variant="ghost"
								icon="i-heroicons-ellipsis-horizontal-20-solid"
							/>
						</UDropdown>

						<!-- Preview -->
						<UButton
							color="gray"
							variant="ghost"
							icon="i-heroicons-eye-20-solid"
							@click="
								() => {
									// set alert info
									currentAlertName = row.name;

									// update alert
									currentAlert++;
								}
							"
						/>
					</template>
				</UTable>
			</div>
		</div>

		<!-- Add New Alert -->
		<USlideover v-model="addAlertFormOpen">
			<!-- Outer Container -->
			<div class="p-4 flex-1">
				<!-- Header -->
				<div class="w-full flex justify-end items-center">
					<UButton
						color="gray"
						variant="ghost"
						icon="i-heroicons-x-mark-20-solid"
						@click="addAlertFormOpen = false"
					/>
				</div>

				<!-- Form -->
				<UploadForm @onMediaUpload="updateMediaData" />
			</div>
		</USlideover>

		<!-- Preview Alerts -->
		<Alert
			v-if="currentAlert > 0"
			:alert="currentAlertName"
			:key="currentAlert"
		/>
	</div>
</template>
