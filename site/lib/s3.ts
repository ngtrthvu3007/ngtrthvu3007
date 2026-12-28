import "server-only";
import { S3Client } from "@aws-sdk/client-s3";

export const bucket = process.env.CONTENT_BUCKET;
export const s3 = new S3Client({ maxAttempts: 2, forcePathStyle: Boolean(process.env.AWS_ENDPOINT_URL) });
