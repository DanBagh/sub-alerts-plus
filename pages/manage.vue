<script setup lang="ts">
import type { NuxtError } from "#app";

// set title
useHead({
	title: "Manage Alerts",
});

// get runtime variables
const {
	public: { mediaCdnUrl, awsS3MediaPath },
} = useRuntimeConfig();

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
const mediaData: Ref<TMediaMeta[]> = ref([]);
const totalMediaWeight = computed(() => {
	return mediaData.value.reduce(
		(previous, current) =>
			previous + (current.enabled ? current.weight : 0),
		0
	);
});

// state
const alertTableSortOptions: Ref<{
	column: string;
	direction: "asc" | "desc";
}> = ref({
	column: "name",
	direction: "asc",
});
const alertTableLoading = ref(true);
const alertTableSelectedRows: Ref<TMediaMeta[]> = ref([]);
const alertPreviewCount: Ref<number> = ref(0);
const alertPreviewData: Ref<TMediaMeta | undefined> = ref();
const clickMenuOpen: Ref<boolean> = ref(false);
const clickMenuPosition = ref({ getBoundingClientRect: () => ({}) });
const clickMenuCurrentData: Ref<TMediaMeta | undefined> = ref();
const dialogueMenuOpen: Ref<boolean> = ref(false);
const selectionMenuOpen: Ref<boolean> = ref(false);

// close all menus
function closeAllMenus() {
	clickMenuOpen.value =
		dialogueMenuOpen.value =
		selectionMenuOpen.value =
			false;
}

// click menu items
const clickMenuItems = (media: TMediaMeta) => [
	[
		{
			label: media.enabled ? "Disable" : "Enable",
			icon: media.enabled
				? "i-heroicons-x-circle-20-solid"
				: "i-heroicons-check-circle-20-solid",
			click: async () => {
				// update enabled state
				updateMediaData({ enabled: !media.enabled }, media);
			},
		},
		{
			label: "Delete",
			icon: "i-heroicons-trash-20-solid",
			click: async () => {
				// deny if currently enabled
				if (media.enabled) {
					toast.add({
						title: "Cannot delete enabled alerts.",
						icon: "i-heroicons-x-circle-20-solid",
						color: "red",
					});
					return;
				}

				// are you sure? dialogue box
				dialogueMenuOpen.value = true;
			},
			style: "hover:bg-red-400 hover:dark:bg-red-800",
		},
	],
];
const selectedRowsMenuItems = (): {
	label: string;
	icon: string;
	click: () => Promise<void>;
	style?: string;
}[][] => {
	// init options
	let options: {
		label: string;
		icon: string;
		click: () => Promise<void>;
		style?: string;
	}[][] = [[]];

	// enable selected
	if (
		alertTableSelectedRows.value.find(
			(media: TMediaMeta) => (media.enabled = false)
		)
	)
		options[0].push({
			label: "Enable Selected",
			icon: "i-heroicons-check-circle-20-solid",
			click: async () => {
				// enable
				// updateMediaData({ enabled: true }, media);
			},
		});

	// delete selected
	options[0].push({
		label: "Delete Selected",
		icon: "i-heroicons-trash-20-solid",
		click: async () => {
			// // deny if currently enabled
			// if (media.enabled) {
			// 	toast.add({
			// 		title: "Cannot delete enabled alerts.",
			// 		icon: "i-heroicons-x-circle-20-solid",
			// 		color: "red",
			// 	});
			// 	return;
			// }

			// are you sure? dialogue box
			updateMenuPosition();
			dialogueMenuOpen.value = true;
		},
		style: "hover:bg-red-400 hover:dark:bg-red-800",
	});

	return options;

	// [
	// 	[
	// 		{
	// 			label: "Enable Selected",
	// 			icon: "i-heroicons-check-circle-20-solid",
	// 			click: async () => {
	// 				// enable
	// 				// updateMediaData({ enabled: true }, media);
	// 			},
	// 		},
	// 		{
	// 			label: "Disable Selected",
	// 			icon: "i-heroicons-x-circle-20-solid",
	// 			click: async () => {
	// 				// disable
	// 				// updateMediaData({ enabled: false }, media);
	// 			},
	// 		},
	// 		{
	// 			label: "Delete Selected",
	// 			icon: "i-heroicons-trash-20-solid",
	// 			click: async () => {
	// 				// // deny if currently enabled
	// 				// if (media.enabled) {
	// 				// 	toast.add({
	// 				// 		title: "Cannot delete enabled alerts.",
	// 				// 		icon: "i-heroicons-x-circle-20-solid",
	// 				// 		color: "red",
	// 				// 	});
	// 				// 	return;
	// 				// }

	// 				// are you sure? dialogue box
	// 				updateMenuPosition();
	// 				dialogueMenuOpen.value = true;
	// 			},
	// 			style: "hover:bg-red-400 hover:dark:bg-red-800",
	// 		},
	// 	],
	// ];
};

