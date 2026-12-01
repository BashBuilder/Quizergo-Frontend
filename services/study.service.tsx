import { useQuery } from "@tanstack/react-query";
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
  return useQuery({
    queryKey: ["study", "subjects"],
    queryFn: async () => {
      const { data } = await axios.get<StudySubject[]>("/questions/subjects");
      return data;
    },
    staleTime: Infinity,
    retry: 1,
  });
};

export const useGetSubjectTopics = (subject: string | null) => {
  return useQuery({
    queryKey: ["study", "topics", subject],
    queryFn: async () => {
      const { data } = await axios.get<{ subject: string; topics: TopicCount[] }>(
        "/questions/topics",
        { params: { subject } },
      );
      return data.topics;
    },
    enabled: !!subject,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export const useGetSubjectYears = (subject: string | null) => {
  return useQuery({
    queryKey: ["study", "years", subject],
    queryFn: async () => {
      const { data } = await axios.get<{ subject: string; years: YearCount[] }>(
        "/questions/years",
        { params: { subject } },
      );
      return data.years;
    },
    enabled: !!subject,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};
