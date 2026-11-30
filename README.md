# context-chat

نسخة React + Express من الـ demo بتاع سكشن Context Engineering.

```
client/  React (Vite)  → واجهة الشات، بتعرض المحادثة وتبعتها للسيرفر
server/  Express       → بيكلم الموديل بالـ AI SDK + OpenRouter
```

## Setup

```bash
# 1) السيرفر
cd server
npm install
cp .env.example .env      # حط OPENROUTER_API_KEY و AI_MODEL
npm run check-env         # لازم تشوف ✅ Environment is set up correctly
npm run dev               # http://localhost:3001

# 2) الكلاينت (terminal تاني)
cd client
npm install
npm run dev               # http://localhost:5173
```

ملاحظة: في إعدادات OpenRouter → Privacy فعّل Free endpoints و Publish prompts علشان الموديلات الـ free تشتغل.
ده مناسب للتعلم بس، في أبلكيشن حقيقي فيه بيانات حساسة استخدم موديلات مدفوعة وسيبهم مقفولين.

## الـ Flow

1. `ChatForm` → `useChat.sendMessage(input)`
2. `useChat` بيضيف `{ role: 'user', content }` للـ history + placeholder فاضي للـ assistant
3. `api/chat.js` بيعمل `POST /api/chat` بالـ history كلها
4. `routes/chat.js` → `services/ai.js` → `streamText({ model, messages })`
5. السيرفر بيكتب كل chunk في الـ response، والكلاينت بيضيفه لآخر رسالة