const deleteMedia = async (media: TMediaMeta) => {
	// delete file
	await $fetch("/api/media", {
		method: "DELETE",
		query: {
			name: media.name,
		},
	})
		// file successfully deleted
		.then((response) => {
			if (response.statusCode >= 200 && response.statusCode <= 299)
				toast.add({
					title: response.statusMessage,
					icon: "i-heroicons-check-circle-20-solid",
				});
		})

		// file failed to delete
		.catch((error: NuxtError) => {
			toast.add({
				title: error.statusMessage,
				icon: "i-heroicons-x-circle-20-solid",
				color: "red",
			});
		});
};

// fetch and update media list
const refreshMediaData = async () => {
	// set as loading
	alertTableLoading.value = true;

	// get list of file names
	await $fetch("/api/media", {
		method: "GET",
	})
		// fetched media list
		.then((response) => {
			if (response.statusCode >= 200 && response.statusCode <= 299)
				mediaData.value = response.data;
		})

		// failed to get media list
		.catch((error: NuxtError) => {
			toast.add({
				title: error.statusMessage,
				icon: "i-heroicons-x-circle-20-solid",
				color: "red",
			});
		});

	// done loading
	alertTableLoading.value = false;
};

// update specific media data
const updateMediaData = async (newData: any, row: TMediaMeta) => {
	// loading
	alertTableLoading.value = true;

	// update media
	await $fetch("/api/media", {
		method: "PATCH",
		query: {
			name: row.name,
		},
		body: newData,
	})
		// successfully updated media
		.then((response) => {
			if (response.statusCode >= 200 && response.statusCode <= 299) {
				// get media reference
				const mediaRef = mediaData.value.find(
					(media) => media.name == row.name
				);

				// sync local media data
				if (mediaRef)
					for (const property in newData) {
						mediaRef[property as keyof TMediaMeta] = newData[
							property
						] as never;
					}
			}
		})

		// failed to update media
		.catch((error: NuxtError) => {
			toast.add({
				title: error.statusMessage,
				icon: "i-heroicons-x-circle-20-solid",
				color: "red",
			});
		});

	// done loading
	alertTableLoading.value = false;
};

// filter visible table rows using search input
const alertTableSearchFiltered = computed(() => {
	// get media data
	let _mediaData = mediaData.value;

	// search filter
	if (alertTableSearchInputRef.value)
		_mediaData = _mediaData.filter((row) => {
			return Object.values(row).some((value) => {
				return String(value)
					.toLowerCase()
					.includes(alertTableSearchInputRef.value.toLowerCase());
			});
		});

	// add style
	_mediaData = _mediaData.map((row: TMediaMeta) => {
		// disabled row style
		if (!row.enabled) {
			return {
				...row,
				...{
					class: "bg-gray-200/35 dark:bg-gray-950/35",
				},
			};
		} else return row;
	});

	return _mediaData;
});

// click to select row
function selectRow(row: TMediaMeta) {
	// find clicked row's index in list of selected rows
	const index = alertTableSelectedRows.value.findIndex(
		(media: TMediaMeta) => media.name === row.name
	);

	// not found, add it
	if (index === -1) {
		alertTableSelectedRows.value.push(row);
	}

	// found, remove it
	else {
		alertTableSelectedRows.value.splice(index, 1);
	}
}

// update context menu position
function updateMenuPosition() {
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
}

// right click to open menu
function openClickMenu(row: TMediaMeta) {
	// close all other menus
	closeAllMenus();

	// update click menu position
	updateMenuPosition();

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
	if (import.meta.server) return;

	// get media data
	refreshMediaData();
});
</script>

