import { useMutation, useQuery, useQueryClient, type UseMutationOptions, type UseQueryOptions } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";

export function useApiQuery<TData>(
  key: readonly unknown[],
  queryFn: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, Error>, "queryKey" | "queryFn">,
) {
  return useQuery<TData, Error>({ queryKey: key, queryFn, ...options });
}

export function useApiMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, Error, TVariables>, "mutationFn">,
) {
  const queryClient = useQueryClient();
  return useMutation<TData, Error, TVariables>({
    mutationFn,
    onError: (error, variables, context) => {
      toast({ title: "Request failed", description: error.message });
      options?.onError?.(error, variables, context);
    },
    onSettled: (...args) => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      options?.onSettled?.(...args);
    },
    ...options,
  });
}
