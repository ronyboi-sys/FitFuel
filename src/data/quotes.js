export const motivationalQuotes = [
  {
    text: "The only bad workout is the one that didn't happen.",
    author: "Unknown",
  },
  {
    text: "Take care of your body. It's the only place you have to live.",
    author: "Jim Rohn",
  },
  {
    text: "Success starts with self-discipline.",
    author: "Unknown",
  },
  {
    text: "Your body can stand almost anything. It's your mind that you have to convince.",
    author: "Unknown",
  },
  {
    text: "The pain you feel today will be the strength you feel tomorrow.",
    author: "Unknown",
  },
  {
    text: "Don't wish for it, work for it.",
    author: "Unknown",
  },
  {
    text: "Sweat is just fat crying.",
    author: "Unknown",
  },
  {
    text: "Fitness is not about being better than someone else. It's about being better than you used to be.",
    author: "Unknown",
  },
  {
    text: "The difference between try and triumph is just a little umph!",
    author: "Marvin Phillips",
  },
  {
    text: "Push yourself because no one else is going to do it for you.",
    author: "Unknown",
  },
  {
    text: "Your health is an investment, not an expense.",
    author: "Unknown",
  },
  {
    text: "Wake up with determination. Go to bed with satisfaction.",
    author: "Unknown",
  },
  {
    text: "If it doesn't challenge you, it doesn't change you.",
    author: "Fred DeVito",
  },
  {
    text: "The hardest lift of all is lifting your butt off the couch.",
    author: "Unknown",
  },
  {
    text: "Motivation is what gets you started. Habit is what keeps you going.",
    author: "Jim Ryun",
  },
  {
    text: "The only way to define your limits is by going beyond them.",
    author: "Arthur C. Clarke",
  },
  {
    text: "Results happen over time, not overnight. Work hard, stay consistent, and be patient.",
    author: "Unknown",
  },
  {
    text: "You don't have to be great to start, but you have to start to be great.",
    author: "Zig Ziglar",
  },
  {
    text: "Excuses don't burn calories.",
    author: "Unknown",
  },
  {
    text: "A one-hour workout is only 4% of your day. No excuses.",
    author: "Unknown",
  },
  {
    text: "The body achieves what the mind believes.",
    author: "Unknown",
  },
  {
    text: "Fall in love with the process and the results will come.",
    author: "Unknown",
  },
  {
    text: "Train insane or remain the same.",
    author: "Unknown",
  },
  {
    text: "Be stronger than your strongest excuse.",
    author: "Unknown",
  },
  {
    text: "Believe in yourself and all that you are. Know that there is something inside you that is greater than any obstacle.",
    author: "Christian D. Larson",
  },
  {
    text: "Every step forward is a step toward achieving something bigger and better than your current situation.",
    author: "Brian Tracy",
  },
  {
    text: "Strive for progress, not perfection.",
    author: "Unknown",
  },
  {
    text: "Do something today that your future self will thank you for.",
    author: "Unknown",
  },
  {
    text: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
  },
  {
    text: "Small daily improvements are the key to staggering long-term results.",
    author: "Unknown",
  },
];

export const getDailyQuote = () => {
  const dayOfYear = Math.floor(
    (new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  return motivationalQuotes[dayOfYear % motivationalQuotes.length];
};
