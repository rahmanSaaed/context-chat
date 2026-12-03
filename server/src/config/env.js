const REQUIRED = ['OPENAI_API_KEY', 'OPENAI_MODEL'];

export function getMissingEnv() {
  return REQUIRED.filter((name) => !process.env[name]?.trim());
}

export const env = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL,
  port: Number(process.env.PORT) || 3001,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  // الـ context budget بتاعنا (tokens). من غيره مفيش حد.
  maxContextTokens: Number(process.env.MAX_CONTEXT_TOKENS) || Infinity,
  // مساحة محجوزة جوه الـ budget لرد الموديل: الـ window = input + output
  reservedOutputTokens: Number(process.env.RESERVED_OUTPUT_TOKENS) || 0,
};
