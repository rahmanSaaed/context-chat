// A long debugging session, preloaded so we can hit the context limit quickly.
// The first message buries a fact (Economics at Queen's University) to test the summary:
// after the first reply, ask "Where did I study and what did I major in?"
const conversation = [
  {
    role: 'user',
    content:
      "Hey, I'm a junior web developer from Canada. Before switching to programming I studied Economics at Queen's University. I have a React + Express app and the chat page sometimes shows an empty reply. The request finishes with status 200 but nothing renders. Where should I start?",
  },
  {
    role: 'assistant',
    content:
      "Start by confirming whether the server actually sends any bytes. Open the Network tab, click the /api/chat request and look at the Response tab while it streams. If it stays empty, the problem is on the server side: the stream finished without writing text. If you can see text there but not on the page, the problem is in how the client reads the stream or updates React state. Can you check which of the two it is?",
  },
  {
    role: 'user',
    content:
      "The Response tab is empty for the broken requests. For the working ones I can see the text arrive in chunks.",
  },
  {
    role: 'assistant',
    content:
      "Good, that narrows it down to the server. The usual cause is that the model call fails after the response has already started, or that an error is swallowed inside the stream. In the route, log every event you get from the stream, not only the text. If you are iterating over textStream, errors never show up there, so switch to fullStream for debugging and log event.type for each part. Then reproduce the empty reply and share what gets logged.",
  },
  {
    role: 'user',
    content:
      "I switched to fullStream. For the broken requests I see 'start', then 'error', then nothing else. The error object says 'rate limit exceeded'.",
  },
  {
    role: 'assistant',
    content:
      "That explains the empty replies: the provider rejects the call, the stream emits an error part, and because your loop only handled text the request ended cleanly with nothing written. Two fixes. First, when you see an error part, throw it or send it to the client so the user gets a message instead of a blank bubble. Second, look at why you are hitting the rate limit. Are you sending requests in parallel, or retrying automatically somewhere?",
  },
  {
    role: 'user',
    content:
      "I don't think I'm sending in parallel. But the SDK retries by default, right? Could that make it worse?",
  },
  {
    role: 'assistant',
    content:
      "Yes. By default the SDK retries failed calls a couple of times with exponential backoff. On a rate limit that is usually fine, but if your limit is very low, each user message can turn into three calls and keep you over the limit. You can set maxRetries to 0 while debugging to see the raw behaviour, then decide on a value. Also check your provider dashboard: the requests-per-minute and tokens-per-minute limits are separate, and long conversations hit the token limit much faster.",
  },
  {
    role: 'user',
    content:
      "Tokens per minute! That's probably it. My test conversation is really long because I keep testing in the same chat.",
  },
  {
    role: 'assistant',
    content:
      "That fits. Every request sends the whole conversation again, so a long chat means every new message costs more tokens than the one before. A few quick messages in a long chat can easily cross a tokens-per-minute limit. For now, start a new chat when testing. Longer term you will want to limit how much history you send with each request.",
  },
  {
    role: 'user',
    content:
      "OK, new chat fixed the rate limit. Now I added error handling and the error shows in the UI. But there's a second bug: sometimes the reply text is duplicated, like every chunk appears twice.",
  },
  {
    role: 'assistant',
    content:
      "Duplicated chunks in React usually come from one of three places. One: StrictMode in development runs some effects twice, so if you start the request inside a useEffect, it may run twice. Two: you append the chunk to state in a way that reads stale state, for example setMessages([...messages, ...]) inside the stream loop instead of the functional form. Three: you call the API twice, for example once from a button handler and once from a form submit. Where do you start the request?",
  },
  {
    role: 'user',
    content:
      "From the form onSubmit. And inside the loop I do setMessages(prev => ...) with the functional form. I'm not using useEffect for it.",
  },
  {
    role: 'assistant',
    content:
      "Then StrictMode and stale state are less likely. Let's check the updater itself. If your updater mutates the previous message object, for example prev[prev.length - 1].content += chunk, React can run that updater twice in development and you get every chunk added twice. The fix is to never mutate: copy the array, copy the last message, and return the new objects. Can you paste the updater?",
  },
  {
    role: 'user',
    content:
      "You're right, I was doing last.content += chunk directly on the object from prev. I changed it to create a new object and the duplication is gone.",
  },
  {
    role: 'assistant',
    content:
      "Great. That one is easy to miss because it only shows up in development: StrictMode calls state updaters twice on purpose to surface exactly this kind of mutation. In production it would have looked fine, which makes it even more important to fix it now.",
  },
  {
    role: 'user',
    content:
      "Next issue: when I click Stop while the reply is streaming, the server keeps running and I see it still logging chunks for a few seconds.",
  },
  {
    role: 'assistant',
    content:
      "Aborting the fetch on the client closes the connection, but the server does not know it should stop calling the model. You need to connect the two. In Express, listen for the request's close event and create an AbortController there. Pass its signal to streamText as abortSignal. When the client disconnects, call abort and the SDK cancels the model call, which also saves tokens.",
  },
  {
    role: 'user',
    content:
      "I added req.on('close', () => controller.abort()) and passed abortSignal. Now it stops, but I get an AbortError logged as an error every time I click Stop.",
  },
  {
    role: 'assistant',
    content:
      "That is expected: cancelling is reported as an AbortError. It is not a real failure, so filter it out. In your catch block, check if error.name is 'AbortError' or if the signal is aborted, and in that case just end the response quietly without logging it as an error. Keep logging everything else.",
  },
  {
    role: 'user',
    content:
      "Done, the logs are clean now. Another thing: after the stream ends, sometimes I get 'Cannot set headers after they are sent to the client'.",
  },
  {
    role: 'assistant',
    content:
      "That happens when you try to send a JSON error after you already started writing the text stream. Once the first chunk is written, the status code and headers are fixed. The pattern is: set the streaming headers only when you write the first chunk, and in the error path check res.headersSent. If headers were not sent yet, return a proper JSON error with a status code. If they were, you can only end the response.",
  },
  {
    role: 'user',
    content:
      "That was exactly it, I was calling res.status(500).json() in the catch even after streaming started. Fixed with the headersSent check.",
  },
  {
    role: 'assistant',
    content:
      "Nice. At this point the route handles the main cases: errors before the stream, errors during the stream, client aborts, and normal completion. It would be worth writing those four cases down as manual test steps so you can check them quickly after each change.",
  },
  {
    role: 'user',
    content:
      "Good idea. Now a weird one: replies in Arabic sometimes show broken characters in the middle of a word, like a question mark in a diamond.",
  },
  {
    role: 'assistant',
    content:
      "That is a decoding issue. Arabic characters take more than one byte in UTF-8, and a network chunk can end in the middle of a character. If you decode each chunk separately, the half character becomes the replacement symbol. Use a single TextDecoder for the whole stream and call decode(value, { stream: true }) so it keeps the incomplete bytes until the next chunk arrives. Also make sure the server sends Content-Type text/plain; charset=utf-8.",
  },
  {
    role: 'user',
    content:
      "I was creating a new TextDecoder inside the loop. Moved it outside and added stream: true. The Arabic text looks right now.",
  },
  {
    role: 'assistant',
    content:
      "Perfect. That bug only shows up with multi-byte text, so it often passes testing in English and breaks for real users. Good catch testing in Arabic.",
  },
  {
    role: 'user',
    content:
      "One more: the chat scrolls to the bottom on every chunk, and if I scroll up to read an older message while it's streaming, it keeps pulling me back down.",
  },
  {
    role: 'assistant',
    content:
      "Only auto-scroll when the user is already near the bottom. On each update, measure the distance from the bottom of the scroll container: scrollHeight minus scrollTop minus clientHeight. If it is small, for example under 80 pixels, scroll to the bottom. If the user has scrolled up, leave the position alone. You can also show a small 'jump to latest' button when they are not at the bottom.",
  },
  {
    role: 'user',
    content:
      "Implemented the near-bottom check, it feels much better. I'll add the jump button later. Now I noticed the server memory grows when I keep a chat open for a long time. Is that related to the conversation length?",
  },
  {
    role: 'assistant',
    content:
      "If the server keeps conversations in memory, for example in a Map keyed by session, then yes, each long chat keeps growing and nothing removes old sessions. In your current setup the client sends the history with each request and the server does not store it, so memory should not grow per chat. Check whether you added any server-side cache or log buffer that keeps request bodies. Logging full message arrays on every request is a common source of growth too.",
  },
  {
    role: 'user',
    content:
      "Found it, I had a debug array where I pushed every request body. Removed it. Memory is flat now.",
  },
  {
    role: 'assistant',
    content:
      "Good. Quick recap of what we fixed: errors hidden inside the stream, rate limits from long conversations, duplicated chunks from mutating state, cancelling the model call on Stop, headers sent twice, broken Arabic characters, aggressive auto-scroll, and the memory leak from the debug array. The remaining open item is that every request still sends the entire conversation, which will keep getting more expensive as chats grow.",
  },
];

export default conversation;
