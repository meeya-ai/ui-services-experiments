export const AppConfig = {
  app: {
    name: "Meeya",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-tw7zrx7yR36Vez9KwtcNsOibVYu0Mf.png",
  },
  auth: {
    loginMethods: ["Google", "Email"],
  },
  experiments: {
    storyboard: {
      title: "Storyboard Designer",
      description:
        "Generate a storyboard for a playable ad from a simple prompt. Test our AI-powered storyboard generation capabilities.",
      status: "alpha",
      features: [
        "AI-powered storyboard generation",
        "Multiple game style templates",
        "Customizable output parameters",
        "Real-time preview and editing",
      ],
    },
    // Add more experiments here as needed
  },
  gameStyles: [
    { value: "hidden_objects", label: "Hidden Objects" },
    { value: "narrative_choices", label: "Narrative Choices" },
    { value: "dress_up_select", label: "Dress Up Select" },
  ],
  models: ["openai/gpt-4o", "openai/gpt-4o-mini", "openai/o1", "openai/o1-mini", "openai/o3-mini"],
  defaultSettings: {
    maxPitches: 10,
    defaultModel: "openai/gpt-4o",
    planningModel: "openai/gpt-4o",
  },
  organization: {
    namePrefix: "Org:",
    fallbackDomain: "meeya.ai",
  },
}

