// Makes the bucket in the S3 of this machine: npm run bucket. Safe to run again.
import {
  BucketAlreadyOwnedByYou,
  CreateBucketCommand,
  PutBucketVersioningCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const { CONTENT_BUCKET: Bucket, AWS_REGION: LocationConstraint, AWS_ENDPOINT_URL } = process.env;
if (!AWS_ENDPOINT_URL) throw new Error("Only for the S3 of this machine: AWS_ENDPOINT_URL is missing");

const s3 = new S3Client({ forcePathStyle: true });

const createBucket = () =>
  s3.send(new CreateBucketCommand({ Bucket, CreateBucketConfiguration: { LocationConstraint } })).catch((error) => {
    if (!(error instanceof BucketAlreadyOwnedByYou)) throw error;
  });
const keepOldVersions = () =>
  s3.send(new PutBucketVersioningCommand({ Bucket, VersioningConfiguration: { Status: "Enabled" } }));

await createBucket();
await keepOldVersions();
console.log(`${Bucket} is ready, old versions are kept`);
