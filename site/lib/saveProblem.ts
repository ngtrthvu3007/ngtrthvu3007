import "server-only";
import { S3ServiceException } from "@aws-sdk/client-s3";
import { adminMessages } from "@/constants/adminMessages";

const { save: text } = adminMessages;

// S3 answers with these when somebody saved a newer version since
const conflictCodes = [409, 412];

export function findSaveProblem(error: unknown) {
  const code = error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;

  if (code && conflictCodes.includes(code)) return text.conflict;

  console.error("Saving failed", error);

  return text.failed;
}
