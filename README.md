# context-chat

نسخة React + Express من الـ demo بتاع سكشن Context Engineering.

```
client/  React (Vite)  → واجهة الشات، بتعرض المحادثة وتبعتها للسيرفر
server/  Express       → بيكلم الموديل بالـ AI SDK + OpenAI
```

## Setup

```bash
# 1) السيرفر
cd server
npm install
cp .env.example .env      # حط OPENAI_API_KEY و OPENAI_MODEL
npm run check-env         # لازم تشوف ✅ Environment is set up correctly
npm run dev               # http://localhost:3001

# 2) الكلاينت (terminal تاني)
cd client
npm install
npm run dev               # http://localhost:5173
```

ملاحظة: الـ OpenAI API مدفوع، وكل request بيتحسب على حسابك. حط usage limit من إعدادات الـ billing في OpenAI.

## الـ Flow

1. `ChatForm` → `useChat.sendMessage(input)`
2. `useChat` بيضيف `{ role: 'user', content }` للـ history + placeholder فاضي للـ assistant
3. `api/chat.js` بيعمل `POST /api/chat` بالـ history كلها
4. `routes/chat.js` → `services/ai.js` → `streamText({ model, messages })`
5. السيرفر بيكتب كل chunk في الـ response، والكلاينت بيضيفه لآخر رسالة
