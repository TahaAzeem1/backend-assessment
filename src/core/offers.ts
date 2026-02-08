export type Offer = {
  id: string;
  title: string;
  description: string;
  // if set => offer only visible for that state
  restrictedState?: string;
};

export const OFFERS: Offer[] = [
  {
    id: "offer-1",
    title: "Healthcare Assistant Program",
    description: "Get matched with training options and nearby opportunities.",
  },
  {
    id: "offer-2",
    title: "IT Support Bootcamp",
    description: "Start your IT career with structured learning.",
    restrictedState: "TX",
  },
  {
    id: "offer-3",
    title: "Business Administration Diploma",
    description: "Develop core business skills to accelerate your career.",
    restrictedState: "NJ",
  },
  {
    id: "offer-4",
    title: "Customer Service Certification",
    description: "Improve employability with an industry-recognized certificate.",
  },
];
