<script setup lang="ts">
// anime.js library
const { $anime } = useNuxtApp();

// props
const props = withDefaults(
	defineProps<{
		display_name?: string;
		sub_type?: "sub" | "prime_sub";
		rarity?: "rare" | "super_rare" | "ultra_rare" | null;
		alert?: string;
	}>(),
	{
		display_name: "JustinFan",
		sub_type: "sub",
		rarity: "ultra_rare",
	}
);

// options
const right: Ref<boolean> = ref(true);
const size: Ref<number> = ref(400);
const duration: Ref<number> = ref(1000);

// internal
const show: Ref<boolean> = ref(false);

// config
const subData = {
	sub: {
		label: "subbed.",
	},
	prime_sub: {
		label: "prime subbed.",
	},
};
const rarityData = {
	rare: {
		color: "emerald-400",
		label: "RARE",
	},
	super_rare: {
		color: "yellow-400",
		label: "SUPER RARE",
	},
	ultra_rare: {
		color: "rose-500",
		label: "ULTRA RARE",
	},
};

// slide in
const slideIn = () => {
	// begin outside
	$anime({
		targets: ".slider",
		translateX: right.value ? size.value : -size.value,
		duration: 0,
		easing: "easeInOutExpo",
		complete: () => {
			show.value = true;
		},
	});

	// slide in
	$anime({
		targets: ".slider",
		translateX: 0,
		duration: duration.value,
		easing: "easeInOutExpo",
	});
};

// slide out
const slideOut = () => {
	$anime({
		targets: ".slider",
		translateX: right.value ? size.value : -size.value,
		duration: duration.value,
		easing: "easeInOutExpo",
		complete: () => {
			show.value = false;
		},
	});
};

// slide in on page mount
onMounted(slideIn);
</script>

<template>
	<!-- Outer Container -->
	<div
		:class="[
			'w-[' + size + 'px]',
			'slider absolute flex flex-col justify-center items-center gap-y-2 z-0',
			right ? 'right-0' : 'left-0',
			show ? '' : 'hidden',
		]"
	>
		<!-- Inner Container -->
		<div class="relative w-full">
			<!-- Video Overlay (Shine Effect) -->
			<div
				v-if="props.rarity"
				:class="[
					'absolute left-0 top-0 z-10 w-full h-full shine opacity-20',
					rarity ? 'bg-' + rarityData[props.rarity].color : '',
				]"
			/>

			<!-- Video -->
			<video
				:autoplay="true"
				:controls="false"
				:loop="false"
				:playsinline="true"
				@ended="slideOut"
			>
				<source :src="`media/${props.alert}.mp4`" type="video/mp4" />
			</video>
		</div>

		<!-- Description -->
		<div class="flex flex-col justify-center items-center gap-y-3">
			<!-- Rarity -->
			<div v-if="props.rarity">
				<span
					:class="[
						'text-xl font-bold shine',
						props.rarity
							? 'text-' + rarityData[props.rarity].color
							: '',
					]"
				>
					{{ rarityData[props.rarity].label }}
				</span>
			</div>

			<!-- Twitch User -->
			<div>
				<!-- Twitch User Name -->
				<span class="text-4xl">{{ props.display_name }}</span
				>&nbsp;
				<!-- Alert Type -->
				<span class="text-3xl">{{
					subData[props.sub_type].label
				}}</span>
			</div>
		</div>
	</div>
</template>

<style>
.shine {
	-webkit-mask-image: linear-gradient(
		-75deg,
		rgba(0, 0, 0, 0.6) 30%,
		#000 50%,
		rgba(0, 0, 0, 0.6) 70%
	);
	mask-image: linear-gradient(
		-75deg,
		rgba(0, 0, 0, 0.6) 30%,
		#000 50%,
		rgba(0, 0, 0, 0.6) 70%
	);
	-webkit-mask-size: 200%;
	mask-size: 200%;
	animation: shine 2s linear infinite;
}

@keyframes shine {
	from {
		-webkit-mask-position: 150%;
	}
	to {
		-webkit-mask-position: -50%;
	}
}
</style>
