import { bus } from "@/lib/eventBus";

export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      
      controller.enqueue(encoder.encode(`event: ping\ndata: connected\n\n`));

      const onUpdate = (payload) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch (e) {
          // client disconnected
        }
      };

      bus.on("update", onUpdate);

      const interval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: keep-alive\n\n`));
        } catch {}
      }, 25000);

      const cleanup = () => {
        clearInterval(interval);
        bus.off("update", onUpdate);
        try { controller.close(); } catch {}
      };

      controller._cleanup = cleanup;
    },
    cancel() {
      // browser closed the tab
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
