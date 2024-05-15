<script setup lang="ts">
// set title
useHead({
	title: "Manage Alerts",
});

// mouse position
import { useMouse, useWindowScroll } from "@vueuse/core";
const { x, y } = useMouse();
const { y: windowY } = useWindowScroll();

// notifications
const toast = useToast();

// references
const alertTableSearchInputRef = ref("");
const addAlertFormRef = ref();
const previewAlertSliderRef = ref();

// media data (fetched from api)
const mediaData: Ref<TMediaData[]> = ref([]);

// state
const alertTableSortOptions = ref({
	column: "name",
	direction: "asc",
});
const alertTableLoading = ref(true);
const alertTableSelectedRows: Ref<TMediaData[]> = ref([]);
const alertPreviewCount: Ref<number> = ref(0);
const alertPreviewData: Ref<TMediaData | undefined> = ref();
const clickMenuOpen: Ref<boolean> = ref(false);
const clickMenuPosition = ref({ getBoundingClientRect: () => ({}) });
const clickMenuCurrentData: Ref<TMediaData | undefined> = ref();

// click menu items
const clickMenuItems = (media: TMediaData) => [
	[
		{
			label: media.enabled ? "Disable" : "Enable",
			icon: media.enabled
				? "i-heroicons-x-circle-20-solid"
				: "i-heroicons-check-circle-20-solid",
			click: async () => {
				// loading
				alertTableLoading.value = true;

				// update file
				const response = await $fetch("/api/media/update", {
					method: "POST",
					query: {
						name: media.name,
					},
					body: {
						enabled: !media.enabled,
					},
				});

				// successfully updated
				if ("success" in response)
					// toggle enabled state in local media list state
					media.enabled = !media.enabled;
				// error notification
				else if ("error" in response)
					toast.add({
						title: response.error.message,
						icon: "i-heroicons-x-circle-20-solid",
						color: "red",
					});

				// done loading
				alertTableLoading.value = false;
			},
		},
		{
			label: "Delete",
			icon: "i-heroicons-trash-20-solid",
			click: async () => {
				// delete file
				const response = await $fetch("/api/media/delete", {
					method: "POST",
					body: {
						name: media.name,
					},
				});

				// file successfully deleted
				if ("success" in response)
					toast.add({
						title: response.success.message,
						icon: "i-heroicons-check-circle-20-solid",
					});
				// failed to delete
				else if ("error" in response)
					toast.add({
						title: response.error.message,
						icon: "i-heroicons-x-circle-20-solid",
						color: "red",
					});

				// refresh media data
				updateMediaData();
			},
			hoverColor: "red",
		},
	],
];

// fetch and update media list
const updateMediaData = async () => {
	// set as loading
	alertTableLoading.value = true;

	// get list of file names
	const response = await $fetch("/api/media", {
		method: "GET",
	});

	// fetched media list
	if ("data" in response) mediaData.value = response.data;
	// failed to get media list
	else if ("error" in response)
		toast.add({
			title: response.error.message,
			icon: "i-heroicons-x-circle-20-solid",
			color: "red",
		});

	// done loading
	alertTableLoading.value = false;
};

// update volume
const updateVolume = async (volume: number, media: TMediaData) => {
	// loading
	alertTableLoading.value = true;

	// update file
	const response = await $fetch("/api/media/update", {
		method: "POST",
		query: {
			name: media.name,
		},
		body: {
			volume,
		},
	});

	// done loading
	alertTableLoading.value = false;

	// successfully updated
	if ("success" in response)
		// refresh media data
		media.volume = volume;
	// error notification
	else if ("error" in response)
		toast.add({
			title: response.error.message,
			icon: "i-heroicons-x-circle-20-solid",
			color: "red",
		});
};

// filter visible table rows using search input
const alertTableSearchFilteredData = computed(() => {
	if (!alertTableSearchInputRef.value) {
		return mediaData.value;
	}

	return mediaData.value.filter((mediaData) => {
		return Object.values(mediaData).some((value) => {
			return String(value)
				.toLowerCase()
				.includes(alertTableSearchInputRef.value.toLowerCase());
		});
	});
});

// FIXME: temp disabled as click menu is currently using left click event on rows (right click doesn't pass proper data)
// click to select row
function clickSelectRow(row: TMediaData) {
	// const index = alertTableSelectedRows.value.findIndex(
	// 	(media: TMediaData) => media.id === row.id
	// );
	// if (index === -1) {
	// 	alertTableSelectedRows.value.push(row);
	// } else {
	// 	alertTableSelectedRows.value.splice(index, 1);
	// }
}

// show click menu
function clickMenuTrigger(row: TMediaData) {
	// not currently loading
	if (alertTableLoading.value) return;

	// get screen position of menu
	const top = unref(y) - unref(windowY);
	const left = unref(x);
	clickMenuPosition.value.getBoundingClientRect = () => ({
		width: 0,
		height: 0,
		top,
		left,
	});

	// update current media menu data
	clickMenuCurrentData.value = row;

	// show menu
	clickMenuOpen.value = true;
}

