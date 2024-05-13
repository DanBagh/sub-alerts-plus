<script setup lang="ts">
// anime.js library
const { $anime } = useNuxtApp();

type TRarity = "rare" | "super_rare" | "ultra_rare" | null;

// props
const props = withDefaults(
	defineProps<{
		display_name?: string;
		sub_type?: "sub" | "prime_sub";
		rarity?: TRarity;
		alert?: string;
	}>(),
	{
		display_name: "JustinFan",
		sub_type: "sub",
	}
);

// emits
const emit = defineEmits<{
	onAlertEnd: [];
}>();

// randomly select rarity if none provided
let _rarity: TRarity =
	// no rarity provided
	props.rarity == undefined && process.client
		? (["rare", "super_rare", "ultra_rare", null][
				Math.floor(Math.random() * 4)
		  ] as TRarity)
		: // keep provided rarity
		props.rarity
		? props.rarity
		: // fallback to null
		  null;

// options
const right: Ref<boolean> = ref(true);
const size: Ref<number> = ref(400);
const duration: Ref<number> = ref(500);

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
		translateX: right.value ? size.value * 1.2 : -(size.value * 1.2),
		duration: 0,
		easing: "linear",
		complete: () => {
			// show alert
			show.value = true;
		},
	});

	// slide in
	$anime({
		targets: ".slider",
		translateX: 0,
		duration: duration.value,
		easing: "easeInOutQuart",
	});
};

// slide out
const slideOut = () => {
	$anime({
		targets: ".slider",
		translateX: right.value ? size.value * 1.2 : -(size.value * 1.2),
		duration: duration.value,
		easing: "easeInOutQuart",
		complete: () => {
			// hide alert
			show.value = false;

			// emit alert end event
			emit("onAlertEnd");
		},
	});
};

// slide in on load
onMounted(slideIn);
</script>

<template>
	<!-- Outer Container -->
	<div
		:class="[
			'slider absolute flex flex-col justify-center items-center gap-y-2 z-0 p-10',
			right ? 'right-0' : 'left-0',
			show ? '' : 'hidden',
		]"
	>
		<!-- Inner Container -->
		<div :class="['w-[' + size + 'px]', 'relative w-full']">
			<!-- Video Overlay (Shine Effect) -->
			<div
				v-if="_rarity"
				:class="[
					'absolute left-0 top-0 z-10 w-full h-full shine opacity-50',
					_rarity ? 'bg-' + rarityData[_rarity].color : '',
				]"
			/>

			<!-- Video -->
			<video
				:autoplay="true"
				:controls="false"
				:loop="false"
				:playsinline="true"
				preload="true"
				@ended="slideOut"
				:width="size"
			>
				<source :src="`media/${props.alert}.mp4`" type="video/mp4" />
			</video>
		</div>

		<!-- Description -->
		<div class="flex flex-col justify-center items-center gap-y-3">
			<!-- Rarity -->
			<div v-if="_rarity">
				<span
					:class="[
						'text-xl font-bold shine',
						_rarity ? 'text-' + rarityData[_rarity].color : '',
					]"
				>
					{{ rarityData[_rarity].label }}
				</span>
			</div>

			<!-- Twitch User -->
			<div class="text-white">
				<!-- Twitch User Name -->
				<p class="text-4xl inline-block">
					{{ props.display_name }}
				</p>
				&nbsp;
				<!-- Alert Type -->
				<p class="text-3xl inline-block">
					{{ subData[props.sub_type].label }}
				</p>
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
