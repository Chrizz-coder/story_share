import { gql } from "@apollo/client";
import { getApolloClient } from "./apollo-client";
export async function request<T>(
  document: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const client = getApolloClient();
  const query = gql(document);
  const result = document.trim().startsWith("mutation")
    ? await client.mutate({
        mutation: query,
        variables,
        fetchPolicy: "no-cache",
      })
    : await client.query({ query, variables, fetchPolicy: "no-cache" });
  return Object.values(result.data as Record<string, T>)[0];
}
export const fields =
  "template senderName recipientName customMessage age nickname eventTitle eventTime venue question photos{src caption} theme music";
export const statusFields =
  "id shareUnlocked publicId checkoutStarted response viewCount";