<template>
	<!-- Manage Existing Alerts -->
	<div class="background w-full h-full flex flex-col">
		<!-- Header -->
		<div
			class="w-full flex justify-between px-3 py-3.5 border-b border-gray-200 dark:border-gray-700"
		>
			<div class="flex gap-x-2">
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

				<!-- Selected Rows Menu -->
				<UPopover
					v-if="alertTableSelectedRows.length > 0"
					v-model:open="selectionMenuOpen"
				>
					<UButton
						color="white"
						:label="`${alertTableSelectedRows.length} Alert${
							alertTableSelectedRows.length > 1 ? 's' : ''
						} Selected`"
						trailing-icon="i-heroicons-chevron-down-20-solid"
					/>

					<template #panel>
						<SimpleMenu
							:items="selectedRowsMenuItems()"
							@on-item-clicked="selectionMenuOpen = false"
						/>
					</template>
				</UPopover>
			</div>

			<!-- Buttons -->
			<div class="flex gap-x-2 justify-end items-center">
				<!-- Preview -->
				<UButton
					color="gray"
					variant="ghost"
					icon="i-heroicons-eye-20-solid"
					@click="
						() => {
							// get random alert, based on weight
							alertPreviewData =
								getRandomWeightedObject(mediaData);

							// open alert slider
							previewAlertSliderRef.visible = true;

							// update alert
							alertPreviewCount++;
						}
					"
					@click.stop
				/>

				<!-- Refresh -->
				<UButton
					v-if="!alertTableLoading"
					icon="i-heroicons-arrow-path-20-solid"
					color="gray"
					variant="ghost"
					@click="refreshMediaData"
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
						key: 'weight',
						label: 'Weight',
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
				:rows="alertTableSearchFiltered"
				@select="selectRow"
				@contextmenu.prevent="openClickMenu"
				:onscroll="closeAllMenus"
				class="w-full h-full"
			>
				<!-- Select -->
				<template #name-data="{ row }">
					<!-- apply color to name if it is currently selected -->
					<span
						:class="[
								alertTableSelectedRows.find((media: TMediaMeta) => media.name === row.name) &&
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
							:src="`${mediaCdnUrl}/${awsS3MediaPath}${row.name}.${row.extension}`"
							:type="`video/${row.extension}`"
						/>
					</video>
				</template>

				<!-- Size -->
				<template #size-data="{ row }">
					{{ formatBytes(row.size) }}
				</template>

				<!-- Volume -->
				<template #volume-data="{ row }">
					<SimpleInput
						:value="String(Number((row.volume * 100).toFixed(2)))"
						:key="row.volume"
						@onInput="
							(input) => {
								// format volume (clamp between 0 and 1)
								const volume = Math.max(
									0,
									Math.min(Number(input) / 100, 1)
								);

								// input failure
								if (isNaN(volume)) {
									toast.add({
										title: `Please enter a number between 0 and 100.`,
										icon: 'i-heroicons-x-circle-20-solid',
										color: 'red',
									});
									return;
								}

								// update volume
								updateMediaData({ volume }, row);
							}
						"
					>
						<!-- Volume Icon -->
						<template #leading>
							<UIcon
								:name="
									row.volume > 0
										? 'i-heroicons-speaker-wave-20-solid'
										: 'i-heroicons-speaker-x-mark-20-solid'
								"
								class="h-4 w-4 text-center"
							/>
						</template>

						<!-- Percent Sign -->
						<template #trailing>
							<span>%</span>
						</template>
					</SimpleInput>
				</template>

				<!-- Weight -->
				<template #weight-data="{ row }">
					<SimpleInput
						:value="String(row.weight)"
						:key="row.weight"
						@onInput="
							(input) => {
								// update weight
								updateMediaData(
									{
										weight: Math.max(
											Math.trunc(Number(input)),
											0
										),
									},
									row
								);
							}
						"
					>
						<template #trailing>
							<span
								v-if="
									row.enabled &&
									Number(row.weight / totalMediaWeight) > 0
								"
								class="ml-1 text-xs text-gray-700 dark:text-gray-600"
							>
								{{
									(
										Number(row.weight / totalMediaWeight) *
										100
									).toFixed(2)
								}}%
							</span>
						</template>
					</SimpleInput>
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
				:key="clickMenuCurrentData?.name"
			>
				<SimpleMenu
					:items="clickMenuItems(clickMenuCurrentData as TMediaMeta)"
					@onItemClicked="clickMenuOpen = false"
				/>
			</UContextMenu>

			<!-- Delete Alert Dialog Menu -->
			<UContextMenu
				v-model="dialogueMenuOpen"
				:virtual-element="clickMenuPosition"
				:key="clickMenuCurrentData?.name"
			>
				<div class="w-full h-full flex m-3 max-w-80">
					<!-- Icon -->
					<div
						class="flex-[0.3] flex items-start justify-center px-2"
					>
						<UIcon
							name="i-heroicons-exclamation-circle"
							class="text-red-400 text-5xl mr-2"
						/>
					</div>

					<!-- Content -->
					<div class="flex-grow flex flex-col gap-y-1">
						<!-- Title -->
						<p class="text-white">Are you sure?</p>
						<!-- Description -->
						<p class="text-gray-400 text-xs">
							Deleting alerts should only be done when they were
							never intended to be used. If this alert has ever
							been enabled for a while,
							<strong>do not</strong> delete it.
						</p>

						<!-- Options -->
						<div class="w-full flex gap-x-2 mt-3">
							<!-- Cancel Button -->
							<UButton
								label="Cancel"
								size="xs"
								color="gray"
								@click="dialogueMenuOpen = false"
							/>

							<!-- Delete Button -->
							<UButton
								label="Delete"
								size="xs"
								variant="outline"
								color="red"
								@click="
									() => {
										// delete
										if (clickMenuCurrentData) {
											// delete media
											deleteMedia(clickMenuCurrentData);

											// refresh media data
											refreshMediaData();
										}

										// close
										dialogueMenuOpen = false;
									}
								"
							/>
						</div>
					</div>

					<!-- Exit -->
					<div class="flex-[0.1]">
						<!-- Exit Button -->
						<UButton
							color="gray"
							variant="ghost"
							icon="i-heroicons-x-mark-20-solid"
							@click="dialogueMenuOpen = false"
							class=""
						/>
					</div>
				</div>
			</UContextMenu>
		</div>
	</div>

	<!-- Add New Alert Form -->
	<CancelableSlideover ref="addAlertFormRef">
		<UploadForm @onMediaUpload="refreshMediaData" />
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
			:extension="alertPreviewData?.extension"
			:volume="alertPreviewData?.volume"
			:key="alertPreviewCount"
			@onAlertEnd="previewAlertSliderRef.visible = false"
		/>
	</CancelableSlideover>
</template>
