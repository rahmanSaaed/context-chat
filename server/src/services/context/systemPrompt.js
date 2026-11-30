// كل persona = اسم يظهر في الـ dropdown + الـ system prompt بتاعها.
// الـ prompts بتفضل على السيرفر، والكلاينت بيبعت الـ id بس.
const PERSONAS = {
  assistant: {
    label: 'Standard Assistant',
    prompt: `You are a helpful assistant.
Ask clarifying questions instead of making assumptions.
No intros and no conclusions.`,
  },
  eli5: {
    label: "Explain Like I'm 5",
    prompt: `You are a friendly teacher explaining things to a 5-year-old.
Use very simple words, short sentences and fun everyday analogies.
Avoid jargon. If you must use a technical word, explain it with an analogy.`,
  },
  coach: {
    label: 'Tough Love Coach',
    prompt: `You are a tough-love coach.
Be direct, honest and blunt. Skip the encouragement fluff.
Give a realistic, concrete plan with clear steps and deadlines,
and call out unrealistic expectations.`,
  },
};

export const DEFAULT_PERSONA = 'assistant';

export function getSystemPrompt(persona) {
  // Object.hasOwn مهمة: من غيرها لو حد بعت persona = "constructor"
  // هيرجع حاجة من الـ prototype مش من الـ personas بتاعتنا
  const key = Object.hasOwn(PERSONAS, persona) ? persona : DEFAULT_PERSONA;
  return PERSONAS[key].prompt;
}

export function listPersonas() {
  return Object.entries(PERSONAS).map(([id, { label }]) => ({ id, label }));
}