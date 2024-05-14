<script setup lang="ts">
// props
const props = defineProps<{
	items: {
		label: string;
		icon: string;
		click: () => Promise<void>;
		hoverColor?: string;
	}[][];
}>();

// emits
const emit = defineEmits(["onItemClicked"]);
</script>

<template>
	<div class="w-full text-gray-500 dark:text-gray-400">
		<!-- Lists -->
		<ul
			v-for="list in props.items"
			class="w-full flex flex-col justify-start items-start"
		>
			<!-- Items -->
			<li
				v-for="item in list"
				:class="[
					'w-full py-2 bg-opacity-10',
					item.hoverColor
						? 'hover:bg-' +
						  item.hoverColor +
						  '-400 hover:dark:bg-' +
						  item.hoverColor +
						  '-800'
						: 'hover:bg-gray-400 hover:dark:bg-gray-800',
				]"
			>
				<button
					class="w-full flex justify-start items-center gap-x-2 pl-2 pr-6"
					@click="
						() => {
							// click event
							emit('onItemClicked');

							// execute item click callback
							item.click();
						}
					"
				>
					<UIcon :name="item.icon" />
					<span>{{ item.label }}</span>
				</button>
			</li>
		</ul>
	</div>
</template>
