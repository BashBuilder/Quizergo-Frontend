import { useCachedQuery } from "@/hooks/useCachedQuery";
import axios from "@/config/axios";

/** A subject row from `GET /questions/subjects`. `questions` is a formatted count. */
export interface StudySubject {
  name: string;
  apiKey: string;
  questions: string;
  image: string;
}

export interface TopicCount {
  topic: string;
  count: number;
}

export interface YearCount {
  year: string;
  count: number;
}

export const useGetStudySubjects = () => {
  return useCachedQuery<StudySubject[]>({
    queryKey: ["study", "subjects"],
    cacheKey: "subjects",
    queryFn: async () => {
      const { data } = await axios.get<StudySubject[]>("/questions/subjects");
      return data;
    },
  });
};

export const useGetSubjectTopics = (subject: string | null) => {
  return useCachedQuery<TopicCount[]>({
    queryKey: ["study", "topics", subject],
    cacheKey: `study:topics:${subject}`,
    queryFn: async () => {
      const { data } = await axios.get<{ subject: string; topics: TopicCount[] }>(
        "/questions/topics",
        { params: { subject } },
      );
      return data.topics;
    },
    enabled: !!subject,
  });
};

export const useGetSubjectYears = (subject: string | null) => {
  return useCachedQuery<YearCount[]>({
    queryKey: ["study", "years", subject],
    cacheKey: `study:years:${subject}`,
    queryFn: async () => {
      const { data } = await axios.get<{ subject: string; years: YearCount[] }>(
        "/questions/years",
        { params: { subject } },
      );
      return data.years;
    },
    enabled: !!subject,
  });
};
