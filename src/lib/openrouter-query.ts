import { queryOptions } from "@tanstack/react-query";
import { getFreeModels } from "./openrouter.functions";
export const freeModelsOptions = queryOptions({ queryKey: ["openrouter-free-models"], queryFn: () => getFreeModels(), staleTime: 60000, retry: false });