// on mount
onMounted(() => {
	// reset current alert
	alertPreviewCount.value = 0;

	// client only
	if (process.server) return;

	// get media data
	updateMediaData();
});
</script>

<template>
	<!-- Manage Existing Alerts -->
	<div class="background w-full h-full flex flex-col">
		<!-- Header -->
		<div
			class="w-full flex justify-between px-3 py-3.5 border-b border-gray-200 dark:border-gray-700"
		>
			<!-- Search Input -->
			<UInput
				v-model="alertTableSearchInputRef"
				autocomplete="off"
				placeholder="Search Alerts..."
				:ui="{ icon: { trailing: { pointer: '' } } }"
			>
				<template #trailing>
					<!-- Clear Button -->
					<UButton
						v-show="alertTableSearchInputRef !== ''"
						color="gray"
						variant="link"
						icon="i-heroicons-x-mark-20-solid"
						:padded="false"
						@click="alertTableSearchInputRef = ''"
					/>
				</template>
			</UInput>

			<!-- Buttons -->
			<div class="flex gap-x-2 justify-end items-center">
				<!-- Refresh -->
				<UButton
					v-if="!alertTableLoading"
					icon="i-heroicons-arrow-path-20-solid"
					color="gray"
					variant="ghost"
					@click="updateMediaData"
				/>

				<!-- Add New Alert -->
				<UButton
					v-if="!alertTableLoading"
					icon="i-heroicons-plus-circle-20-solid"
					size="xl"
					variant="link"
					square
					:padded="false"
					@click="addAlertFormRef.visible = true"
				/>
			</div>
		</div>

		<!-- Alert Table -->
		<div class="w-full h-full overflow-scroll px-4">
			<UTable
				v-model="alertTableSelectedRows"
				:loading="alertTableLoading"
				:sort="alertTableSortOptions"
				:columns="[
					{
						key: 'thumbnail',
					},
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
						key: 'volume',
						label: 'Volume',
						sortable: true,
					},
					{
						key: 'enabled',
						label: 'Enabled',
						sortable: true,
					},
					{
						key: 'actions',
					},
				]"
				:rows="alertTableSearchFilteredData"
				@select="clickMenuTrigger"
				class="w-full h-full"
			>
				<!-- Select -->
				<template #name-data="{ row }">
					<!-- apply color to name if it is currently selected -->
					<span
						:class="[
								alertTableSelectedRows.find((media: TMediaData) => media.name === row.name) &&
									'text-primary-500 dark:text-primary-400',
							]"
					>
						{{ row.name }}
					</span>
				</template>

				<!-- Thumbnail -->
				<template #thumbnail-data="{ row }">
					<video class="w-12 max-h-12" :key="row.name">
						<source
							:src="`media/${row.name}.mp4`"
							type="video/mp4"
						/>
					</video>
				</template>

				<!-- Size -->
				<template #size-data="{ row }">
					{{ formatBytes(row.size) }}
				</template>

				<!-- Volume -->
				<template #volume-data="{ row }">
					<VolumeInput
						:volume="row.volume"
						:key="row.volume"
						@onInput="
							(input) => {
								updateVolume(input, row);
							}
						"
					/>
				</template>

				<!-- Enabled -->
				<template #enabled-data="{ row }">
					<UIcon
						v-if="row.enabled"
						name="i-heroicons-check-circle-20-solid"
						class="text-2xl text-emerald-500"
					/>

					<UIcon
						v-else
						name="i-heroicons-x-circle-20-solid"
						class="text-2xl text-red-500"
					/>
				</template>

				<!-- Actions -->
				<template #actions-data="{ row }">
					<!-- Preview -->
					<UButton
						color="gray"
						variant="ghost"
						icon="i-heroicons-eye-20-solid"
						@click="
							() => {
								// store alert data
								alertPreviewData = row;

								// open alert slider
								previewAlertSliderRef.visible = true;

								// update alert
								alertPreviewCount++;
							}
						"
						@click.stop
					/>
				</template>
			</UTable>

			<!-- Click Menu -->
			<UContextMenu
				v-model="clickMenuOpen"
				:virtual-element="clickMenuPosition"
				:key="clickMenuCurrentData"
			>
				<SimpleDropdown
					:items="(clickMenuItems(clickMenuCurrentData as TMediaData))"
					@onItemClicked="clickMenuOpen = false"
				/>
			</UContextMenu>
		</div>
	</div>

	<!-- Add New Alert Form -->
	<CancelableSlideover ref="addAlertFormRef">
		<UploadForm @onMediaUpload="updateMediaData" />
	</CancelableSlideover>

	<!-- Preview Alerts -->
	<CancelableSlideover
		ref="previewAlertSliderRef"
		:overlay="false"
		:transition="false"
	>
		<Alert
			v-if="alertPreviewCount > 0"
			:alert="alertPreviewData?.name"
			:volume="alertPreviewData?.volume"
			:key="alertPreviewCount"
			@onAlertEnd="previewAlertSliderRef.visible = false"
		/>
	</CancelableSlideover>
</template>
