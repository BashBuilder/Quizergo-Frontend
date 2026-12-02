import { useCachedQuery } from "@/hooks/useCachedQuery";
import axios from "@/config/axios";

export const useGetSubjects = () => {
  return useCachedQuery<Subject[]>({
    queryKey: ["subjects"],
    cacheKey: "subjects",
    queryFn: async () => {
      const { data } = await axios("/questions/subjects");
      return data as Subject[];
    },
  });
};
