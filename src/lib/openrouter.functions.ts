import { createServerFn } from "@tanstack/react-start";
import { chatInputSchema } from "./openrouter";

export const getFreeModels = createServerFn({ method: "GET" }).handler(async () => {
  const { readFreeModels } = await import("./openrouter.server");
  return readFreeModels();
});
export const sendChat = createServerFn({ method: "POST" })
  .inputValidator((data) => chatInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { answerWithOpenRouter } = await import("./openrouter.server");
    return answerWithOpenRouter(data, process.env["OPENROUTER_API_KEY"]);
  });
