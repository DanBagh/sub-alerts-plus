import {
	S3Client,
	PutObjectCommand,
	DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { StreamingBlobPayloadInputTypes } from "@smithy/types";

// get credentials
const { awsAccessKeyId, awsAccessKeySecret, awsS3BucketName, awsRegion } =
	useRuntimeConfig();

// init client
const s3Client = new S3Client({
	region: awsRegion,
	credentials: {
		accessKeyId: awsAccessKeyId,
		secretAccessKey: awsAccessKeySecret,
	},
});

// upload file to bucket
export async function uploadFileToCDN(
	Body: StreamingBlobPayloadInputTypes,
	Key: string,
	ContentType: string
) {
	const uploadParams = {
		Bucket: awsS3BucketName,
		Body,
		Key,
		ContentType,
	};

	try {
		return await s3Client.send(new PutObjectCommand(uploadParams));
	} catch (error) {
		throw createError({
			statusCode: 500,
			statusMessage: "Failed to upload file.",
		});
	}
}

// delete file from bucket
export async function deleteFileFromCDN(Key: string) {
	const deleteParams = {
		Bucket: awsS3BucketName,
		Key,
	};

	console.log(deleteParams);

	try {
		return await s3Client.send(new DeleteObjectCommand(deleteParams));
	} catch (error) {
		throw createError({
			statusCode: 500,
			statusMessage: "Failed to delete file.",
		});
	}
}
