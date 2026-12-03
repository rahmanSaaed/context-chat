// AI SDK v7 مش بيقبل رسايل role: 'system' جوه messages، لازم تتحط في instructions.
// الملخص عندنا رسالة system (زي الكورس)، فقبل ما نكلّم الموديل
// بنطلّع أي رسالة system من الـ messages ونضيفها في آخر الـ instructions.
export function moveSystemMessagesToInstructions(instructions, messages) {
  const systemParts = messages.filter((m) => m.role === 'system').map((m) => m.content);
  const rest = messages.filter((m) => m.role !== 'system');

  if (systemParts.length === 0) return { instructions, messages: rest };

  return {
    instructions: `${instructions}\n\nSummary of the earlier conversation:\n${systemParts.join('\n\n')}`,
    messages: rest,
  };
}
