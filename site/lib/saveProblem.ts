import "server-only";
import { S3ServiceException } from "@aws-sdk/client-s3";
import { adminMessages } from "@/constants/adminMessages";

const { save: text } = adminMessages;

export const problemOf = (error: unknown) => {
  if (error instanceof S3ServiceException && [409, 412].includes(error.$metadata.httpStatusCode ?? 0))
    return text.conflict;
  console.error("Saving failed", error);
  return text.failed;
};
