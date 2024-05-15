export default function (objects: TMediaData[]) {
	var i;

	var weights = [objects[0].weight];

	for (i = 1; i < objects.length; i++)
		weights[i] = objects[i].weight + weights[i - 1];

	var random = Math.random() * weights[weights.length - 1];

	for (i = 0; i < weights.length; i++) if (weights[i] > random) break;

	return objects[i];
}
