<script setup lang="ts">
// anime.js library
const { $anime } = useNuxtApp();

// get runtime variables
const {
	public: { mediaCdnUrl, awsS3MediaPath },
} = useRuntimeConfig();

// props
const props = withDefaults(
	defineProps<{
		display_name?: string;
		sub_type?: "sub" | "prime_sub";
		variant?: TVariant;
		alert?: string;
		extension?: string;
		volume?: number;
	}>(),
	{
		display_name: "JustinFan",
		sub_type: "sub",
		volume: 1,
	}
);

// emits
const emit = defineEmits<{
	onAlertEnd: [];
}>();

// randomly select variant if none provided
let _variant: TVariant | undefined = props.variant;
if (_variant === undefined)
	_variant = [
		null,
		"noir",
		"reverse",
		"holo",
		"prismatic",
		"fried",
		"forbidden",
	][Math.floor(Math.random() * 7)] as TVariant;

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
const variantData = {
	noir: {
		color: "zinc-500",
		label: "NOIR",
	},
	reverse: {
		color: "white",
		label: "REVERSE RARE",
	},
	holo: {
		color: "yellow-400",
		label: "HOLO RARE",
	},
	prismatic: {
		color: "blue-300",
		label: "PRIMSATIC",
	},
	fried: {
		color: "orange-500",
		label: "FRIED",
	},
	forbidden: {
		color: "black",
		label: "FORBIDDEN",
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
	<!-- Sliding Wrapper -->
	<div
		:class="[
			'slider absolute flex flex-col justify-center items-center gap-y-2 z-0 p-10',
			right ? 'right-0' : 'left-0',
			show ? '' : 'hidden',
		]"
	>
		<!-- Content -->
		<div
			:class="[
				'w-[' + size + 'px]',
				'relative w-full',
				// apply variant style
				_variant != null ? _variant : '',
			]"
		>
			<!-- Video Overlay -->
			<div class="w-full h-full absolute left-0 top-0 z-10" />

			<!-- Video -->
			<video
				:autoplay="true"
				:controls="false"
				:loop="false"
				:playsinline="true"
				preload="true"
				@ended="slideOut"
				:width="size"
				:volume="props.volume"
			>
				<source
					:src="`${mediaCdnUrl}/${awsS3MediaPath}${props.alert}.${props.extension}`"
					:type="`video/${props.extension}`"
				/>
			</video>
		</div>

		<!-- Description -->
		<div class="flex flex-col justify-center items-center gap-y-3">
			<!-- Variant -->
			<div v-if="_variant">
				<span
					:class="[
						'text-xl font-bold shine',
						_variant ? 'text-' + variantData[_variant].color : '',
					]"
				>
					{{ variantData[_variant].label }}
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
@keyframes shine {
	from {
		-webkit-mask-position: 150%;
		mask-position: 150%;
	}
	to {
		-webkit-mask-position: -50%;
		mask-position: -50%;
	}
}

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

@-webkit-keyframes rainbow {
	from {
		-webkit-filter: hue-rotate(10deg) contrast(150%) brightness(500%)
			saturate(500%);
	}
	to {
		-webkit-filter: hue-rotate(360deg) contrast(150%) brightness(500%)
			saturate(500%);
	}
}

@keyframes rainbow {
	from {
		-webkit-filter: hue-rotate(10deg) contrast(150%) brightness(500%)
			saturate(500%);
		filter: hue-rotate(10deg) contrast(150%) brightness(500%) saturate(500%);
	}
	to {
		-webkit-filter: hue-rotate(360deg) contrast(150%) brightness(500%)
			saturate(500%);
		filter: hue-rotate(360deg) contrast(150%) brightness(500%)
			saturate(500%);
	}
}

.noir video {
	-webkit-filter: grayscale(100%);
	filter: grayscale(100%);
}

.reverse video {
	-webkit-filter: invert(100%);
	filter: invert(100%);
}

.holo video {
	-webkit-filter: brightness(200%) blur(1px);
	filter: brightness(200%) blur(1px);
}
.holo div {
	@apply bg-amber-200 opacity-70 shine;
}

.prismatic video {
	-webkit-animation: rainbow 4s steps(36) infinite;
	animation: rainbow 4s steps(36) infinite;
}

.fried video {
	-webkit-filter: contrast(500%) saturate(500%) brightness(500%) blur(5px);
	filter: contrast(500%) saturate(500%) brightness(500%) blur(5px);
}

.evil video {
	-webkit-filter: saturate(0) contrast(1000%) brightness(33%) blur(1px);
	filter: saturate(0) contrast(1000%) brightness(33%) blur(1px);
}
.evil div {
	@apply bg-red-900 opacity-25;
}

.forbidden video {
	-webkit-filter: saturate(0%) brightness(70%) contrast(1000%) blur(2px);
	filter: saturate(0%) brightness(70%) contrast(1000%) blur(2px);
}
</style>
